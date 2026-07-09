const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const Order = require('../../models/commerce/Order');
const Settings = require('../../models/system/Settings');
const pathaoService = require('../../services/courier/pathao.service');

// GET /api/admin/delivery/couriers
// Returns courier config from Settings + live stats per courier
exports.getCourierConfig = catchAsync(async (req, res) => {
  const settings = await Settings.getSingleton();
  const business = settings.business || {};

  // Live stats per courier
  const courierStats = await Order.aggregate([
    { $match: { courierPartner: { $ne: null }, status: { $ne: 'cancelled' } } },
    { $group: {
      _id: '$courierPartner',
      totalOrders: { $sum: 1 },
      shipped: { $sum: { $cond: [{ $in: ['$status', ['shipped', 'delivered']] }, 1, 0] } },
      delivered: { $sum: { $cond: [{ $eq: ['$status', 'delivered'] }, 1, 0] } },
    }},
  ]);

  const statsMap = {};
  courierStats.forEach((s) => { statsMap[s._id] = s; });

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      couriers: [
        {
          id: 'pathao',
          name: 'Pathao',
          enabled: business.enablePathao || false,
          apiKey: business.pathaoClientId ? '***configured***' : '',
          stats: statsMap['pathao'] || null,
        },
        {
          id: 'redx',
          name: 'RedX',
          enabled: business.enableRedX || false,
          apiKey: business.redxApiKey ? '***configured***' : '',
          stats: statsMap['redx'] || null,
        },
        {
          id: 'steadfast',
          name: 'Steadfast',
          enabled: business.enableSteadfast || false,
          apiKey: business.steadfastApiKey ? '***configured***' : '',
          stats: statsMap['steadfast'] || null,
        },
        {
          id: 'manual',
          name: 'Manual / Own Delivery',
          enabled: true,
          apiKey: '',
          stats: statsMap['manual'] || null,
        },
      ],
      deliveryChargeInsideDhaka: business.deliveryChargeInsideDhaka || 60,
      deliveryChargeOutsideDhaka: business.deliveryChargeOutsideDhaka || 120,
      freeDeliveryAbove: business.freeDeliveryAbove || 0,
    },
  });
});

// PUT /api/admin/delivery/couriers
// Update courier config in Settings
exports.updateCourierConfig = catchAsync(async (req, res) => {
  const {
    enablePathao, pathaoClientId, pathaoClientSecret,
    enableRedX, redxApiKey,
    enableSteadfast, steadfastApiKey, steadfastSecretKey,
    deliveryChargeInsideDhaka, deliveryChargeOutsideDhaka, freeDeliveryAbove,
  } = req.body;

  const update = {};
  if (enablePathao !== undefined) update['business.enablePathao'] = enablePathao;
  if (pathaoClientId !== undefined) update['business.pathaoClientId'] = pathaoClientId;
  if (pathaoClientSecret !== undefined) update['business.pathaoClientSecret'] = pathaoClientSecret;
  if (enableRedX !== undefined) update['business.enableRedX'] = enableRedX;
  if (redxApiKey !== undefined) update['business.redxApiKey'] = redxApiKey;
  if (enableSteadfast !== undefined) update['business.enableSteadfast'] = enableSteadfast;
  if (steadfastApiKey !== undefined) update['business.steadfastApiKey'] = steadfastApiKey;
  if (steadfastSecretKey !== undefined) update['business.steadfastSecretKey'] = steadfastSecretKey;
  if (deliveryChargeInsideDhaka !== undefined) update['business.deliveryChargeInsideDhaka'] = deliveryChargeInsideDhaka;
  if (deliveryChargeOutsideDhaka !== undefined) update['business.deliveryChargeOutsideDhaka'] = deliveryChargeOutsideDhaka;
  if (freeDeliveryAbove !== undefined) update['business.freeDeliveryAbove'] = freeDeliveryAbove;

  await Settings.updateSingleton(update);
  res.status(StatusCodes.OK).json({ success: true, message: 'Courier configuration saved' });
});

// GET /api/admin/delivery/tracking
// Orders that are shipped but not delivered
exports.getTrackingOrders = catchAsync(async (req, res) => {
  const { courier, page = 1, limit = 20 } = req.query;
  const filter = { status: 'shipped' };
  if (courier) filter.courierPartner = courier;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ shippedAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .populate('user', 'name phone')
      .populate('assignedStaff', 'name')
      .lean(),
    Order.countDocuments(filter),
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      orders,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    },
  });
});

// GET /api/admin/delivery/cod
// COD orders with payment pending
exports.getCodOrders = catchAsync(async (req, res) => {
  const { status = 'delivered', page = 1, limit = 20 } = req.query;

  // COD orders that are delivered but payment still 'pending'
  const filter = {
    paymentMethod: 'cod',
    ...(status === 'delivered' ? { status: 'delivered', paymentStatus: 'pending' } : { status }),
  };

  const [orders, total, totalCodPending] = await Promise.all([
    Order.find(filter)
      .sort({ deliveredAt: -1, createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .populate('user', 'name phone')
      .populate('assignedStaff', 'name')
      .lean(),
    Order.countDocuments(filter),
    Order.aggregate([
      { $match: { paymentMethod: 'cod', paymentStatus: 'pending', status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$totalAmount' } } },
    ]),
  ]);

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      orders,
      totalPendingCod: totalCodPending[0]?.total || 0,
      pagination: { total, page: Number(page), pages: Math.ceil(total / Number(limit)) },
    },
  });
});

// PATCH /api/admin/delivery/cod/:id/collect
// Mark COD as collected (payment = paid)
exports.markCodCollected = catchAsync(async (req, res) => {
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    { paymentStatus: 'paid', paidAt: new Date() },
    { new: true }
  );
  if (!order) {
    return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Order not found' });
  }
  res.status(StatusCodes.OK).json({ success: true, data: { order } });
});

// POST /api/admin/delivery/book/:id
exports.bookOrderWithCourier = catchAsync(async (req, res) => {
  const { id } = req.params;
  const order = await Order.findById(id);

  if (!order) {
    return res.status(StatusCodes.NOT_FOUND).json({ success: false, message: 'Order not found' });
  }

  const settings = await Settings.getSingleton();
  const partner = order.courierPartner || 'pathao';

  try {
    let result;
    if (partner === 'pathao') {
      const token = await pathaoService.issueToken();
      // Add store ID from settings if available
      order.pathaoStoreId = settings.business?.pathaoStoreId;
      result = await pathaoService.createOrder(order, token);
      
      order.trackingId = result.consignment_id;
      order.trackingUrl = `https://pathao.com/courier/tracking?consignment_id=${result.consignment_id}`;
      order.status = 'processing';
      order.statusHistory.push({
        status: 'processing',
        note: `Auto-booked with Pathao. Consignment ID: ${result.consignment_id}`,
        updatedAt: new Date()
      });
    } else {
      return res.status(StatusCodes.BAD_REQUEST).json({ success: false, message: `Auto-booking for ${partner} is coming soon.` });
    }

    await order.save();
    res.status(StatusCodes.OK).json({ 
      success: true, 
      message: `Successfully booked with ${partner}`,
      data: { trackingId: order.trackingId, trackingUrl: order.trackingUrl }
    });
  } catch (err) {
    console.error('Courier Booking Error:', err);
    res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({ 
      success: false, 
      message: err.message || 'Failed to book with courier' 
    });
  }
});
