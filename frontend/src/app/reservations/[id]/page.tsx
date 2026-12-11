import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { AppHeader } from '@/components/app-header';
import { StatusBadge } from '@/components/status-badge';
import { apiFetch } from '@/lib/api-fetch';
import {
  formatDateSP,
  formatSlotType,
  formatTimeRangeSP,
  ReservationStatus,
} from '@/lib/reservations';
import { getSession } from '@/lib/session';
import { ReservationActions } from './reservation-actions';

interface ReservationDetailPageProps {
  params: Promise<{ id: string }>;
}

interface ReservationDetailResponse {
  reservation: {
    id: string;
    passengerId: string;
    slotId: string;
    scheduledAt: string;
    status: ReservationStatus;
    createdAt: string;
    passenger: {
      id: string;
      name: string;
      email: string;
      vipTier: string | null;
    };
    slot: {
      id: string;
      name: string;
      type: string;
      startsAt: string;
      endsAt: string;
    };
  };
}

function formatDateTimeSP(isoDate: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: 'America/Sao_Paulo',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(isoDate));
}

export default async function ReservationDetailPage({
  params,
}: ReservationDetailPageProps) {
  const session = await getSession();
  if (!session) {
    redirect('/logout?reason=expired');
  }

  const { id } = await params;
  const response = await apiFetch<ReservationDetailResponse>(
    `/reservations/${encodeURIComponent(id)}`,
  );

  if (!response.ok) {
    if (response.status === 404) {
      notFound();
    }

    return (
      <div className="min-h-screen bg-obsidian">
        <AppHeader role={session.role} />
        <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
          <Link
            href="/reservations"
            className="text-xs font-medium text-mist transition-colors hover:text-gold"
          >
            ← Voltar para reservas
          </Link>
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            {response.message}
          </div>
        </main>
      </div>
    );
  }

  const { reservation } = response.data;
  const canManage = session.role === 'ADMIN' || session.role === 'AGENT';

  return (
    <div className="min-h-screen bg-obsidian">
      <AppHeader role={session.role} />

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Link
            href="/reservations"
            className="text-xs font-medium text-mist transition-colors hover:text-gold"
          >
            ← Voltar para reservas
          </Link>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-semibold text-alabaster">
                Detalhes da Reserva
              </h1>
              <p className="mt-1 font-mono text-xs text-mist">
                ID: {reservation.id}
              </p>
            </div>
            <StatusBadge status={reservation.status} />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <section className="rounded-xl border border-titanium bg-hangar p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gold">
              Recurso e Agendamento
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-mist">Recurso / Slot</dt>
                <dd className="mt-0.5 font-medium text-alabaster">
                  {reservation.slot.name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Tipo de recurso</dt>
                <dd className="mt-0.5 text-alabaster">
                  {formatSlotType(reservation.slot.type)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Data agendada (São Paulo)</dt>
                <dd className="mt-0.5 font-medium text-alabaster">
                  {formatDateSP(reservation.scheduledAt)}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Janela de utilização</dt>
                <dd className="mt-0.5 text-alabaster">
                  {formatTimeRangeSP(
                    reservation.slot.startsAt,
                    reservation.slot.endsAt,
                  )}{' '}
                  <span className="text-xs text-mist">(GMT-3)</span>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Criada em</dt>
                <dd className="mt-0.5 text-alabaster">
                  {formatDateTimeSP(reservation.createdAt)}
                </dd>
              </div>
            </dl>
          </section>

          <section className="rounded-xl border border-titanium bg-hangar p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-gold">
              Passageiro
            </h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs text-mist">Nome completo</dt>
                <dd className="mt-0.5 flex items-center gap-2 font-medium text-alabaster">
                  <span>{reservation.passenger.name}</span>
                  {reservation.passenger.vipTier && (
                    <span className="rounded border border-gold/40 bg-gold/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gold">
                      {reservation.passenger.vipTier}
                    </span>
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mist">E-mail</dt>
                <dd className="mt-0.5 text-alabaster">
                  {reservation.passenger.email}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-mist">Identificador</dt>
                <dd className="mt-0.5 font-mono text-xs text-mist">
                  {reservation.passenger.id}
                </dd>
              </div>
            </dl>
          </section>
        </div>

        <div className="mt-6">
          <ReservationActions
            reservationId={reservation.id}
            status={reservation.status}
            canManage={canManage}
          />
        </div>
      </main>
    </div>
  );
}
