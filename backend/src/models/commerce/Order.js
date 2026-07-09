const mongoose = require('mongoose')

const orderItemSchema = new mongoose.Schema({
  // Reference kept for linking, but all display data is snapshotted below
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', default: null },
  variantId: { type: mongoose.Schema.Types.ObjectId, default: null },
  // ─── Snapshot (immutable once order placed) ───────────────────────────────
  productName: { type: String, required: true },
  productImage: { type: String, default: null },
  size: { type: String, default: '' },
  color: { type: String, default: '' },
  sku: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
  totalPrice: { type: Number, required: true, min: 0 },
  purchaseCost: { type: Number, default: 0 }, // ERP cost snapshot
}, { _id: true })

const statusHistorySchema = new mongoose.Schema({
  status: { type: String, required: true },
  note: { type: String, default: '' },
  updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  updatedAt: { type: Date, default: Date.now },
}, { _id: false })

const shippingAddressSchema = new mongoose.Schema({
  fullName: String,
  phone: String,
  addressLine1: String,
  addressLine2: { type: String, default: '' },
  city: String,
  district: String,
  postalCode: { type: String, default: '' },
}, { _id: false })

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  // Snapshot of shipping address — never changes after order placed
  shippingAddress: { type: shippingAddressSchema, required: true },
  items: [orderItemSchema],
  // Pricing
  subtotal: { type: Number, required: true },
  discountAmount: { type: Number, default: 0 }, // Coupon discount
  campaignDiscountAmount: { type: Number, default: 0 },
  loyaltyDiscountAmount: { type: Number, default: 0 },
  deliveryCharge: { type: Number, default: 60 },
  totalAmount: { type: Number, required: true },
  // Coupon snapshot
  couponCode: { type: String, default: null },
  // Payment
  paymentMethod: {
    type: String,
    enum: ['cod', 'bkash', 'nagad', 'sslcommerz'],
    required: true,
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending',
  },
  paymentReference: { type: String, default: null },
  paidAt: { type: Date, default: null },
  // Order lifecycle
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'return_requested', 'returned'],
    default: 'pending',
  },
  statusHistory: [statusHistorySchema],
  // Delivery
  courierPartner: {
    type: String,
    enum: ['pathao', 'redx', 'steadfast', 'manual', null],
    default: null,
  },
  trackingId: { type: String, default: null },
  trackingUrl: { type: String, default: null },
  shippedAt: { type: Date, default: null },
  deliveredAt: { type: Date, default: null },
  // Staff & Manual Orders
  assignedStaff: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null }, // Admin/Staff who manually created it
  source: {
    type: String,
    enum: ['website', 'facebook', 'whatsapp', 'manual'],
    default: 'website'
  },
  // Return
  returnRequest: {
    reason: { type: String, default: '' },
    status: { type: String, enum: ['pending', 'approved', 'rejected', 'completed', null], default: null },
    requestedAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    refundAmount: { type: Number, default: 0 },
  },
  invoice: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice', default: null },
  notes: { type: String, default: '' },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})

orderSchema.index({ user: 1, createdAt: -1 })
orderSchema.index({ status: 1, createdAt: -1 })
orderSchema.index({ assignedStaff: 1 })
orderSchema.index({ createdAt: -1 })

// Auto-generate order number
orderSchema.pre('save', async function (next) {
  if (this.orderNumber) return next()
  
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const dateStr = `${year}-${month}-${day}` // e.g., 2026-02-01

  // Find the last order created today to get the highest sequence number
  const lastOrder = await mongoose.model('Order')
    .findOne({ orderNumber: new RegExp(`^${dateStr}-`) })
    .sort({ orderNumber: -1 }) // Sort descending to get the highest
    .select('orderNumber')
    .lean()

  let nextSeq = 1
  if (lastOrder && lastOrder.orderNumber) {
    const parts = lastOrder.orderNumber.split('-')
    if (parts.length === 4) {
      nextSeq = parseInt(parts[3], 10) + 1
    }
  }

  this.orderNumber = `${dateStr}-${String(nextSeq).padStart(4, '0')}`
  next()
})

// ERP virtual: gross profit per order
orderSchema.virtual('grossProfit').get(function () {
  const cogs = this.items.reduce((s, i) => s + i.purchaseCost * i.quantity, 0)
  return this.totalAmount - this.deliveryCharge - cogs
})

module.exports = mongoose.model('Order', orderSchema)
