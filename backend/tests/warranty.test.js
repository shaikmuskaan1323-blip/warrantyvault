const test = require('node:test');
const assert = require('node:assert/strict');
const { calculateExpiry, statusFilter } = require('../utils/warranty');

test('warranty expiry clamps to the last day of the target month', () => {
  assert.equal(calculateExpiry('2024-01-31', 1).toISOString(), '2024-02-29T00:00:00.000Z');
  assert.equal(calculateExpiry('2025-08-31', 6).toISOString(), '2026-02-28T00:00:00.000Z');
});

test('warranty filters include the full 30-day window from UTC midnight', () => {
  const now = new Date('2026-04-10T18:45:00.000Z');
  const filter = statusFilter('expiring', now);
  assert.equal(filter.warrantyExpiryDate.$gte.toISOString(), '2026-04-10T00:00:00.000Z');
  assert.equal(filter.warrantyExpiryDate.$lte.toISOString(), '2026-05-10T00:00:00.000Z');
  assert.equal(statusFilter('expired', now).warrantyExpiryDate.$lt.toISOString(), '2026-04-10T00:00:00.000Z');
  assert.equal(statusFilter('active', now).warrantyExpiryDate.$gte.toISOString(), '2026-04-10T00:00:00.000Z');
});
