import {
  Reservation,
  ReservationStatus,
} from '../../src/modules/reservations/domain/entities/reservation.js';
import { SlotNotAvailableError } from '../../src/modules/reservations/domain/errors/slot-not-available-error.js';
import { ReservationsRepository } from '../../src/modules/reservations/domain/repositories/reservations-repository.js';

const OCCUPIED_STATUSES: ReservationStatus[] = [
  'CONFIRMED',
  'CHECKED_IN',
  'COMPLETED',
];

export class InMemoryReservationsRepository implements ReservationsRepository {
  public items: Reservation[] = [];

  async create(reservation: Reservation): Promise<void> {
    this.items.push(reservation);
  }

  async findById(id: string): Promise<Reservation | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }

  async save(reservation: Reservation): Promise<void> {
    const index = this.items.findIndex((item) => item.id === reservation.id);

    if (index >= 0) {
      this.items[index] = reservation;
    }
  }

  async saveWithExpectedStatus(
    reservation: Reservation,
    expectedStatuses: ReservationStatus[],
  ): Promise<boolean> {
    const index = this.items.findIndex((item) => item.id === reservation.id);

    if (index < 0) {
      return false;
    }

    const current = this.items[index];
    if (!expectedStatuses.includes(current.status)) {
      return false;
    }

    if (OCCUPIED_STATUSES.includes(reservation.status)) {
      const slotConflict = this.items.some(
        (item) =>
          item.id !== reservation.id &&
          item.slotId === reservation.slotId &&
          OCCUPIED_STATUSES.includes(item.status),
      );

      if (slotConflict) {
        throw new SlotNotAvailableError();
      }
    }

    this.items[index] = reservation;
    return true;
  }

  async hasConfirmedReservationInSlot(slotId: string): Promise<boolean> {
    return this.items.some(
      (item) => item.slotId === slotId && item.status === 'CONFIRMED',
    );
  }

  async isSlotOccupied(slotId: string): Promise<boolean> {
    return this.items.some(
      (item) =>
        item.slotId === slotId && OCCUPIED_STATUSES.includes(item.status),
    );
  }
}
