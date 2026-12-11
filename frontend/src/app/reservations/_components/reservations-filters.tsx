import Link from 'next/link';
import {
  RESERVATION_STATUSES,
  ReservationStatus,
  STATUS_LABELS,
} from '@/lib/reservations';

interface ReservationsFiltersProps {
  statusFilter?: ReservationStatus;
  dateFilter?: string;
}

export function ReservationsFilters({
  statusFilter,
  dateFilter,
}: ReservationsFiltersProps) {
  const hasFilters = Boolean(statusFilter || dateFilter);

  return (
    <form
      method="get"
      action="/reservations"
      className="mb-6 flex flex-wrap items-end gap-4 rounded-xl border border-titanium bg-hangar p-4"
    >
      <div className="min-w-[180px] flex-1 sm:flex-none">
        <label
          htmlFor="status"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-mist"
        >
          Status
        </label>
        <select
          id="status"
          name="status"
          defaultValue={statusFilter ?? ''}
          className="min-h-11 w-full rounded-lg border border-titanium bg-obsidian px-3 py-2 text-sm text-alabaster focus-visible:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
        >
          <option value="">Todos os status</option>
          {RESERVATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      <div className="min-w-[170px] flex-1 sm:flex-none">
        <label
          htmlFor="date"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-mist"
        >
          Data do slot
        </label>
        <input
          id="date"
          name="date"
          type="date"
          defaultValue={dateFilter ?? ''}
          className="min-h-11 w-full rounded-lg border border-titanium bg-obsidian px-3 py-2 text-sm text-alabaster focus-visible:border-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
        />
      </div>

      <div className="flex w-full items-center gap-2 sm:w-auto">
        <button
          type="submit"
          className="min-h-11 flex-1 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian transition-colors hover:bg-sand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 sm:flex-none"
        >
          Filtrar
        </button>
        {hasFilters && (
          <Link
            href="/reservations"
            className="inline-flex min-h-11 items-center rounded-lg border border-titanium px-3.5 py-2 text-sm text-mist transition-colors hover:border-mist hover:text-alabaster focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60"
          >
            Limpar
          </Link>
        )}
      </div>
    </form>
  );
}
