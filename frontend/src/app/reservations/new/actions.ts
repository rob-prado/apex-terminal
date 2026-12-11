'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/api-fetch';
import { canManageReservations } from '@/lib/reservations';
import { getSession } from '@/lib/session';
import { createReservationSchema } from './schema';

export interface CreateReservationActionState {
  error?: string;
  fieldErrors?: {
    passengerId?: string;
    slotId?: string;
  };
}

interface CreateReservationApiResponse {
  reservation: {
    id: string;
  };
}

export async function createReservationAction(
  _prevState: CreateReservationActionState,
  formData: FormData,
): Promise<CreateReservationActionState> {
  const session = await getSession();
  if (!session) {
    redirect('/logout?reason=expired');
  }

  if (!canManageReservations(session.role)) {
    return {
      error: 'Seu perfil possui apenas permissão de leitura.',
    };
  }

  const parsed = createReservationSchema.safeParse({
    passengerId: String(formData.get('passengerId') ?? ''),
    slotId: String(formData.get('slotId') ?? ''),
  });

  if (!parsed.success) {
    const fieldErrors: NonNullable<CreateReservationActionState['fieldErrors']> =
      {};

    for (const issue of parsed.error.issues) {
      const field = issue.path[0];
      if (
        (field === 'passengerId' || field === 'slotId') &&
        !fieldErrors[field]
      ) {
        fieldErrors[field] = issue.message;
      }
    }

    return { fieldErrors };
  }

  const response = await apiFetch<CreateReservationApiResponse>(
    '/reservations',
    {
      method: 'POST',
      body: JSON.stringify(parsed.data),
    },
  );

  if (!response.ok) {
    const fieldErrors: NonNullable<CreateReservationActionState['fieldErrors']> =
      {};

    for (const err of response.errors) {
      if (err.field === 'passengerId' || err.field === 'slotId') {
        fieldErrors[err.field] = err.message;
      }
    }

    if (response.status === 409) {
      return {
        error:
          'Conflito de horário: este slot já possui uma reserva confirmada ou em uso.',
        fieldErrors:
          Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
      };
    }

    if (response.status === 404) {
      return {
        error: 'Passageiro ou slot selecionado não foi encontrado.',
      };
    }

    if (response.status === 403) {
      return {
        error: 'Você não tem permissão para criar reservas.',
      };
    }

    return {
      error: response.message,
      fieldErrors: Object.keys(fieldErrors).length > 0 ? fieldErrors : undefined,
    };
  }

  revalidatePath('/reservations');
  redirect('/reservations');
}
