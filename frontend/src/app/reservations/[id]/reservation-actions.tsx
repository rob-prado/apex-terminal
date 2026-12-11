'use client';

import { useState, useTransition } from 'react';
import { ReservationStatus } from '@/lib/reservations';
import {
  cancelReservationAction,
  checkInReservationAction,
  confirmReservationAction,
  ReservationActionResult,
} from './actions';

interface ReservationActionsProps {
  reservationId: string;
  status: ReservationStatus;
  canManage: boolean;
}

export function ReservationActions({
  reservationId,
  status,
  canManage,
}: ReservationActionsProps) {
  const [isPending, startTransition] = useTransition();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [feedback, setFeedback] = useState<ReservationActionResult | null>(
    null,
  );

  if (!canManage) {
    return (
      <div className="rounded-xl border border-titanium bg-hangar p-5">
        <h2 className="text-sm font-semibold uppercase tracking-wider text-alabaster">
          Ações operacionais
        </h2>
        <p className="mt-2 text-sm text-mist">
          Seu perfil (<span className="font-mono text-alabaster">VIEWER</span>)
          possui acesso somente leitura. Alterações de status exigem perfil{' '}
          <span className="font-mono text-alabaster">AGENT</span> ou{' '}
          <span className="font-mono text-alabaster">ADMIN</span>.
        </p>
      </div>
    );
  }

  const canConfirm = status === 'PENDING';
  const canCheckIn = status === 'CONFIRMED';
  const canCancel = status === 'PENDING' || status === 'CONFIRMED';
  const hasAnyAction = canConfirm || canCheckIn || canCancel;

  function runAction(action: () => Promise<ReservationActionResult>) {
    setFeedback(null);
    startTransition(async () => {
      const result = await action();
      setFeedback(result);
      if (result.ok) {
        setConfirmingCancel(false);
      }
    });
  }

  return (
    <div className="rounded-xl border border-titanium bg-hangar p-5">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-alabaster">
        Ações operacionais
      </h2>

      {feedback && (
        <div
          role={feedback.ok ? 'status' : 'alert'}
          className={
            feedback.ok
              ? 'mt-4 rounded-lg border border-emerald-500/40 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200'
              : 'mt-4 rounded-lg border border-red-500/40 bg-red-950/40 px-4 py-3 text-sm text-red-200'
          }
        >
          {feedback.message}
        </div>
      )}

      {!hasAnyAction ? (
        <p className="mt-3 text-sm text-mist">
          Não há ações operacionais disponíveis para reservas neste status.
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            {canConfirm && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setConfirmingCancel(false);
                  runAction(() => confirmReservationAction(reservationId));
                }}
                className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? 'Processando...' : 'Confirmar reserva'}
              </button>
            )}

            {canCheckIn && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setConfirmingCancel(false);
                  runAction(() => checkInReservationAction(reservationId));
                }}
                className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian transition-colors hover:bg-sand disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isPending ? 'Processando...' : 'Registrar check-in'}
              </button>
            )}

            {canCancel && !confirmingCancel && (
              <button
                type="button"
                disabled={isPending}
                onClick={() => {
                  setFeedback(null);
                  setConfirmingCancel(true);
                }}
                className="rounded-lg border border-red-500/50 bg-red-950/30 px-4 py-2 text-sm font-medium text-red-200 transition-colors hover:bg-red-950/60 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Cancelar reserva
              </button>
            )}
          </div>

          {canCancel && confirmingCancel && (
            <div
              role="region"
              aria-label="Confirmação de cancelamento"
              className="rounded-lg border border-red-500/40 bg-obsidian/80 p-4"
            >
              <p className="text-sm font-medium text-alabaster">
                Tem certeza que deseja cancelar esta reserva?
              </p>
              <p className="mt-1 text-xs text-mist">
                Esta ação é irreversível e só é permitida com pelo menos 4 horas
                de antecedência do horário agendado.
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() =>
                    runAction(() => cancelReservationAction(reservationId))
                  }
                  className="rounded-lg bg-red-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isPending ? 'Cancelando...' : 'Sim, confirmar cancelamento'}
                </button>
                <button
                  type="button"
                  disabled={isPending}
                  onClick={() => setConfirmingCancel(false)}
                  className="rounded-lg border border-titanium px-3.5 py-2 text-xs font-medium text-mist transition-colors hover:border-mist hover:text-alabaster disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Voltar
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
