'use client';

import Link from 'next/link';
import { FormEvent, useActionState, useState } from 'react';
import {
  formatDateSP,
  formatSlotType,
  formatTimeRangeSP,
  PassengerOption,
  SlotOption,
} from '@/lib/reservations';
import {
  createReservationAction,
  CreateReservationActionState,
} from './actions';
import { createReservationSchema } from './schema';

interface NewReservationFormProps {
  slots: SlotOption[];
  passengers: PassengerOption[];
}

const initialState: CreateReservationActionState = {};

export function NewReservationForm({
  slots,
  passengers,
}: NewReservationFormProps) {
  const [state, formAction, isPending] = useActionState(
    createReservationAction,
    initialState,
  );
  const [passengerId, setPassengerId] = useState('');
  const [slotId, setSlotId] = useState('');
  const [clientErrors, setClientErrors] = useState<{
    passengerId?: string;
    slotId?: string;
  }>({});

  const passengerError = clientErrors.passengerId ?? state.fieldErrors?.passengerId;
  const slotError = clientErrors.slotId ?? state.fieldErrors?.slotId;
  const hasAvailableData = slots.length > 0 && passengers.length > 0;

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const parsed = createReservationSchema.safeParse({
      passengerId,
      slotId,
    });

    if (!parsed.success) {
      event.preventDefault();
      const errors: { passengerId?: string; slotId?: string } = {};

      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if ((field === 'passengerId' || field === 'slotId') && !errors[field]) {
          errors[field] = issue.message;
        }
      }

      setClientErrors(errors);
      return;
    }

    setClientErrors({});
  }

  return (
    <form
      action={formAction}
      onSubmit={handleSubmit}
      noValidate
      className="space-y-6 rounded-xl border border-titanium bg-hangar p-6"
    >
      {state.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200"
        >
          {state.error}
        </div>
      )}

      {slots.length === 0 && (
        <div
          role="status"
          className="rounded-lg border border-amber-500/40 bg-amber-950/30 px-4 py-3 text-sm text-amber-200"
        >
          Não há slots disponíveis no momento para novas reservas.
        </div>
      )}

      <div>
        <label
          htmlFor="passengerId"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-mist"
        >
          Passageiro
        </label>
        <select
          id="passengerId"
          name="passengerId"
          value={passengerId}
          disabled={isPending || passengers.length === 0}
          onChange={(event) => {
            setPassengerId(event.target.value);
            if (clientErrors.passengerId) {
              setClientErrors((prev) => ({ ...prev, passengerId: undefined }));
            }
          }}
          className="w-full rounded-lg border border-titanium bg-obsidian px-3.5 py-2.5 text-sm text-alabaster focus:border-gold focus:outline-none disabled:opacity-60"
        >
          <option value="">Selecione um passageiro...</option>
          {passengers.map((passenger) => (
            <option key={passenger.id} value={passenger.id}>
              {passenger.name}
              {passenger.vipTier ? ` [${passenger.vipTier}]` : ''} —{' '}
              {passenger.email}
            </option>
          ))}
        </select>
        {passengerError && (
          <p className="mt-1.5 text-xs text-red-400">{passengerError}</p>
        )}
      </div>

      <div>
        <label
          htmlFor="slotId"
          className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-mist"
        >
          Recurso / Janela disponível (São Paulo, GMT-3)
        </label>
        <select
          id="slotId"
          name="slotId"
          value={slotId}
          disabled={isPending || slots.length === 0}
          onChange={(event) => {
            setSlotId(event.target.value);
            if (clientErrors.slotId) {
              setClientErrors((prev) => ({ ...prev, slotId: undefined }));
            }
          }}
          className="w-full rounded-lg border border-titanium bg-obsidian px-3.5 py-2.5 text-sm text-alabaster focus:border-gold focus:outline-none disabled:opacity-60"
        >
          <option value="">Selecione um slot disponível...</option>
          {slots.map((slot) => (
            <option key={slot.id} value={slot.id}>
              {slot.name} ({formatSlotType(slot.type)}) —{' '}
              {formatDateSP(slot.startsAt)}{' '}
              {formatTimeRangeSP(slot.startsAt, slot.endsAt)}
            </option>
          ))}
        </select>
        {slotError && (
          <p className="mt-1.5 text-xs text-red-400">{slotError}</p>
        )}
        <p className="mt-1.5 text-xs text-mist">
          A reserva será criada com status{' '}
          <span className="font-mono text-alabaster">PENDING</span> e poderá ser
          confirmada na tela de detalhes.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-titanium pt-5">
        <Link
          href="/reservations"
          className="rounded-lg border border-titanium px-4 py-2 text-sm font-medium text-mist transition-colors hover:border-mist hover:text-alabaster"
        >
          Cancelar
        </Link>
        <button
          type="submit"
          disabled={isPending || !hasAvailableData}
          className="rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-obsidian transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isPending ? 'Criando reserva...' : 'Criar reserva'}
        </button>
      </div>
    </form>
  );
}
