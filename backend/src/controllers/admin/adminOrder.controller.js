const { StatusCodes } = require('http-status-codes');
const catchAsync = require('../../utils/catchAsync');
const Order = require('../../models/commerce/Order');
const Product = require('../../models/catalog/Product');
const User = require('../../models/auth/User');
const { AppError } = require('../../utils/AppError');

const VALID_STATUSES = ['pending','confirmed','processing','shipped','delivered','cancelled','return_requested','returned'];

// GET /api/admin/orders
exports.getAllOrders = catchAsync(async (req, res) => {
  const { status, paymentStatus, page = 1, limit = 20, search, startDate, endDate } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (paymentStatus) filter.paymentStatus = paymentStatus;
  if (search) {
    const escapedSearch = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    
    // Find users by phone or name to include in search
    const matchingUsers = await User.find({ 
      $or: [
        { phone: { $regex: escapedSearch, $options: 'i' } },
        { name: { $regex: escapedSearch, $options: 'i' } }
      ]
    }).select('_id').lean();
    const userIds = matchingUsers.map(u => u._id);

    filter.$or = [
      { orderNumber: { $regex: escapedSearch, $options: 'i' } },
      { 'shippingAddress.phone': { $regex: escapedSearch, $options: 'i' } },
      { 'shippingAddress.fullName': { $regex: escapedSearch, $options: 'i' } }
    ];

    if (userIds.length > 0) {
      filter.$or.push({ user: { $in: userIds } });
    }
  }
  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) filter.createdAt.$gte = new Date(startDate);
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }
  const [orders, total, statsResult] = await Promise.all([
    Order.find(filter).sort({ createdAt: -1 }).skip((Number(page)-1)*Number(limit)).limit(Number(limit))
      .populate('user', 'name phone').populate('assignedStaff', 'name').populate('createdBy', 'name').lean(),
    Order.countDocuments(filter),
    Order.aggregate([
      { $match: filter },
      { $project: { totalAmount: 1, itemsCount: { $sum: '$items.quantity' } } },
      { $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalItems: { $sum: '$itemsCount' }
      }}
    ])
  ]);
  
  const stats = statsResult[0] || { totalRevenue: 0, totalItems: 0 };
  
  res.status(StatusCodes.OK).json({ 
    success: true, 
    data: { 
      orders, 
      pagination: { total, page: Number(page), pages: Math.ceil(total/Number(limit)) },
      stats: { totalRevenue: stats.totalRevenue, totalItems: stats.totalItems }
    } 
  });
});

// GET /api/admin/orders/:id
exports.getAdminOrderDetail = catchAsync(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user','name phone email')
    .populate('assignedStaff','name phone')
    .populate('invoice')
    .populate('statusHistory.updatedBy', 'name phone');
  if (!order) throw new AppError('Order not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { order } });
});

// PATCH /api/admin/orders/:id/status
exports.updateOrderStatus = catchAsync(async (req, res) => {
  const { status, note, trackingId, courierPartner } = req.body;
  if (!VALID_STATUSES.includes(status)) throw new AppError('Invalid status', StatusCodes.BAD_REQUEST);
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', StatusCodes.NOT_FOUND);
  order.status = status;
  if (trackingId) { order.trackingId = trackingId; order.shippedAt = new Date(); }
  if (courierPartner) order.courierPartner = courierPartner;
  if (status === 'delivered') {
    order.deliveredAt = new Date();
    order.paymentStatus = 'paid';
  }
  order.statusHistory.push({ status, note, updatedBy: req.user._id });
  await order.save();
  res.status(StatusCodes.OK).json({ success: true, data: { order } });
});

// PATCH /api/admin/orders/bulk-status
exports.updateBulkOrderStatus = catchAsync(async (req, res) => {
  const { orderIds, status, note, trackingId, courierPartner } = req.body;
  
  if (!Array.isArray(orderIds) || orderIds.length === 0) {
    throw new AppError('No orders selected', StatusCodes.BAD_REQUEST);
  }
  if (!VALID_STATUSES.includes(status)) {
    throw new AppError('Invalid status', StatusCodes.BAD_REQUEST);
  }

  const updatePromises = orderIds.map(async (id) => {
    const order = await Order.findById(id);
    if (!order) return null; // Skip if not found
    
    order.status = status;
    if (trackingId) { order.trackingId = trackingId; order.shippedAt = new Date(); }
    if (courierPartner) order.courierPartner = courierPartner;
    if (status === 'delivered') {
      order.deliveredAt = new Date();
      order.paymentStatus = 'paid';
    }
    
    order.statusHistory.push({ status, note: note || 'Bulk status update', updatedBy: req.user._id });
    await order.save();
    return order;
  });

  const updatedOrders = (await Promise.all(updatePromises)).filter(Boolean);

  res.status(StatusCodes.OK).json({ 
    success: true, 
    message: `Successfully updated ${updatedOrders.length} orders to ${status}`,
    data: { count: updatedOrders.length } 
  });
});

// PATCH /api/admin/orders/:id/assign
exports.assignStaff = catchAsync(async (req, res) => {
  const order = await Order.findByIdAndUpdate(req.params.id, { assignedStaff: req.body.staffId }, { new: true }).populate('assignedStaff','name phone');
  if (!order) throw new AppError('Order not found', StatusCodes.NOT_FOUND);
  res.status(StatusCodes.OK).json({ success: true, data: { order } });
});

