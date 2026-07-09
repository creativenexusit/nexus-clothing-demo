const mongoose = require('mongoose')
const slugify = require('slugify')

const variantSchema = new mongoose.Schema({
  size: { type: String, enum: ['XS','S','M','L','XL','XXL','XXXL','Free Size'], required: true },
  color: { type: String, required: true, trim: true },
  colorHex: { type: String, default: '#000000' },
  sku: { type: String, sparse: true, trim: true },
  stock: { type: Number, required: true, min: 0, default: 0 },
  soldCount: { type: Number, default: 0 },
  additionalPrice: { type: Number, default: 0 },
}, { _id: true })

const imageSchema = new mongoose.Schema({
  url: { type: String, required: true },
  publicId: { type: String, default: null }, // Cloudinary public_id for deletion
  altText: String,
  isPrimary: { type: Boolean, default: false },
}, { _id: true })

const productSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 150 },
  slug: { type: String, unique: true },
  description: { type: String, required: true, maxlength: 5000 },
  shortDescription: { type: String, maxlength: 300 },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  subCategory: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  brand: { type: mongoose.Schema.Types.ObjectId, ref: 'Brand', default: null },
  tags: [{ type: String, lowercase: true, trim: true }],
  images: [imageSchema],
  videoUrl: { type: String, default: '' }, // YouTube/Facebook video link
  variants: [variantSchema],
  // Pricing
  basePrice: { type: Number, required: true, min: 0 },
  discountedPrice: { type: Number, min: 0, default: null },
  discountPercent: { type: Number, min: 0, max: 100, default: 0 },
  purchaseCost: { type: Number, min: 0, default: 0, select: false }, // ERP — hidden from API
  // Status flags
  isActive: { type: Boolean, default: true },        // visibility
  isFeatured: { type: Boolean, default: false },
  isNewArrival: { type: Boolean, default: false },
  // Soft delete — NEVER hard delete products
  isDeleted: { type: Boolean, default: false, index: true },
  deletedAt: { type: Date, default: null },
  // Denormalized stats (updated async, not source of truth)
  soldCount: { type: Number, default: 0 },
  viewCount: { type: Number, default: 0 },
  wishlistCount: { type: Number, default: 0 },
  averageRating: { type: Number, default: 0, min: 0, max: 5 },
  reviewCount: { type: Number, default: 0 },
  // SEO
  metaTitle: { type: String, default: '' },
  metaDescription: { type: String, default: '' },
  // Size guide
  sizeChart: {
    hasChart: { type: Boolean, default: false },
    chartImage: { url: String, publicId: String },
    measurements: [{ size: String, chest: Number, waist: Number, hips: Number, length: Number }],
  },
  weight: { type: Number, default: 0.5 }, // kg — for delivery cost calculation
  displayOrder: { type: Number, default: 0 }, // For manual sorting on frontend
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})

// ─── Indexes ──────────────────────────────────────────────────────────────────
productSchema.index({ category: 1, isActive: 1, isDeleted: 1 })
productSchema.index({ basePrice: 1 })
productSchema.index({ soldCount: -1 })
productSchema.index({ createdAt: -1 })
productSchema.index({ displayOrder: 1, createdAt: -1 })
productSchema.index({ isFeatured: 1, isActive: 1, isDeleted: 1 })
productSchema.index({ name: 'text', description: 'text', tags: 'text' })

// ─── Virtuals ─────────────────────────────────────────────────────────────────
productSchema.virtual('totalStock').get(function () {
  return this.variants.reduce((s, v) => s + (v.stock || 0), 0)
})

productSchema.virtual('isInStock').get(function () {
  return this.variants.some((v) => v.stock > 0)
})

productSchema.virtual('primaryImage').get(function () {
  if (!this.images || !this.images.length) return null
  return this.images.find((i) => i.isPrimary)?.url || this.images[0]?.url || null
})

productSchema.virtual('effectivePrice').get(function () {
  return this.discountedPrice || this.basePrice
})

// ─── Auto-slug + discount percent ────────────────────────────────────────────
productSchema.pre('save', async function (next) {
  if (this.isModified('name')) {
    let base = slugify(this.name, { lower: true, strict: true })
    let slug = base
    let count = 1
    while (await mongoose.model('Product').exists({ slug, _id: { $ne: this._id } })) {
      slug = `${base}-${count++}`
    }
    this.slug = slug
  }

  if (this.discountedPrice && this.basePrice > 0) {
    this.discountPercent = Math.round(
      ((this.basePrice - this.discountedPrice) / this.basePrice) * 100
    )
  } else {
    this.discountPercent = 0
  }

  next()
})

// ─── Static: safe findActive (excludes deleted) ───────────────────────────────
productSchema.statics.findActive = function (filter = {}) {
  return this.find({ ...filter, isDeleted: false })
}

productSchema.statics.findOneActive = function (filter = {}) {
  return this.findOne({ ...filter, isDeleted: false })
}

module.exports = mongoose.model('Product', productSchema)
