const mongoose = require('mongoose');

const couponSchema = new mongoose.Schema({
  code: { type: String, required: true, unique: true, uppercase: true, trim: true, maxlength: 20 },
  description: String,
  discountType: { type: String, enum: ['percentage', 'fixed'], required: true },
  discountValue: { type: Number, required: true, min: 0 },
  maxDiscount: { type: Number, default: null },
  minOrderAmount: { type: Number, default: 0 },
  maxUses: { type: Number, default: null },
  usedCount: { type: Number, default: 0 },
  maxUsesPerUser: { type: Number, default: 1 },
  usedBy: [{ user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, usedAt: { type: Date, default: Date.now } }],
  expiresAt: { type: Date, required: true },
  isActive: { type: Boolean, default: true },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } });

couponSchema.index({ expiresAt: 1, isActive: 1 });

couponSchema.virtual('isValid').get(function () {
  return this.isActive && this.expiresAt > new Date() && (this.maxUses === null || this.usedCount < this.maxUses);
});

couponSchema.methods.calculateDiscount = function (amount) {
  if (!this.isValid || amount < this.minOrderAmount) return 0;
  let d = this.discountType === 'percentage' ? (amount * this.discountValue) / 100 : this.discountValue;
  if (this.maxDiscount) d = Math.min(d, this.maxDiscount);
  return Math.min(d, amount);
};

module.exports = mongoose.model('Coupon', couponSchema);
