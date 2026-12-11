import { ReservationStatus, STATUS_LABELS } from '@/lib/reservations';

const STATUS_STYLES: Record<ReservationStatus, string> = {
  PENDING: 'border-amber-500/40 bg-amber-950/50 text-amber-200',
  CONFIRMED: 'border-sky-500/40 bg-sky-950/50 text-sky-200',
  CHECKED_IN: 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200',
  COMPLETED: 'border-slate-500/40 bg-slate-800/70 text-slate-200',
  CANCELLED: 'border-red-500/40 bg-red-950/50 text-red-200',
};

interface StatusBadgeProps {
  status: ReservationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES[status]}`}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
