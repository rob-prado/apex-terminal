import { z } from 'zod';

export const createReservationSchema = z.object({
  passengerId: z.string().trim().min(1, 'Selecione um passageiro.'),
  slotId: z.string().trim().min(1, 'Selecione um slot disponível.'),
});

export type CreateReservationInput = z.infer<typeof createReservationSchema>;
