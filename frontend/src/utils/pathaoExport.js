export const exportToPathaoCSV = (orders, settings) => {
  if (!orders || orders.length === 0) return

  const storeName = settings?.company?.name || 'Store Name'

  // Pathao Bulk Upload Standard Headers
  const headers = [
    'Store Name',
    'Merchant Order ID',
    'Recipient Name',
    'Recipient Phone',
    'Recipient City',
    'Recipient Zone',
    'Recipient Area',
    'Delivery Address',
    'Amount to Collect',
    'Item Quantity',
    'Item Weight',
    'Item Description'
  ]

  const escapeCSV = (str) => {
    if (!str) return ''
    const stringified = String(str)
    if (stringified.includes(',') || stringified.includes('"') || stringified.includes('\n')) {
      return `"${stringified.replace(/"/g, '""')}"`
    }
    return stringified
  }

  const rows = orders.map(order => {
    const address = order.shippingAddress || {}
    const fullAddress = [address.addressLine1, address.addressLine2, address.district].filter(Boolean).join(', ')
    
    // Concatenate items into one description string
    const itemDescription = (order.items || []).map(item => {
      const parts = [item.productName]
      if (item.size || item.color) {
        parts.push(`(${[item.size, item.color].filter(Boolean).join('/')})`)
      }
      parts.push(`x ${item.quantity}`)
      return parts.join(' ')
    }).join(', ')

    const totalQuantity = (order.items || []).reduce((sum, item) => sum + item.quantity, 0)
    
    // Estimated weight: 0.5kg per item minimum
    const totalWeight = Math.max(0.5, totalQuantity * 0.5)

    return [
      escapeCSV(storeName),
      escapeCSV(order.orderNumber),
      escapeCSV(address.fullName || order.user?.name || 'Customer'),
      escapeCSV(address.phone || order.user?.phone || ''),
      escapeCSV(address.district || 'Dhaka'), // Recipient City
      escapeCSV(address.city || ''), // Recipient Zone
      escapeCSV(address.city || ''), // Recipient Area
      escapeCSV(fullAddress),
      escapeCSV(order.totalAmount),
      escapeCSV(totalQuantity),
      escapeCSV(totalWeight),
      escapeCSV(itemDescription)
    ].join(',')
  })

  const csvContent = [headers.join(','), ...rows].join('\n')
  
  // Create Blob and Download
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' }) // \uFEFF is BOM for Excel UTF-8
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  
  const dateStr = new Date().toISOString().split('T')[0]
  link.setAttribute('href', url)
  link.setAttribute('download', `Pathao_Bulk_Export_${dateStr}.csv`)
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}
