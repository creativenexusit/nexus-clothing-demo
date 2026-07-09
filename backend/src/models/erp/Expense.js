const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  type: { type: String, enum: ['marketing','delivery','packaging','salary','rent','utilities','other'], required: true },
  title: { type: String, required: true, trim: true },
  amount: { type: Number, required: true, min: 0 },
  description: String,
  date: { type: Date, required: true, default: Date.now },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
  reference: String,
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

expenseSchema.index({ type: 1 });
expenseSchema.index({ date: -1 });

module.exports = mongoose.model('Expense', expenseSchema);
