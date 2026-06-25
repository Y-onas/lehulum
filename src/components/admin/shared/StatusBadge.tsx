import { statusColors } from '@/data/demoData';

interface StatusBadgeProps {
  status: string;
  label?: string;
}

export default function StatusBadge({ status, label }: StatusBadgeProps) {
  const sc = statusColors[status] || { bg: 'bg-gray-50', text: 'text-gray-500' };
  return (
    <span className={`inline-flex px-2 py-0.5 rounded text-[9px] font-semibold uppercase ${sc.bg} ${sc.text}`}>
      {label || status}
    </span>
  );
}
