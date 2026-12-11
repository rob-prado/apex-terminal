import { Reservation, ReservationStatus } from '../entities/reservation.js';

export abstract class ReservationsRepository {
  abstract create(reservation: Reservation): Promise<void>;
  abstract findById(id: string): Promise<Reservation | null>;
  abstract save(reservation: Reservation): Promise<void>;
  abstract saveWithExpectedStatus(
    reservation: Reservation,
    expectedStatuses: ReservationStatus[],
  ): Promise<boolean>;
  abstract hasConfirmedReservationInSlot(slotId: string): Promise<boolean>;
  abstract isSlotOccupied(slotId: string): Promise<boolean>;
}
