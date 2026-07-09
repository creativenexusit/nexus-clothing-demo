import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { getImageUrl } from './getImageUrl';

const getQRDataUrl = async (url) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      resolve(canvas.toDataURL('image/jpeg'));
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
};

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0);

export const generateInvoicePDF = async (order, settings) => {
  const doc = new jsPDF();
  const primaryColor = [79, 70, 229]; // Indigo-600 (Assuming primary color)
  
  const brandName = settings?.company?.name || 'SMART CLOTHING';
  const brandAddress = settings?.company?.address || '';
  const brandPhone = settings?.company?.phone || '';
  const brandEmail = settings?.company?.email || '';
  const brandWebsite = window.location.origin;
  const logoUrl = settings?.company?.favicon?.url || settings?.company?.lightLogo?.url;

  // 1. TOP COLOR BAR
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(0, 0, 210, 3, 'F');

  // 2. WATERMARK
  if (logoUrl) {
    const logoData = await getQRDataUrl(getImageUrl(logoUrl));
    if (logoData) {
      doc.saveGraphicsState();
      doc.setGState(new doc.GState({ opacity: 0.03 }));
      doc.addImage(logoData, 'JPEG', 30, 80, 150, 150, undefined, 'FAST', -15);
      doc.restoreGraphicsState();
    }
  }

  let yPos = 18;

  // 3. HEADER
  if (logoUrl) {
    const logoData = await getQRDataUrl(getImageUrl(logoUrl));
    if (logoData) {
      doc.addImage(logoData, 'JPEG', 96, yPos, 18, 18);
      yPos += 24;
    }
  }

  doc.setFontSize(20);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(20, 20, 20);
  doc.text(brandName.toUpperCase(), 105, yPos, { align: 'center', charSpace: 0.5 });
  yPos += 8;

  if (settings?.company?.tagline) {
    doc.setFontSize(8);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(settings.company.tagline.toUpperCase(), 105, yPos, { align: 'center' });
    yPos += 6;
  }

  doc.setFontSize(9);
  doc.setFont(undefined, 'normal');
  doc.setTextColor(80, 80, 80);
  if (brandAddress) {
    const splitAddress = doc.splitTextToSize(brandAddress, 140);
    doc.text(splitAddress, 105, yPos, { align: 'center' });
    yPos += (splitAddress.length * 4.5);
  }

  const contactLine = [brandPhone, brandEmail, brandWebsite.replace(/^https?:\/\//, '')].filter(Boolean).join('  |  ');
  doc.setFontSize(8);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(140, 140, 140);
  doc.text(contactLine, 105, yPos, { align: 'center' });
  
  yPos += 10;
  doc.setDrawColor(245, 245, 245);
  doc.setLineWidth(0.5);
  doc.line(14, yPos, 196, yPos);
  yPos += 12;

  // 4. BILLED TO & ORDER DETAILS
  doc.setFontSize(7.5);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(160, 160, 160);
  
  doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.rect(14, yPos - 2.5, 0.8, 3.5, 'F'); 
  doc.text('BILLED TO', 18, yPos);
  
  doc.rect(196, yPos - 2.5, 0.8, 3.5, 'F'); 
  doc.text('ORDER DETAILS', 193, yPos, { align: 'right' });

  yPos += 8;
  let leftY = yPos;
  let rightY = yPos;

  // Billed To Content
  if (order.shippingAddress) {
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(30, 30, 30);
    doc.text(order.shippingAddress.fullName || '', 14, leftY); leftY += 7;
    
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(`Phone: ${order.shippingAddress.phone || ''}`, 14, leftY); leftY += 5;
    doc.text(order.shippingAddress.addressLine1 || '', 14, leftY); leftY += 5;
    doc.text(`${order.shippingAddress.city}, ${order.shippingAddress.district || ''}`, 14, leftY); leftY += 8;

    // Removed Customer Note from PDF as per request
  }

  // Order Details Content
  const orderNum = order.orderNumber || order.orderId || order._id?.slice(-8).toUpperCase();
  const addOrderLine = (label, value, isBoldVal = true) => {
    doc.setFontSize(7.5);
    doc.setFont(undefined, 'bold');
    doc.setTextColor(160, 160, 160);
    doc.text(label.toUpperCase(), 140, rightY);
    
    doc.setFontSize(9.5);
    doc.setTextColor(40, 40, 40);
    doc.setFont(undefined, isBoldVal ? 'bold' : 'normal');
    doc.text(value, 196, rightY, { align: 'right' });
    rightY += 6.5;
  };

  addOrderLine('Invoice No:', `#${orderNum}`);
  addOrderLine('Date:', new Date(order.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true }), false);
  addOrderLine('Payment:', order.paymentMethod?.toUpperCase()?.replace(/_/g, ' ') || 'COD');

  // 5. ITEMS TABLE
  let tableStartY = Math.max(leftY, rightY) + 10;
  const tableColumn = ["#", "Description", "Qty", "Unit Price", "Total"];
  const tableRows = [];

  order.items?.forEach((item, idx) => {
    const desc = `${item.productName}\n${[item.size, item.color].filter(Boolean).join('  ·  ')}`;
    tableRows.push([
      String(idx + 1).padStart(2, '0'),
      desc,
      item.quantity?.toString() || '1',
      `TK ${fmt(item.unitPrice)}`,
      `TK ${fmt(item.unitPrice * item.quantity)}`
    ]);
  });

  doc.autoTable({
    startY: tableStartY,
    head: [tableColumn],
    body: tableRows,
    theme: 'plain',
    headStyles: { 
      textColor: [30, 30, 30], 
      fontStyle: 'bold', 
      fontSize: 8.5, 
      lineWidth: { bottom: 0.3 }, 
      lineColor: [30, 30, 30],
      cellPadding: 3
    },
    bodyStyles: { borderBottomWidth: 0.03, borderBottomColor: [245, 245, 245], cellPadding: 4 },
    columnStyles: {
      0: { cellWidth: 10, fontStyle: 'bold', textColor: [180, 180, 180] },
      1: { fontStyle: 'bold' },
      2: { halign: 'center' },
      3: { halign: 'right' },
      4: { halign: 'right', fontStyle: 'bold' }
    },
    styles: { fontSize: 9.5 }
  });

  // 6. CALCULATIONS
  const finalY = doc.lastAutoTable.finalY + 12;
  
  // Payment Status Box
  doc.setFillColor(250, 250, 250);
  doc.roundedRect(14, finalY, 80, 22, 2, 2, 'F');
  doc.setFontSize(7.5);
  doc.setFont(undefined, 'bold');
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text('PAYMENT STATUS', 45, finalY + 7, { align: 'center' });
  doc.setFontSize(11);
  const isPaid = order.paymentStatus === 'paid';
  doc.setTextColor(isPaid ? 22 : 180, isPaid ? 163 : 110, isPaid ? 74 : 0);
  doc.text(order.paymentStatus?.toUpperCase() || 'PENDING', 38, finalY + 16, { align: 'center' });

  // QR Code - Always point to order-confirmation page
  const confirmationUrl = `${window.location.origin}/order-confirmation/${order._id}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(confirmationUrl)}&format=jpeg`;
  const qrDataUrl = await getQRDataUrl(qrUrl);
  if (qrDataUrl) {
    doc.addImage(qrDataUrl, 'JPEG', 68, finalY + 3, 16, 16);
  }

  // Totals Area
  doc.setTextColor(60, 60, 60);
  let rowY = finalY + 5;
  const addCalcRow = (label, value, isBold = false, color = [80, 80, 80]) => {
    doc.setFontSize(9.5);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.setFont(undefined, isBold ? 'bold' : 'normal');
    doc.text(label, 140, rowY);
    doc.text(value, 196, rowY, { align: 'right' });
    rowY += 6;
  };

  addCalcRow('Subtotal', `TK ${fmt(order.subtotal)}`);
  if (order.discountAmount > 0) addCalcRow('Coupon Discount', `-TK ${fmt(order.discountAmount)}`, false, [22, 163, 74]);
  if (order.campaignDiscountAmount > 0) addCalcRow('Campaign Offer', `-TK ${fmt(order.campaignDiscountAmount)}`, false, [22, 163, 74]);
  addCalcRow('Delivery Charge', order.deliveryCharge === 0 ? 'FREE' : `TK ${fmt(order.deliveryCharge)}`);

  rowY += 2;
  doc.setDrawColor(60, 60, 60);
  doc.setLineWidth(0.4);
  doc.line(140, rowY, 196, rowY);
  rowY += 7;

  doc.setFontSize(12);
  doc.setTextColor(20, 20, 20);
  doc.setFont(undefined, 'bold');
  doc.text('TOTAL AMOUNT', 140, rowY);
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.text(`TK ${fmt(order.totalAmount)}`, 196, rowY, { align: 'right' });

  // FOOTER
  doc.setFontSize(8.5);
  doc.setTextColor(210, 210, 210);
  doc.setFont(undefined, 'bold');
  doc.text(`THANK YOU FOR SHOPPING WITH ${brandName.toUpperCase()}`, 105, 285, { align: 'center' });

  doc.save(`Invoice_${orderNum}.pdf`);
};
