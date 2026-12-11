import { Prisma, Reservation as PrismaReservation } from '@prisma/client';
import {
  Reservation,
  ReservationStatus,
} from '../../../../domain/entities/reservation.js';

export class PrismaReservationMapper {
  static toDomain(raw: PrismaReservation): Reservation {
    return Reservation.restore(
      {
        passengerId: raw.passengerId,
        slotId: raw.slotId,
        scheduledAt: raw.scheduledAt,
        status: raw.status as ReservationStatus,
        createdAt: raw.createdAt,
      },
      raw.id,
    );
  }

  static toPrisma(
    reservation: Reservation,
  ): Prisma.ReservationUncheckedCreateInput {
    return {
      id: reservation.id,
      passengerId: reservation.passengerId,
      slotId: reservation.slotId,
      scheduledAt: reservation.scheduledAt,
      status: reservation.status,
      createdAt: reservation.createdAt,
    };
  }
}
