const express = require('express');
const router = express.Router();
const PDFDocument = require('pdfkit');
const { authenticate } = require('../middlewares/auth');
const Invoice = require('../models/erp/Invoice');
const Order = require('../models/commerce/Order');
const catchAsync = require('../utils/catchAsync');
const { AppError } = require('../utils/AppError');

// ─── GET /api/invoices/:id/download ──────────────────────────────────────────
router.get('/:id/download', authenticate, catchAsync(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (!invoice) throw new AppError('Invoice not found', 404);

  const order = await Order.findById(invoice.order)
    .populate('user', 'name phone email')
    .lean();
  if (!order) throw new AppError('Associated order not found', 404);

  // ─── Build PDF ───────────────────────────────────────────────────────────
  const doc = new PDFDocument({ size: 'A4', margin: 50 });

  // Set response headers for PDF download
  const filename = `${invoice.invoiceNumber}.pdf`;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  doc.pipe(res);

  const primaryColor = '#1a1a2e';
  const accentColor = '#e94560';
  const lightGray = '#f5f5f5';

  // ─── Header ────────────────────────────────────────────────────────────
  doc
    .fontSize(24)
    .fillColor(primaryColor)
    .text(invoice.companyInfo?.name || 'Smart Clothing', 50, 50)
    .fontSize(10)
    .fillColor('#666')
    .text(invoice.companyInfo?.address || 'Dhaka, Bangladesh', 50, 80)
    .text(invoice.companyInfo?.phone || '', 50, 95)
    .text(invoice.companyInfo?.email || '', 50, 110);

  // Invoice badge
  doc
    .fontSize(28)
    .fillColor(accentColor)
    .text('INVOICE', 400, 50, { align: 'right' })
    .fontSize(10)
    .fillColor('#666')
    .text(`Invoice #: ${invoice.invoiceNumber}`, 400, 85, { align: 'right' })
    .text(`Date: ${new Date(invoice.issuedAt).toLocaleDateString('en-BD', { year: 'numeric', month: 'long', day: 'numeric' })}`, 400, 100, { align: 'right' })
    .text(`Order #: ${order.orderNumber || 'N/A'}`, 400, 115, { align: 'right' });

  // Divider line
  doc
    .moveTo(50, 140)
    .lineTo(545, 140)
    .strokeColor(accentColor)
    .lineWidth(2)
    .stroke();

  // ─── Bill To ───────────────────────────────────────────────────────────
  doc
    .fontSize(11)
    .fillColor(primaryColor)
    .font('Helvetica-Bold')
    .text('BILL TO:', 50, 160)
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#333')
    .text(order.shippingAddress?.fullName || order.user?.name || 'Customer', 50, 178)
    .text(order.shippingAddress?.phone || order.user?.phone || '', 50, 193)
    .text(order.shippingAddress?.addressLine1 || '', 50, 208);
  
  if (order.shippingAddress?.city || order.shippingAddress?.district) {
    doc.text(
      `${order.shippingAddress?.city || ''} ${order.shippingAddress?.district || ''}`.trim(),
      50, 223
    );
  }

  // Payment info on the right
  doc
    .font('Helvetica-Bold')
    .fontSize(11)
    .fillColor(primaryColor)
    .text('PAYMENT:', 350, 160)
    .font('Helvetica')
    .fontSize(10)
    .fillColor('#333')
    .text(`Method: ${(order.paymentMethod || 'COD').toUpperCase()}`, 350, 178)
    .text(`Status: ${(order.paymentStatus || 'pending').toUpperCase()}`, 350, 193);

  // ─── Items Table ────────────────────────────────────────────────────────
  const tableTop = 260;
  const colX = { item: 50, size: 250, qty: 340, price: 410, total: 480 };

  // Table header background
  doc
    .rect(50, tableTop - 5, 495, 25)
    .fillColor(primaryColor)
    .fill();

  doc
    .font('Helvetica-Bold')
    .fontSize(9)
    .fillColor('#fff')
    .text('ITEM', colX.item + 5, tableTop + 2)
    .text('SIZE', colX.size, tableTop + 2)
    .text('QTY', colX.qty, tableTop + 2)
    .text('PRICE', colX.price, tableTop + 2)
    .text('TOTAL', colX.total, tableTop + 2);

  // Table rows
  let y = tableTop + 30;
  doc.font('Helvetica').fontSize(9).fillColor('#333');

  const items = order.items || [];
  items.forEach((item, index) => {
    // Zebra striping
    if (index % 2 === 0) {
      doc.rect(50, y - 5, 495, 22).fillColor(lightGray).fill();
    }

    doc
      .fillColor('#333')
      .text(item.productName || 'Product', colX.item + 5, y, { width: 190 })
      .text(item.size || '—', colX.size, y)
      .text(String(item.quantity), colX.qty, y)
      .text(`৳${(item.unitPrice || 0).toLocaleString()}`, colX.price, y)
      .text(`৳${(item.totalPrice || 0).toLocaleString()}`, colX.total, y);
    
    y += 22;

    // Page break if needed
    if (y > 700) {
      doc.addPage();
      y = 50;
    }
  });

  // ─── Totals ─────────────────────────────────────────────────────────────
  y += 15;
  doc
    .moveTo(350, y)
    .lineTo(545, y)
    .strokeColor('#ddd')
    .lineWidth(1)
    .stroke();

  y += 10;
  const drawTotalLine = (label, amount, bold = false) => {
    doc
      .font(bold ? 'Helvetica-Bold' : 'Helvetica')
      .fontSize(bold ? 11 : 10)
      .fillColor(bold ? primaryColor : '#555')
      .text(label, 350, y)
      .text(`৳${amount.toLocaleString()}`, 480, y);
    y += 20;
  };

  drawTotalLine('Subtotal:', order.subtotal || 0);
  
  if (order.discountAmount > 0) {
    drawTotalLine('Coupon Discount:', -order.discountAmount);
  }
  if (order.campaignDiscountAmount > 0) {
    drawTotalLine('Campaign Discount:', -order.campaignDiscountAmount);
  }
  if (order.loyaltyDiscountAmount > 0) {
    drawTotalLine('Loyalty Discount:', -order.loyaltyDiscountAmount);
  }
  
  drawTotalLine('Delivery Charge:', order.deliveryCharge || 0);

  if (invoice.vatRate > 0) {
    drawTotalLine(`VAT (${invoice.vatRate}%):`, invoice.vatAmount || 0);
  }

  // Total separator
  doc
    .moveTo(350, y)
    .lineTo(545, y)
    .strokeColor(accentColor)
    .lineWidth(2)
    .stroke();
  y += 10;

  drawTotalLine('TOTAL:', order.totalAmount || 0, true);

  // ─── Footer ─────────────────────────────────────────────────────────────
  const footerY = doc.page.height - 80;
  doc
    .moveTo(50, footerY - 10)
    .lineTo(545, footerY - 10)
    .strokeColor('#ddd')
    .lineWidth(0.5)
    .stroke();

  doc
    .font('Helvetica')
    .fontSize(8)
    .fillColor('#999')
    .text('Thank you for shopping with us!', 50, footerY, { align: 'center' })
    .text(
      invoice.companyInfo?.website || 'www.smartclothing.com',
      50,
      footerY + 15,
      { align: 'center' }
    )
    .text(
      'This is a computer-generated invoice and does not require a signature.',
      50,
      footerY + 30,
      { align: 'center' }
    );

  // Finalize PDF
  doc.end();
}));

module.exports = router;
