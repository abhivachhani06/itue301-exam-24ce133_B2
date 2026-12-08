const STATUS_COLOR_MAP = {
  booked: 'blue',
  'in-transit': 'orange',
  'out-for-delivery': 'purple',
  delivered: 'green',
  cancelled: 'grey'
};

export function StatusBadge({ status }) {
  const color = STATUS_COLOR_MAP[status] || 'grey';

  return <span className={`status-badge status-${color}`}>{status}</span>;
}

export default StatusBadge;
