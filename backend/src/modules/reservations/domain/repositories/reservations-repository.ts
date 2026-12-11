import { Reservation } from '../entities/reservation.js';

export abstract class ReservationsRepository {
  abstract create(reservation: Reservation): Promise<void>;
  abstract findById(id: string): Promise<Reservation | null>;
  abstract save(reservation: Reservation): Promise<void>;
  abstract hasConfirmedReservationInSlot(slotId: string): Promise<boolean>;
}