// POST /api/admin/orders
exports.createManualOrder = catchAsync(async (req, res) => {
  const {
    userId, // Can be null if creating a guest order manually
    customerName, customerPhone, addressLine1, district, city,
    items, // Array of { product(id), quantity, size, color }
    source = 'manual',
    deliveryCharge = 60,
    discountAmount = 0,
    notes = ''
  } = req.body;

  if (!items || items.length === 0) throw new AppError('Order must have items', StatusCodes.BAD_REQUEST);

  // Validate User or Create Guest User
  let user;
  if (userId) {
    user = await User.findById(userId);
    if (!user) throw new AppError('User not found', StatusCodes.NOT_FOUND);
  } else {
    // Check if phone exists, otherwise create a guest user
    user = await User.findOne({ phone: customerPhone });
    if (!user) {
      user = await User.create({
        name: customerName,
        phone: customerPhone,
        role: 'customer',
        isGuest: true,
        primaryDistrict: district
      });
    }
  }

  // Calculate items and prices
  let subtotal = 0;
  const orderItems = [];

  for (const item of items) {
    const product = await Product.findById(item.product);
    if (!product || !product.isActive) throw new AppError(`Product ${item.product} not found or inactive`, StatusCodes.BAD_REQUEST);
    
    // Simplistic stock check (omitted deep variant check for brevity, assuming admin knows)
    if (product.stock < item.quantity) throw new AppError(`Not enough stock for ${product.name}`, StatusCodes.BAD_REQUEST);

    const price = product.discountPrice || product.basePrice;
    const itemTotal = price * item.quantity;
    subtotal += itemTotal;

    orderItems.push({
      product: product._id,
      productName: product.name,
      productImage: product.images?.[0]?.url || null,
      size: item.size || '',
      color: item.color || '',
      sku: product.sku,
      quantity: item.quantity,
      unitPrice: price,
      totalPrice: itemTotal,
      purchaseCost: 0 // Optional: fetch from ERP
    });

    // Reduce stock
    product.stock -= item.quantity;
    await product.save();
  }

  const totalAmount = subtotal + deliveryCharge - discountAmount;

  const order = await Order.create({
    user: user._id,
    shippingAddress: {
      fullName: customerName,
      phone: customerPhone,
      addressLine1,
      city,
      district,
    },
    items: orderItems,
    subtotal,
    discountAmount,
    deliveryCharge,
    totalAmount,
    paymentMethod: 'cod', // Manual orders usually COD unless marked paid
    source, // e.g., facebook, whatsapp
    createdBy: req.user._id, // Staff who made it
    notes,
    statusHistory: [{ status: 'pending', note: `Manual order created from ${source}`, updatedBy: req.user._id }]
  });

  res.status(StatusCodes.CREATED).json({ success: true, data: { order } });
});

// ─── GET /api/admin/orders/returns/list ───────────────────────────────────────
exports.getReturnedOrders = catchAsync(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const filter = { 'returnRequest.status': { $ne: null } };
  
  const [orders, total] = await Promise.all([
    Order.find(filter).sort({ 'returnRequest.requestedAt': -1 }).skip((Number(page)-1)*Number(limit)).limit(Number(limit))
      .populate('user', 'name phone').lean(),
    Order.countDocuments(filter),
  ]);
  res.status(StatusCodes.OK).json({ success: true, data: { orders, pagination: { total, page: Number(page), pages: Math.ceil(total/Number(limit)) } } });
});

// ─── PATCH /api/admin/orders/:id/return-process ───────────────────────────────
exports.processReturn = catchAsync(async (req, res) => {
  const { status, refundAmount } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', StatusCodes.NOT_FOUND);
  
  if (!order.returnRequest?.status) {
    throw new AppError('No return requested for this order', StatusCodes.BAD_REQUEST);
  }

  order.returnRequest.status = status;
  if (refundAmount) order.returnRequest.refundAmount = refundAmount;
  if (status === 'completed' || status === 'rejected') {
    order.returnRequest.resolvedAt = new Date();
  }
  
  if (status === 'completed') {
    order.status = 'returned';
    // Increment stock back (optional but good practice)
    for (const item of order.items) {
      if (item.product) {
        Product.findByIdAndUpdate(item.product, { $inc: { soldCount: -item.quantity } }).catch(() => {});
        Product.findOneAndUpdate(
          { _id: item.product, 'variants._id': item.variantId },
          { $inc: { 'variants.$.stock': item.quantity } }
        ).catch(() => {});
      }
    }
  }

  order.statusHistory.push({ status: order.status, note: `Return marked as ${status}`, updatedBy: req.user._id });
  await order.save();

  res.status(StatusCodes.OK).json({ success: true, data: { order } });
});

// ─── PATCH /api/admin/orders/:id/items/:itemId ───────────────────────────────
exports.updateOrderItem = catchAsync(async (req, res) => {
  const { size, color } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) throw new AppError('Order not found', StatusCodes.NOT_FOUND);

  const item = order.items.id(req.params.itemId);
  if (!item) throw new AppError('Item not found in order', StatusCodes.NOT_FOUND);

  const oldDetails = `(Size: ${item.size || 'N/A'}, Color: ${item.color || 'N/A'})`;
  item.size = size !== undefined ? size : item.size;
  item.color = color !== undefined ? color : item.color;
  const newDetails = `(Size: ${item.size || 'N/A'}, Color: ${item.color || 'N/A'})`;

  order.statusHistory.push({ 
    status: order.status, 
    note: `Updated item ${item.productName}: ${oldDetails} -> ${newDetails}`, 
    updatedBy: req.user._id 
  });
  
  await order.save();
  res.status(StatusCodes.OK).json({ success: true, data: { order } });
});
