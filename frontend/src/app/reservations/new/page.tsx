import Link from 'next/link';
import { redirect } from 'next/navigation';
import { AppHeader } from '@/components/app-header';
import { apiFetch } from '@/lib/api-fetch';
import {
  canManageReservations,
  PassengerOption,
  SlotOption,
} from '@/lib/reservations';
import { getSession } from '@/lib/session';
import { NewReservationForm } from './new-reservation-form';

interface SlotsResponse {
  slots: SlotOption[];
}

interface PassengersResponse {
  passengers: PassengerOption[];
}

export default async function NewReservationPage() {
  const session = await getSession();
  if (!session) {
    redirect('/logout?reason=expired');
  }

  if (!canManageReservations(session.role)) {
    redirect('/reservations');
  }

  const [slotsResponse, passengersResponse] = await Promise.all([
    apiFetch<SlotsResponse>('/slots'),
    apiFetch<PassengersResponse>('/passengers'),
  ]);

  const loadError = !slotsResponse.ok
    ? slotsResponse.message
    : !passengersResponse.ok
      ? passengersResponse.message
      : null;

  const availableSlots = slotsResponse.ok
    ? slotsResponse.data.slots.filter((slot) => slot.isAvailable)
    : [];

  const passengers = passengersResponse.ok
    ? passengersResponse.data.passengers
    : [];

  return (
    <div className="min-h-screen bg-obsidian">
      <AppHeader role={session.role} showNewButton={false} />

      <main className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
        <div className="mb-6">
          <Link
            href="/reservations"
            className="text-xs font-medium text-mist transition-colors hover:text-gold"
          >
            ← Voltar para reservas
          </Link>
          <h1 className="mt-3 text-2xl font-semibold text-alabaster">
            Nova Reserva
          </h1>
          <p className="mt-1 text-sm text-mist">
            Selecione o passageiro e um recurso disponível no terminal.
          </p>
        </div>

        {loadError ? (
          <div
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
          >
            {loadError}
          </div>
        ) : (
          <NewReservationForm
            slots={availableSlots}
            passengers={passengers}
          />
        )}
      </main>
    </div>
  );
}
