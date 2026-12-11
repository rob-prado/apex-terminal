import { redirect } from 'next/navigation';
import { AppHeader } from '@/components/app-header';
import { apiFetch } from '@/lib/api-fetch';
import {
  RESERVATION_STATUSES,
  ReservationsListResponse,
  ReservationStatus,
} from '@/lib/reservations';
import { getSession } from '@/lib/session';
import { ReservationsFilters } from './_components/reservations-filters';
import { ReservationsPagination } from './_components/reservations-pagination';
import { ReservationsTable } from './_components/reservations-table';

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
        <div className="mb-6">
          <h1 className="text-2xl font-semibold text-alabaster">Reservas</h1>
          <p className="mt-1 text-sm text-mist">
            Horários exibidos no fuso de São Paulo (GMT-3). Total encontrado:{' '}
            <span className="font-medium text-alabaster">{meta.total}</span>.
          </p>
        </div>

        <ReservationsFilters
          statusFilter={statusFilter}
          dateFilter={dateFilter}
        />

        {!response.ok && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            {response.message}
          </div>
        )}

        <ReservationsTable
          reservations={reservations}
          hasFilters={hasFilters}
        />

        <ReservationsPagination
          meta={meta}
          previousHref={buildListHref({
            status: statusFilter,
            date: dateFilter,
            page: meta.page - 1,
          })}
          nextHref={buildListHref({
            status: statusFilter,
            date: dateFilter,
            page: meta.page + 1,
          })}
        />
      </main>
    </div>
  );
}
