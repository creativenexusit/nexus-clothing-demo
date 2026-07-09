const mongoose = require('mongoose')

const stockLogSchema = new mongoose.Schema({
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true
  },
  variantId: {
    type: String,
    required: true
  },
  change: {
    type: Number,
    required: true
  },
  previousStock: {
    type: Number,
    required: true
  },
  newStock: {
    type: Number,
    required: true
  },
  reason: {
    type: String,
    enum: ['restock', 'correction', 'order_fulfillment', 'return', 'manual_adjustment'],
    default: 'manual_adjustment'
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  note: {
    type: String
  }
}, { timestamps: true })

// Add indexes for performance
stockLogSchema.index({ product: 1, createdAt: -1 })
stockLogSchema.index({ performedBy: 1 })

const StockLog = mongoose.model('StockLog', stockLogSchema)

module.exports = StockLog
