import { Reservation } from '../../src/modules/reservations/domain/entities/reservation.js';
import { ReservationsRepository } from '../../src/modules/reservations/domain/repositories/reservations-repository.js';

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

  async hasConfirmedReservationInSlot(slotId: string): Promise<boolean> {
    return this.items.some(
      (item) => item.slotId === slotId && item.status === 'CONFIRMED',
    );
  }
}
