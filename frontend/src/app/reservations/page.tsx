import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppHeader } from '@/components/app-header';
import { StatusBadge } from '@/components/status-badge';
import { apiFetch } from '@/lib/api-fetch';
import {
  formatDateSP,
  formatSlotType,
  formatTimeRangeSP,
  RESERVATION_STATUSES,
  ReservationsListResponse,
  ReservationStatus,
  STATUS_LABELS,
} from '@/lib/reservations';
import { getSession } from '@/lib/session';

interface ReservationsPageProps {
  searchParams: Promise<{
    status?: string;
    date?: string;
    page?: string;
  }>;
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const PAGE_SIZE = 10;

function buildListHref(params: {
  status?: string;
  date?: string;
  page?: number;
}): string {
  const query = new URLSearchParams();
  if (params.status) query.set('status', params.status);
  if (params.date) query.set('date', params.date);
  if (params.page && params.page > 1) query.set('page', String(params.page));

  const qs = query.toString();
  return qs ? `/reservations?${qs}` : '/reservations';
}

export default async function ReservationsPage({
  searchParams,
}: ReservationsPageProps) {
  const session = await getSession();
  if (!session) {
    redirect('/logout?reason=expired');
  }

  const rawParams = await searchParams;

  const statusFilter = RESERVATION_STATUSES.includes(
    rawParams.status as ReservationStatus,
  )
    ? (rawParams.status as ReservationStatus)
    : undefined;

  const dateFilter =
    rawParams.date && DATE_REGEX.test(rawParams.date)
      ? rawParams.date
      : undefined;

  const parsedPage = Number.parseInt(rawParams.page ?? '1', 10);
  const page = Number.isFinite(parsedPage) && parsedPage >= 1 ? parsedPage : 1;

  const apiParams = new URLSearchParams({
    page: String(page),
    pageSize: String(PAGE_SIZE),
  });
  if (statusFilter) apiParams.set('status', statusFilter);
  if (dateFilter) apiParams.set('date', dateFilter);

  const response = await apiFetch<ReservationsListResponse>(
    `/reservations?${apiParams.toString()}`,
  );

  if (response.ok && page > response.data.meta.totalPages) {
    redirect(
      buildListHref({
        status: statusFilter,
        date: dateFilter,
        page: response.data.meta.totalPages,
      }),
    );
  }

  const reservations = response.ok ? response.data.reservations : [];
  const meta = response.ok
    ? response.data.meta
    : { page, pageSize: PAGE_SIZE, total: 0, totalPages: 1 };

  const hasFilters = Boolean(statusFilter || dateFilter);

  return (
    <div className="min-h-screen bg-obsidian">
      <AppHeader role={session.role} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-alabaster">Reservas</h1>
            <p className="mt-1 text-sm text-mist">
              Horários exibidos no fuso de São Paulo (GMT-3). Total encontrado:{' '}
              <span className="font-medium text-alabaster">{meta.total}</span>.
            </p>
          </div>
        </div>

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

        {!response.ok && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            {response.message}
          </div>
        )}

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

        <nav
          aria-label="Paginação de reservas"
          className="mt-5 flex items-center justify-between text-xs text-mist"
        >
          <span>
            Página <strong className="text-alabaster">{meta.page}</strong> de{' '}
            <strong className="text-alabaster">{meta.totalPages}</strong>
          </span>

          <div className="flex items-center gap-2">
            {meta.page > 1 ? (
              <Link
                href={buildListHref({
                  status: statusFilter,
                  date: dateFilter,
                  page: meta.page - 1,
                })}
                className="rounded-lg border border-titanium bg-hangar px-3 py-1.5 text-alabaster transition-colors hover:border-gold hover:text-gold"
              >
                Anterior
              </Link>
            ) : (
              <span className="cursor-not-allowed rounded-lg border border-titanium/50 px-3 py-1.5 text-mist/40">
                Anterior
              </span>
            )}

            {meta.page < meta.totalPages ? (
              <Link
                href={buildListHref({
                  status: statusFilter,
                  date: dateFilter,
                  page: meta.page + 1,
                })}
                className="rounded-lg border border-titanium bg-hangar px-3 py-1.5 text-alabaster transition-colors hover:border-gold hover:text-gold"
              >
                Próxima
              </Link>
            ) : (
              <span className="cursor-not-allowed rounded-lg border border-titanium/50 px-3 py-1.5 text-mist/40">
                Próxima
              </span>
            )}
          </div>
        </nav>
      </main>
    </div>
  );
}
