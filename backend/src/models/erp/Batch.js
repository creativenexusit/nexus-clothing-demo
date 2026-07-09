const mongoose = require('mongoose');

const batchSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  batchNumber: { type: String, unique: true },
  supplier: { type: String, trim: true },
  purchasedQty: { type: Number, required: true, min: 1 },
  costPerUnit: { type: Number, required: true, min: 0 },
  totalCost: Number,
  purchaseDate: { type: Date, required: true, default: Date.now },
  receivedDate: Date,
  variantBreakdown: [{ size: String, color: String, qty: Number }],
  notes: String,
  invoiceRef: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

batchSchema.index({ product: 1, purchaseDate: -1 });

batchSchema.pre('save', function (next) {
  this.totalCost = this.purchasedQty * this.costPerUnit;
  if (!this.batchNumber) this.batchNumber = `BATCH-${Date.now()}`;
  next();
});

module.exports = mongoose.model('Batch', batchSchema);
