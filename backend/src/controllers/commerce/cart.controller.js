const { StatusCodes } = require('http-status-codes')
const catchAsync = require('../../utils/catchAsync')
const Cart = require('../../models/commerce/Cart')
const Product = require('../../models/catalog/Product')
const Coupon = require('../../models/commerce/Coupon')
const Settings = require('../../models/system/Settings')
const User = require('../../models/auth/User')
const { AppError } = require('../../utils/AppError')

// ─── GET /api/cart ────────────────────────────────────────────────────────────
exports.getCart = catchAsync(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id }).lean()
  if (!cart) cart = { items: [], subtotal: 0, total: 0, itemCount: 0, couponDiscount: 0 }

  // Compute subtotal dynamically for accurate discount math
  const subtotal = cart.items.reduce((s, i) => s + (i.unitPrice * i.quantity), 0)

  // Fetch Settings & User stats for dynamic discounts
  const settings = await Settings.getSingleton()
  const user = await User.findById(req.user._id).select('totalOrders')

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
  const totalUserOrders = user?.totalOrders || 0
  if (totalUserOrders >= settings.loyalty.vipThreshold) {
      loyaltyDiscountAmount = Math.round((subtotal * settings.loyalty.vipDiscountPercent) / 100)
  } else if (totalUserOrders >= settings.loyalty.goldThreshold) {
      loyaltyDiscountAmount = Math.round((subtotal * settings.loyalty.goldDiscountPercent) / 100)
  } else if (totalUserOrders >= settings.loyalty.silverThreshold) {
      loyaltyDiscountAmount = Math.round((subtotal * settings.loyalty.silverDiscountPercent) / 100)
  }

  // Merge dynamic fields into cart response
  const cartWithDiscounts = {
    ...cart,
    campaignDiscountAmount,
    loyaltyDiscountAmount,
    subtotal
  }

  res.status(StatusCodes.OK).json({
    success: true,
    data: { cart: cartWithDiscounts },
  })
})

// ─── POST /api/cart/add ───────────────────────────────────────────────────────
exports.addToCart = catchAsync(async (req, res) => {
  const { productId, variantId, quantity = 1 } = req.body

  // Validate product is live
  const product = await Product.findOne({ _id: productId, isActive: true, isDeleted: false })
  if (!product) throw new AppError('Product is not available', StatusCodes.NOT_FOUND)

  const variant = product.variants.id(variantId)
  if (!variant) throw new AppError('Selected variant not found', StatusCodes.BAD_REQUEST)

  const qty = Number(quantity)
  if (variant.stock < qty) {
    throw new AppError(`Only ${variant.stock} item(s) in stock`, StatusCodes.BAD_REQUEST)
  }

  // Price snapshot at time of add
  const unitPrice = product.discountedPrice ?? (product.basePrice + (variant.additionalPrice || 0))

  let cart = await Cart.findOne({ user: req.user._id })
  if (!cart) cart = new Cart({ user: req.user._id, items: [] })

  const existing = cart.items.find(
    (i) => String(i.product) === productId && String(i.variantId) === variantId
  )

  if (existing) {
    const newQty = existing.quantity + qty
    if (newQty > variant.stock) {
      throw new AppError(`Cannot add more — only ${variant.stock} in stock`, StatusCodes.BAD_REQUEST)
    }
    existing.quantity = Math.min(newQty, 50)
  } else {
    cart.items.push({
      product: productId,
      variantId,
      name: product.name,
      image: product.primaryImage,
      size: variant.size,
      color: variant.color,
      quantity: qty,
      unitPrice,
    })
  }

  await cart.save()
  res.status(StatusCodes.OK).json({ success: true, data: { cart } })
})

// ─── PATCH /api/cart/item/:itemId ─────────────────────────────────────────────
exports.updateCartItem = catchAsync(async (req, res) => {
  const { quantity } = req.body
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart) throw new AppError('Cart not found', StatusCodes.NOT_FOUND)

  const item = cart.items.id(req.params.itemId)
  if (!item) throw new AppError('Item not in cart', StatusCodes.NOT_FOUND)

  if (Number(quantity) < 1) {
    cart.items.pull(req.params.itemId)
  } else {
    item.quantity = Math.min(Number(quantity), 50)
  }

  await cart.save()
  res.status(StatusCodes.OK).json({ success: true, data: { cart } })
})

// ─── DELETE /api/cart/item/:itemId ────────────────────────────────────────────
exports.removeCartItem = catchAsync(async (req, res) => {
  const cart = await Cart.findOne({ user: req.user._id })
  if (!cart) throw new AppError('Cart not found', StatusCodes.NOT_FOUND)

  cart.items.pull(req.params.itemId)
  // Reset coupon if cart becomes empty
  if (cart.items.length === 0) {
    cart.couponCode = null
    cart.couponDiscount = 0
  }
  await cart.save()
  res.status(StatusCodes.OK).json({ success: true, data: { cart } })
})

// ─── DELETE /api/cart/clear ───────────────────────────────────────────────────
exports.clearCart = catchAsync(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { items: [], couponCode: null, couponDiscount: 0 }
  )
  res.status(StatusCodes.OK).json({ success: true, message: 'Cart cleared' })
})

// ─── POST /api/cart/coupon ────────────────────────────────────────────────────
exports.applyCoupon = catchAsync(async (req, res) => {
  const { code, subtotal } = req.body
  if (!code) throw new AppError('Coupon code is required', StatusCodes.BAD_REQUEST)
  if (subtotal === undefined) throw new AppError('Subtotal is required to validate coupon', StatusCodes.BAD_REQUEST)

  const coupon = await Coupon.findOne({ code: code.trim().toUpperCase() })
  if (!coupon || !coupon.isValid) throw new AppError('Invalid or expired coupon', StatusCodes.BAD_REQUEST)

  // Per-user limit check
  const used = coupon.usedBy.filter((u) => String(u.user) === String(req.user._id)).length
  if (used >= coupon.maxUsesPerUser) throw new AppError('You have already used this coupon', StatusCodes.BAD_REQUEST)

  const discount = coupon.calculateDiscount(Number(subtotal))
  if (!discount) throw new AppError(`Minimum order ৳${coupon.minOrderAmount} required`, StatusCodes.BAD_REQUEST)

  res.status(StatusCodes.OK).json({
    success: true,
    message: `Coupon applied — you save ৳${discount}`,
    data: { discountAmount: discount, coupon: { discountPercent: coupon.discountPercent } },
  })
})

// ─── DELETE /api/cart/coupon ──────────────────────────────────────────────────
exports.removeCoupon = catchAsync(async (req, res) => {
  await Cart.findOneAndUpdate(
    { user: req.user._id },
    { couponCode: null, couponDiscount: 0 }
  )
  res.status(StatusCodes.OK).json({ success: true, message: 'Coupon removed' })
})
