import { Reservation } from '../../../domain/entities/reservation.js';
import { ReservationWithRelations } from '../../database/prisma/queries/reservations-query.service.js';

export interface ReservationHttpResponse {
  id: string;
  passengerId: string;
  slotId: string;
  scheduledAt: string;
  status: string;
  createdAt: string;
}

export interface ReservationDetailsHttpResponse
  extends ReservationHttpResponse {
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

  static toDetailsHTTP(
    raw: ReservationWithRelations,
  ): ReservationDetailsHttpResponse {
    return {
      id: raw.id,
      passengerId: raw.passengerId,
      slotId: raw.slotId,
      scheduledAt: raw.scheduledAt.toISOString(),
      status: raw.status,
      createdAt: raw.createdAt.toISOString(),
      passenger: {
        id: raw.passenger.id,
        name: raw.passenger.name,
        email: raw.passenger.email,
        vipTier: raw.passenger.vipTier ?? null,
      },
      slot: {
        id: raw.slot.id,
        name: raw.slot.name,
        type: raw.slot.type,
        startsAt: raw.slot.startsAt.toISOString(),
        endsAt: raw.slot.endsAt.toISOString(),
      },
    };
  }
}
