'use server';

import { revalidatePath } from 'next/cache';
import { apiFetch } from '@/lib/api-fetch';
import { getSession } from '@/lib/session';

export interface ReservationActionResult {
  ok: boolean;
  message: string;
}

async function ensureCanManage(): Promise<ReservationActionResult | null> {
  const session = await getSession();

  if (!session) {
    return {
      ok: false,
      message: 'Sessão expirada. Faça login novamente.',
    };
  }

  if (session.role !== 'ADMIN' && session.role !== 'AGENT') {
    return {
      ok: false,
      message: 'Seu perfil possui apenas permissão de leitura.',
    };
  }

  return null;
}

function revalidateReservationPaths(reservationId: string) {
  revalidatePath('/reservations');
  revalidatePath(`/reservations/${reservationId}`);
}

export async function confirmReservationAction(
  reservationId: string,
): Promise<ReservationActionResult> {
  const denied = await ensureCanManage();
  if (denied) return denied;

  const response = await apiFetch(
    `/reservations/${encodeURIComponent(reservationId)}/confirm`,
    { method: 'PATCH' },
  );

  if (!response.ok) {
    if (response.status === 409) {
      revalidateReservationPaths(reservationId);
      const isSlotConflict = /slot|occupied|available/i.test(response.message);
      return {
        ok: false,
        message: isSlotConflict
          ? 'Conflito de horário: este slot já possui outra reserva confirmada ou ocupada.'
          : 'Não foi possível confirmar: o status desta reserva já foi alterado.',
      };
    }

    if (response.status === 403) {
      return {
        ok: false,
        message: 'Você não tem permissão para confirmar reservas.',
      };
    }

    if (response.status === 404) {
      return {
        ok: false,
        message: 'Reserva não encontrada.',
      };
    }

    return { ok: false, message: response.message };
  }

  revalidateReservationPaths(reservationId);
  return {
    ok: true,
    message: 'Reserva confirmada com sucesso.',
  };
}

export async function checkInReservationAction(
  reservationId: string,
): Promise<ReservationActionResult> {
  const denied = await ensureCanManage();
  if (denied) return denied;

  const response = await apiFetch(
    `/reservations/${encodeURIComponent(reservationId)}/checkin`,
    { method: 'PATCH' },
  );

  if (!response.ok) {
    if (response.status === 409) {
      revalidateReservationPaths(reservationId);
      return {
        ok: false,
        message:
          'Check-in indisponível: apenas reservas confirmadas podem realizar check-in.',
      };
    }

    if (response.status === 403) {
      return {
        ok: false,
        message: 'Você não tem permissão para registrar check-in.',
      };
    }

    if (response.status === 404) {
      return {
        ok: false,
        message: 'Reserva não encontrada.',
      };
    }

    return { ok: false, message: response.message };
  }

  revalidateReservationPaths(reservationId);
  return {
    ok: true,
    message: 'Check-in registrado com sucesso.',
  };
}

export async function cancelReservationAction(
  reservationId: string,
): Promise<ReservationActionResult> {
  const denied = await ensureCanManage();
  if (denied) return denied;

  const response = await apiFetch(
    `/reservations/${encodeURIComponent(reservationId)}`,
    { method: 'DELETE' },
  );

  if (!response.ok) {
    if (response.status === 422) {
      return {
        ok: false,
        message:
          'Cancelamento não permitido: é necessário pelo menos 4 horas de antecedência em relação ao horário agendado.',
      };
    }

    if (response.status === 409) {
      revalidateReservationPaths(reservationId);
      return {
        ok: false,
        message:
          'Esta reserva não pode ser cancelada no status atual.',
      };
    }

    if (response.status === 403) {
      return {
        ok: false,
        message: 'Você não tem permissão para cancelar reservas.',
      };
    }

    if (response.status === 404) {
      return {
        ok: false,
        message: 'Reserva não encontrada.',
      };
    }

    return { ok: false, message: response.message };
  }

  revalidateReservationPaths(reservationId);
  return {
    ok: true,
    message: 'Reserva cancelada com sucesso.',
  };
}
