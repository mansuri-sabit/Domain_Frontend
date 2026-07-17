const LABELS = {
  available: { text: 'Available', className: 'badge badge-available' },
  taken: { text: 'Taken', className: 'badge badge-taken' },
  unknown: { text: 'Unknown', className: 'badge badge-unknown' },
}

export default function StatusBadge({ status }) {
  const info = LABELS[status] || LABELS.unknown
  return <span className={info.className}>{info.text}</span>
}
