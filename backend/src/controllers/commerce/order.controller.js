const mongoose = require('mongoose')
const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const Order = require('../../models/commerce/Order')
const Cart = require('../../models/commerce/Cart')
const Product = require('../../models/catalog/Product')
const User = require('../../models/auth/User')
const Notification = require('../../models/notifications/Notification')
const Settings = require('../../models/system/Settings')
const Invoice = require('../../models/erp/Invoice')
const { AppError } = require('../../utils/AppError')

// ─── POST /api/orders ─────────────────────────────────────────────────────────
exports.placeOrder = catchAsync(async (req, res) => {
  const { items: reqItems, shippingAddress, paymentMethod, notes, deliveryCharge: reqDeliveryCharge, couponCode } = req.body

  if (!reqItems || reqItems.length === 0) {
    throw new AppError('Your cart is empty', StatusCodes.BAD_REQUEST)
  }
  if (!shippingAddress || !shippingAddress.phone || !shippingAddress.fullName) {
    throw new AppError('Please complete your delivery details', StatusCodes.BAD_REQUEST)
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // ACID Transaction — all-or-nothing: stock deduction + order creation
  // ═══════════════════════════════════════════════════════════════════════════
  const session = await mongoose.startSession()

  let order;
  try {
    await session.withTransaction(async () => {
      // 1. Resolve User (Guest vs Authenticated)
      let user;
      if (req.user) {
        user = await User.findById(req.user._id).session(session)
      } else {
        // Guest Checkout: find by phone or create silently
        user = await User.findOne({ phone: shippingAddress.phone }).session(session)
        if (!user) {
          const [created] = await User.create([{
            name: shippingAddress.fullName,
            phone: shippingAddress.phone,
            password: Math.random().toString(36).slice(-8) + 'A1@', // Dummy password
            role: 'customer'
          }], { session })
          user = created
        }
      }

      // If new address provided by guest, save it to their profile if they don't have it
      const existingAddress = user.addresses?.find(a => 
        a.phone === shippingAddress.phone && a.addressLine1 === shippingAddress.addressLine1
      );
      if (!existingAddress) {
        user.addresses.push({
          ...shippingAddress,
          isDefault: user.addresses.length === 0
        });
        await user.save({ session });
      }

      // 2. Validate stock + build order items
      const productIds = reqItems.map((i) => i.product)
      const products = await Product.find({
        _id: { $in: productIds },
        isDeleted: false,
      }).select('+purchaseCost').session(session)

      const productMap = new Map(products.map((p) => [String(p._id), p]))

      const orderItems = []
      for (const item of reqItems) {
        const product = productMap.get(String(item.product))

        if (!product || !product.isActive) {
          throw new AppError(`A product in your cart is no longer available`, StatusCodes.BAD_REQUEST)
        }

        const variantIdToUse = item.variant || item.variantId;
        const variant = product.variants.id(variantIdToUse)
        if (!variant || variant.stock < item.quantity) {
          throw new AppError(
            `Not enough stock for "${product.name}"`,
            StatusCodes.BAD_REQUEST
          )
        }

        orderItems.push({
          product: product._id,
          variantId: variantIdToUse,
          productName: product.name,
          productImage: product.images?.find(img => img.isPrimary)?.url || product.images?.[0]?.url || null,
          size: variant.size,
          color: variant.color,
          sku: variant.sku || '',
          quantity: item.quantity,
          unitPrice: (product.discountedPrice || product.basePrice) + (variant.additionalPrice || 0), 
          totalPrice: ((product.discountedPrice || product.basePrice) + (variant.additionalPrice || 0)) * item.quantity,
          purchaseCost: product.purchaseCost || 0,
        })
      }

      // 3. Calculate Discounts & Create Order
      const subtotal = orderItems.reduce((s, i) => s + i.totalPrice, 0)
      
      // Validate Coupon
      let couponDiscount = 0;
      if (couponCode) {
        const Coupon = require('../../models/commerce/Coupon');
        const coupon = await Coupon.findOne({ code: couponCode.trim().toUpperCase() }).session(session);
        if (coupon && coupon.isValid) {
          const discount = coupon.calculateDiscount(subtotal);
          if (discount) couponDiscount = discount;
          
          // Record usage for the coupon
          if (user) {
            coupon.usedBy.push({ user: user._id, order: null });
            coupon.usageCount += 1;
            await coupon.save({ session });
          }
        }
      }

      const deliveryCharge = Number(reqDeliveryCharge) || 60

      const settings = await Settings.getSingleton()

      // Campaign Discount
      let campaignDiscountAmount = 0
      if (settings.campaign?.isActive && settings.campaign.discountPercent > 0) {
        const now = new Date()
        if (now >= new Date(settings.campaign.startDate) && now <= new Date(settings.campaign.endDate)) {
           campaignDiscountAmount = Math.round((subtotal * settings.campaign.discountPercent) / 100)
        }
      }

      // Loyalty Discount
      let loyaltyDiscountAmount = 0
      const totalUserOrders = user.totalOrders || 0
      if (totalUserOrders >= settings.loyalty.vipThreshold) {
          loyaltyDiscountAmount = Math.round((subtotal * settings.loyalty.vipDiscountPercent) / 100)
      } else if (totalUserOrders >= settings.loyalty.goldThreshold) {
          loyaltyDiscountAmount = Math.round((subtotal * settings.loyalty.goldDiscountPercent) / 100)
      } else if (totalUserOrders >= settings.loyalty.silverThreshold) {
          loyaltyDiscountAmount = Math.round((subtotal * settings.loyalty.silverDiscountPercent) / 100)
      }

      const totalAmount = subtotal - couponDiscount - campaignDiscountAmount - loyaltyDiscountAmount + deliveryCharge

      const [createdOrder] = await Order.create([{
        user: user._id,
        shippingAddress: {
          fullName: shippingAddress.fullName,
          phone: shippingAddress.phone,
          addressLine1: shippingAddress.addressLine1,
          addressLine2: shippingAddress.addressLine2 || '',
          city: shippingAddress.city || shippingAddress.district,
          district: shippingAddress.district,
          postalCode: shippingAddress.postalCode || '',
        },
        items: orderItems,
        subtotal,
        discountAmount: couponDiscount,
        campaignDiscountAmount,
        loyaltyDiscountAmount,
        deliveryCharge,
        totalAmount,
        couponCode: couponCode || null,
        paymentMethod,
        notes: notes || '',
        statusHistory: [{ status: 'pending', note: 'Order placed', updatedBy: req.user ? req.user._id : user._id }],
      }], { session })

      order = createdOrder

      // 4. Deduct stock for specific variants (WITHIN the transaction)
      for (const item of orderItems) {
        if (item.product && item.variantId) {
          await Product.updateOne(
            { _id: item.product, 'variants._id': item.variantId },
            { 
              $inc: { 
                'variants.$.stock': -item.quantity, 
                'variants.$.soldCount': item.quantity, 
                soldCount: item.quantity 
              } 
            }
          ).session(session)
        }
      }

      // 5. Update user stats (WITHIN the transaction for consistency)
      await User.findByIdAndUpdate(user._id, {
        $inc: { totalOrders: 1, totalSpent: totalAmount },
        lastOrderAt: new Date(),
      }).session(session)

      // 6. Clear cart ONLY if user is authenticated and had a DB cart
      if (req.user) {
        await Cart.findOneAndUpdate(
          { user: req.user._id },
          { items: [], couponCode: null, couponDiscount: 0 }
        ).session(session)
      }
    }) // end withTransaction — auto-commits or aborts
  } finally {
    await session.endSession()
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // Non-critical side effects (outside the transaction — fire-and-forget)
  // ═══════════════════════════════════════════════════════════════════════════

  // 7. Create notification (non-critical)
  Notification.create({
    user: order.user,
    type: 'order_placed',
    title: 'Order Placed!',
    message: `Order ${order.orderNumber} has been placed successfully.`,
    data: { orderId: order._id, orderNumber: order.orderNumber },
  }).catch(() => {})

  res.status(StatusCodes.CREATED).json({
    success: true,
    message: 'Order placed successfully',
    data: { order },
  })
})

// ─── GET /api/orders ──────────────────────────────────────────────────────────
exports.getMyOrders = catchAsync(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query
  const filter = { user: req.user._id }
  if (status) filter.status = status

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip((Number(page) - 1) * Number(limit))
      .limit(Number(limit))
      .select('-items.purchaseCost') // hide cost from customer
      .lean(),
    Order.countDocuments(filter),
  ])

  res.status(StatusCodes.OK).json({
    success: true,
    data: {
      orders,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit)),
      },
    },
  })
})

