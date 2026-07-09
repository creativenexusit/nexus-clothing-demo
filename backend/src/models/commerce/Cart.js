const mongoose = require('mongoose')

// Cart item — uses snapshot prices, not live product prices
const cartItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: { type: mongoose.Schema.Types.ObjectId, required: true },
  // Snapshot at time of add (so price changes don't break cart)
  name: { type: String, required: true },
  image: { type: String, default: null },
  size: { type: String, default: '' },
  color: { type: String, default: '' },
  quantity: { type: Number, required: true, min: 1, max: 50, default: 1 },
  unitPrice: { type: Number, required: true, min: 0 },
}, { _id: true })

const cartSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true, // one cart per user
  },
  items: [cartItemSchema],
  couponCode: { type: String, default: null },
  couponDiscount: { type: Number, default: 0, min: 0 },
  // Auto-expire abandoned carts after 30 days
  expiresAt: {
    type: Date,
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
  },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})

cartSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

cartSchema.virtual('subtotal').get(function () {
  return this.items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)
})

cartSchema.virtual('itemCount').get(function () {
  return this.items.reduce((s, i) => s + i.quantity, 0)
})

cartSchema.virtual('total').get(function () {
  return Math.max(0, this.subtotal - this.couponDiscount)
})

module.exports = mongoose.model('Cart', cartSchema)
