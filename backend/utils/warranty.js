function calculateExpiry(startDate, durationMonths) {
  const date = new Date(startDate);
  const day = date.getUTCDate();
  date.setUTCDate(1);
  date.setUTCMonth(date.getUTCMonth() + Number(durationMonths));
  const lastDay = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + 1, 0)).getUTCDate();
  date.setUTCDate(Math.min(day, lastDay));
  return date;
}

function statusFilter(status, now = new Date()) {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const soon = new Date(today);
  soon.setUTCDate(soon.getUTCDate() + 30);
  if (status === 'expired') return { warrantyExpiryDate: { $lt: today } };
  if (status === 'expiring') return { warrantyExpiryDate: { $gte: today, $lte: soon } };
  if (status === 'active') return { warrantyExpiryDate: { $gte: today } };
  return null;
}

module.exports = { calculateExpiry, statusFilter };
