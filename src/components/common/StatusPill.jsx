const STATUS_MAP = {
  // Orders
  processing: { label: 'Processing', tone: 'info' },
  rx_review: { label: 'Rx Review', tone: 'rx' },
  dispatched: { label: 'Dispatched', tone: 'info' },
  delivered: { label: 'Delivered', tone: 'success' },
  on_hold: { label: 'On Hold', tone: 'warning' },
  cancelled: { label: 'Cancelled', tone: 'danger' },
  // Prescriptions
  verified: { label: 'Verified', tone: 'success' },
  pending: { label: 'Pending Review', tone: 'warning' },
  under_review: { label: 'Under Review', tone: 'info' },
  action_required: { label: 'Action Required', tone: 'danger' },
  rejected: { label: 'Rejected', tone: 'danger' },
  not_required: { label: 'OTC — No Rx', tone: 'neutral' },
  // General
  active: { label: 'Active', tone: 'success' },
  flagged: { label: 'Allergy Alert', tone: 'warning' },
  paid: { label: 'Paid', tone: 'success' },
  authorized: { label: 'Auth Hold', tone: 'warning' },
};

export function StatusPill({ status, customLabel }) {
  const cfg = STATUS_MAP[status] || { label: status || 'Unknown', tone: 'neutral' };
  return <span className={`badge badge-${cfg.tone}`}>{customLabel || cfg.label}</span>;
}