// ─── GET /api/orders/:id ──────────────────────────────────────────────────────
exports.getOrderDetail = catchAsync(async (req, res) => {
  const filter = { _id: req.params.id }
  // TEMPORARY DEBUG: Allow any user to view any order if they have the ID
  // if (req.user && req.user.role === 'customer') {
  //   filter.user = req.user._id
  // }

  const order = await Order.findOne(filter)
    .select('-items.purchaseCost')
    .populate('invoice', 'invoiceNumber pdfUrl issuedAt')
    .lean()

  if (!order) throw new AppError('Order not found', StatusCodes.NOT_FOUND)
  res.status(StatusCodes.OK).json({ success: true, data: { order } })
})

// ─── PATCH /api/orders/:id/cancel ─────────────────────────────────────────────
exports.cancelOrder = catchAsync(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
  if (!order) throw new AppError('Order not found', StatusCodes.NOT_FOUND)

  if (!['pending', 'processing'].includes(order.status)) {
    throw new AppError('This order cannot be cancelled', StatusCodes.BAD_REQUEST)
  }

  order.status = 'cancelled'
  order.statusHistory.push({
    status: 'cancelled',
    note: req.body.reason || 'Cancelled by customer',
    updatedBy: req.user._id,
  })
  await order.save()

  // Restore stock (non-critical)
  for (const item of order.items) {
    if (item.product) {
      Product.findByIdAndUpdate(item.product, { $inc: { soldCount: -item.quantity } }).catch(() => {})
    }
  }

  res.status(StatusCodes.OK).json({ success: true, message: 'Order cancelled', data: { order } })
})

// ─── POST /api/orders/:id/return ─────────────────────────────────────────────
exports.requestReturn = catchAsync(async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id })
  if (!order) throw new AppError('Order not found', StatusCodes.NOT_FOUND)

  if (order.status !== 'delivered') {
    throw new AppError('Only delivered orders can be returned', StatusCodes.BAD_REQUEST)
  }

  if (order.returnRequest?.status) {
    throw new AppError('Return already requested', StatusCodes.BAD_REQUEST)
  }

  order.returnRequest = {
    reason: req.body.reason || '',
    status: 'pending',
    requestedAt: new Date(),
  }
  order.status = 'return_requested'
  order.statusHistory.push({
    status: 'return_requested',
    note: req.body.reason || '',
    updatedBy: req.user._id,
  })
  await order.save()

  res.status(StatusCodes.OK).json({ success: true, message: 'Return request submitted', data: { order } })
})
