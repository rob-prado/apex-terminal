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

  private clone(reservation: Reservation): Reservation {
    return Reservation.restore(
      {
        passengerId: reservation.passengerId,
        slotId: reservation.slotId,
        scheduledAt: reservation.scheduledAt,
        status: reservation.status,
        createdAt: reservation.createdAt,
      },
      reservation.id,
    );
  }

  async create(reservation: Reservation): Promise<void> {
    this.items.push(this.clone(reservation));
  }

  async findById(id: string): Promise<Reservation | null> {
    const found = this.items.find((item) => item.id === id);
    return found ? this.clone(found) : null;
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

    this.items[index] = this.clone(reservation);
    return true;
  }

  async isSlotOccupied(slotId: string): Promise<boolean> {
    return this.items.some(
      (item) =>
        item.slotId === slotId && OCCUPIED_STATUSES.includes(item.status),
    );
  }
}
