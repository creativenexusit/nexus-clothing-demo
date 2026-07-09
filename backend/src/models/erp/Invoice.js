const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
  invoiceNumber: { type: String, unique: true },
  pdfUrl: String,
  pdfPublicId: String,
  companyInfo: { name: String, logo: String, address: String, phone: String, email: String, website: String },
  vatRate: { type: Number, default: 0 },
  vatAmount: { type: Number, default: 0 },
  issuedAt: { type: Date, default: Date.now },
}, { timestamps: true });


invoiceSchema.pre('save', async function (next) {
  if (!this.invoiceNumber) {
    const year = new Date().getFullYear();
    const count = await mongoose.model('Invoice').countDocuments({ invoiceNumber: new RegExp(`^INV-${year}`) });
    this.invoiceNumber = `INV-${year}-${String(count + 1).padStart(5, '0')}`;
  }
  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);
