const mongoose = require('mongoose')
const slugify = require('slugify')

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, maxlength: 50 },
  slug: { type: String, unique: true },
  description: { type: String, default: '' },
  image: {
    url: { type: String, default: null },
    publicId: { type: String, default: null }, // Cloudinary publicId
  },
  parent: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', default: null },
  isActive: { type: Boolean, default: true },
  isDeleted: { type: Boolean, default: false },
  deletedAt: { type: Date, default: null },
  sortOrder: { type: Number, default: 0 },
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true },
})

categorySchema.index({ parent: 1, isActive: 1, isDeleted: 1 })

categorySchema.virtual('subcategories', {
  ref: 'Category',
  localField: '_id',
  foreignField: 'parent',
  match: { isDeleted: false },
})

categorySchema.pre('save', function (next) {
  if (this.isModified('name')) {
    this.slug = slugify(this.name, { lower: true, strict: true })
  }
  next()
})

categorySchema.statics.findActive = function (filter = {}) {
  return this.find({ ...filter, isDeleted: false })
}

module.exports = mongoose.model('Category', categorySchema)
