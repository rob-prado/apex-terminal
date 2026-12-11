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
          className="w-full rounded-lg border border-titanium bg-obsidian px-3 py-2 text-sm text-alabaster focus:border-gold focus:outline-none"
        >
          <option value="">Todos os status</option>
          {RESERVATION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]} ({status})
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
          className="w-full rounded-lg border border-titanium bg-obsidian px-3 py-2 text-sm text-alabaster focus:border-gold focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2">
        <button
          type="submit"
          className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian transition-colors hover:bg-sand"
        >
          Filtrar
        </button>
        {hasFilters && (
          <Link
            href="/reservations"
            className="rounded-lg border border-titanium px-3.5 py-2 text-sm text-mist transition-colors hover:border-mist hover:text-alabaster"
          >
            Limpar
          </Link>
        )}
      </div>
    </form>
  );
}
