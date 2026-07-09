import { format } from 'date-fns'

const formatCurrency = (n) => `BDT ${n || 0}`

const generateHTML = (orders, size, settings) => {
  // Define styles based on selected size
  let css = ''
  let containerClass = ''

  if (size === '80mm') {
    css = `
      @page { margin: 0; size: 80mm auto; }
      body { width: 80mm; margin: 0; padding: 0; font-family: monospace; font-size: 12px; line-height: 1.4; color: #000; background: #fff; }
      .receipt { width: 72mm; padding: 4mm; box-sizing: border-box; page-break-after: always; }
      .text-center { text-align: center; }
      .text-right { text-align: right; }
      .font-bold { font-weight: bold; }
      .text-lg { font-size: 16px; }
      .text-sm { font-size: 10px; }
      .mb-1 { margin-bottom: 4px; }
      .mb-2 { margin-bottom: 8px; }
      .mb-4 { margin-bottom: 16px; }
      .border-t { border-top: 1px dashed #000; }
      .border-b { border-bottom: 1px dashed #000; }
      .py-1 { padding-top: 4px; padding-bottom: 4px; }
      .py-2 { padding-top: 8px; padding-bottom: 8px; }
      .flex { display: flex; }
      .justify-between { justify-content: space-between; }
      table { width: 100%; border-collapse: collapse; }
      th, td { padding: 4px 0; text-align: left; vertical-align: top; }
      th.text-right, td.text-right { text-align: right; }
      th.text-center, td.text-center { text-align: center; }
    `
  } else if (size === '58mm') {
    css = `
      @page { margin: 0; size: 58mm auto; }
      body { width: 58mm; margin: 0; padding: 0; font-family: monospace; font-size: 10px; line-height: 1.3; color: #000; background: #fff; }
      .receipt { width: 54mm; padding: 2mm; box-sizing: border-box; page-break-after: always; }
      .text-center { text-align: center; }
      .text-right { text-align: right; }
      .font-bold { font-weight: bold; }
      .text-lg { font-size: 14px; }
      .text-sm { font-size: 9px; }
      .mb-1 { margin-bottom: 2px; }
      .mb-2 { margin-bottom: 4px; }
      .mb-4 { margin-bottom: 8px; }
      .border-t { border-top: 1px dashed #000; }
      .border-b { border-bottom: 1px dashed #000; }
      .py-1 { padding-top: 2px; padding-bottom: 2px; }
      .py-2 { padding-top: 4px; padding-bottom: 4px; }
      .flex { display: flex; }
      .justify-between { justify-content: space-between; }
      table { width: 100%; border-collapse: collapse; }
      th, td { padding: 2px 0; text-align: left; vertical-align: top; }
      th.text-right, td.text-right { text-align: right; }
      th.text-center, td.text-center { text-align: center; }
    `
  } else {
    // A4 or A5
    const pageSize = size === 'a4' ? 'A4' : 'A5'
    css = `
      @page { margin: 15mm; size: ${pageSize}; }
      body { margin: 0; padding: 0; font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; font-size: 14px; line-height: 1.5; color: #333; background: #fff; }
      .receipt { width: 100%; box-sizing: border-box; page-break-after: always; margin-bottom: 20mm; }
      .text-center { text-align: center; }
      .text-right { text-align: right; }
      .font-bold { font-weight: bold; }
      .text-lg { font-size: 24px; }
      .text-sm { font-size: 12px; color: #666; }
      .mb-1 { margin-bottom: 5px; }
      .mb-2 { margin-bottom: 10px; }
      .mb-4 { margin-bottom: 20px; }
      .border-t { border-top: 1px solid #ccc; }
      .border-b { border-bottom: 1px solid #ccc; }
      .py-1 { padding-top: 5px; padding-bottom: 5px; }
      .py-2 { padding-top: 10px; padding-bottom: 10px; }
      .flex { display: flex; }
      .justify-between { justify-content: space-between; }
      .grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
      table { width: 100%; border-collapse: collapse; margin-top: 15px; margin-bottom: 15px; }
      th { border-bottom: 2px solid #ccc; padding: 10px 5px; text-align: left; }
      td { border-bottom: 1px solid #eee; padding: 10px 5px; vertical-align: top; }
      th.text-right, td.text-right { text-align: right; }
      th.text-center, td.text-center { text-align: center; }
      .brand-box { background: #f8f9fa; padding: 15px; border-radius: 6px; }
    `
  }

  const getCompanyDetails = () => {
    const sName = settings?.company?.name || 'STORE NAME'
    const sPhone = settings?.company?.phone || ''
    const sEmail = settings?.company?.email || ''
    const sAddress = settings?.company?.address || ''
    
    return `
      <div class="text-center mb-4 ${size.startsWith('a') ? 'brand-box' : ''}">
        <div class="font-bold text-lg mb-1">${sName}</div>
        ${sAddress ? `<div class="text-sm">${sAddress}</div>` : ''}
        ${sPhone ? `<div class="text-sm">Phone: ${sPhone}</div>` : ''}
        ${sEmail ? `<div class="text-sm">Email: ${sEmail}</div>` : ''}
      </div>
    `
  }

  const renderOrder = (order) => {
    const address = order.shippingAddress || {}
    const isA4 = size.startsWith('a')

    const customerDetails = `
      <div>
        <div class="font-bold mb-1">Customer Info:</div>
        <div>${address.fullName || order.user?.name || 'Guest'}</div>
        <div>${address.phone || order.user?.phone || ''}</div>
        <div>${[address.addressLine1, address.addressLine2, address.district].filter(Boolean).join(', ')}</div>
      </div>
    `

    const orderDetails = `
      <div class="${isA4 ? 'text-right' : 'mt-2'}">
        <div class="font-bold mb-1">Order Info:</div>
        <div>Order #: <b>${order.orderNumber}</b></div>
        <div>Date: ${format(new Date(order.createdAt), 'dd MMM yyyy, hh:mm a')}</div>
        <div>Payment: ${order.paymentMethod.toUpperCase()} (${order.paymentStatus})</div>
      </div>
    `

    const itemsRows = (order.items || []).map(item => `
      <tr>
        <td>
          <div class="font-bold">${item.productName}</div>
          ${(item.size || item.color) ? `<div class="text-sm">${[item.size, item.color].filter(Boolean).join(' / ')}</div>` : ''}
        </td>
        <td class="text-center">${item.quantity}</td>
        <td class="text-right">${formatCurrency(item.unitPrice)}</td>
        <td class="text-right">${formatCurrency(item.totalPrice)}</td>
      </tr>
    `).join('')

    return `
      <div class="receipt">
        ${getCompanyDetails()}
        
        <div class="${isA4 ? 'grid-2' : ''} mb-4">
          ${customerDetails}
          ${orderDetails}
        </div>

        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th class="text-center">Qty</th>
              <th class="text-right">Price</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${itemsRows}
          </tbody>
        </table>

        <div class="border-t py-2">
          <div class="flex justify-between mb-1">
            <span>Subtotal</span>
            <span>${formatCurrency(order.subtotal)}</span>
          </div>
          <div class="flex justify-between mb-1">
            <span>Delivery Charge</span>
            <span>${formatCurrency(order.deliveryCharge)}</span>
          </div>
          ${order.discountAmount ? `
            <div class="flex justify-between mb-1">
              <span>Discount</span>
              <span>-${formatCurrency(order.discountAmount)}</span>
            </div>
          ` : ''}
          <div class="flex justify-between border-t border-b py-2 mt-2 font-bold text-lg">
            <span>Total</span>
            <span>${formatCurrency(order.totalAmount)}</span>
          </div>
        </div>
        
        <div class="text-center text-sm mt-4">
          Thank you for shopping with us!
        </div>
      </div>
    `
  }

  const receiptsHTML = orders.map(renderOrder).join('')

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <title>Print Orders</title>
        <style>${css}</style>
      </head>
      <body>
        ${receiptsHTML}
        <script>
          window.onload = () => {
            window.print();
            setTimeout(() => { window.close() }, 500);
          }
        </script>
      </body>
    </html>
  `
}

export const printOrders = (orders, size = '80mm', settings = {}) => {
  if (!orders || orders.length === 0) return

  const html = generateHTML(orders, size, settings)
  
  // Open new window for printing
  const printWindow = window.open('', '_blank', 'width=800,height=600')
  if (!printWindow) {
    alert('Please allow popups to print orders.')
    return
  }

  printWindow.document.open()
  printWindow.document.write(html)
  printWindow.document.close()
}
