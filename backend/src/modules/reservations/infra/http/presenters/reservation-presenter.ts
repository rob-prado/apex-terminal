import { Reservation } from '../../../domain/entities/reservation.js';

export interface ReservationHttpResponse {
  id: string;
  passengerId: string;
  slotId: string;
  scheduledAt: string;
  status: string;
  createdAt: string;
}

export class ReservationPresenter {
  static toHTTP(reservation: Reservation): ReservationHttpResponse {
    return {
      id: reservation.id,
      passengerId: reservation.passengerId,
      slotId: reservation.slotId,
      scheduledAt: reservation.scheduledAt.toISOString(),
      status: reservation.status,
      createdAt: reservation.createdAt.toISOString(),
    };
  }
}
