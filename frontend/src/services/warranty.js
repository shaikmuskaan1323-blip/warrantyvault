export function warrantyStatus(expiryDate) {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const expiry = new Date(expiryDate)
  expiry.setUTCHours(0, 0, 0, 0)
  const days = Math.ceil((expiry - today) / 86400000)
  if (days < 0) return { label: 'Expired', tone: 'expired', days }
  if (days <= 30) return { label: 'Expiring soon', tone: 'soon', days }
  return { label: 'Active', tone: 'active', days }
}

export function daysUntil(expiryDate) {
  return warrantyStatus(expiryDate).days
}
