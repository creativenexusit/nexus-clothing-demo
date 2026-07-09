/**
 * Format a number as BDT currency
 * @param {number} n
 * @returns {string}
 */
export const formatCurrency = (n) =>
  new Intl.NumberFormat('en-BD', {
    style: 'currency',
    currency: 'BDT',
    maximumFractionDigits: 0,
  }).format(n || 0)
