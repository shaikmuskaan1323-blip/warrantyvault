import { warrantyStatus } from '../services/warranty'

export function StatusBadge({ expiryDate }) {
  const status = warrantyStatus(expiryDate)
  return <span className={`status-badge status-${status.tone}`}>{status.label}</span>
}
