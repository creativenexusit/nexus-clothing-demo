const mongoose = require('mongoose')

const bannerSchema = new mongoose.Schema(
  {
    title:      { type: String, required: true, trim: true },
    subtitle:   { type: String, trim: true, default: '' },
    btnText:    { type: String, trim: true, default: '' },
    btnLink:    { type: String, trim: true, default: '' },
    image:      {
      url:        { type: String, default: '' },
      publicId:   { type: String, default: '' },
    },
    bgColor:    { type: String, default: '#1e1b4b' },   // fallback color if no image
    textColor:  { type: String, default: '#ffffff' },
    position:   { type: Number, default: 0 },           // sort order
    isActive:   { type: Boolean, default: true },
  },
  { timestamps: true }
)

bannerSchema.index({ isActive: 1, position: 1 })

module.exports = mongoose.model('Banner', bannerSchema)
