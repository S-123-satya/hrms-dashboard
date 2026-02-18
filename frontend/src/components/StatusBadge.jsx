export default function StatusBadge({ status }) {
  const className = status === 'Present' ? 'badge badge-present' : 'badge badge-absent';
  const icon = status === 'Present' ? '✓' : '✗';

  return (
    <span className={className}>
      {icon} {status}
    </span>
  );
}
