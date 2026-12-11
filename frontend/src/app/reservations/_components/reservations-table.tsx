import Link from 'next/link';
import { StatusBadge } from '@/components/status-badge';
import {
  formatDateSP,
  formatSlotType,
  formatTimeRangeSP,
  ReservationItem,
} from '@/lib/reservations';

interface ReservationsTableProps {
  reservations: ReservationItem[];
  hasFilters: boolean;
}

export function ReservationsTable({
  reservations,
  hasFilters,
}: ReservationsTableProps) {
  return (
    <div className="overflow-hidden rounded-xl border border-titanium bg-hangar">
      {reservations.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <p className="text-sm font-medium text-alabaster">
            Nenhuma reserva encontrada.
          </p>
          <p className="mt-1 text-xs text-mist">
            {hasFilters
              ? 'Ajuste ou limpe os filtros aplicados para visualizar outras reservas.'
              : 'Crie uma nova reserva para iniciar o fluxo operacional.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-titanium bg-obsidian/60 text-xs uppercase tracking-wider text-mist">
                <th className="px-4 py-3 font-medium">Data / Janela</th>
                <th className="px-4 py-3 font-medium">Recurso</th>
                <th className="px-4 py-3 font-medium">Passageiro</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Ação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-titanium">
              {reservations.map((reservation) => (
                <tr
                  key={reservation.id}
                  className="transition-colors hover:bg-obsidian/40"
                >
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <div className="font-medium text-alabaster">
                      {formatDateSP(reservation.scheduledAt)}
                    </div>
                    <div className="text-xs text-mist">
                      {formatTimeRangeSP(
                        reservation.slot.startsAt,
                        reservation.slot.endsAt,
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="font-medium text-alabaster">
                      {reservation.slot.name}
                    </div>
                    <div className="text-xs text-mist">
                      {formatSlotType(reservation.slot.type)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-alabaster">
                        {reservation.passenger.name}
                      </span>
                      {reservation.passenger.vipTier && (
                        <span className="rounded border border-gold/40 bg-gold/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gold">
                          {reservation.passenger.vipTier}
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-mist">
                      {reservation.passenger.email}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5">
                    <StatusBadge status={reservation.status} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <Link
                      href={`/reservations/${reservation.id}`}
                      className="rounded-lg border border-titanium px-3 py-1.5 text-xs font-medium text-alabaster transition-colors hover:border-gold hover:text-gold"
                    >
                      Ver detalhe
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
