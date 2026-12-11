import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryReservationsRepository } from '../../../../../test/repositories/in-memory-reservations-repository.js';
import { Reservation } from '../entities/reservation.js';
import { CancellationWindowExpiredError } from '../errors/cancellation-window-expired-error.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { ReservationNotFoundError } from '../errors/reservation-not-found-error.js';
import { CancelReservationUseCase } from './cancel-reservation.js';

let reservationsRepository: InMemoryReservationsRepository;
let sut: CancelReservationUseCase;

describe('CancelReservationUseCase', () => {
  beforeEach(() => {
    reservationsRepository = new InMemoryReservationsRepository();
    sut = new CancelReservationUseCase(reservationsRepository);
  });

  it('should cancel a CONFIRMED reservation when at least 4 hours before scheduled time', async () => {
    const scheduledAt = new Date('2026-12-20T18:00:00Z');
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt,
    });
    reservation.confirm();
    reservation.clearEvents();
    await reservationsRepository.create(reservation);

    const result = await sut.execute({
      reservationId: reservation.id,
      now: new Date('2026-12-20T14:00:00Z'),
    });

    expect(result.isRight()).toBe(true);
    expect(reservationsRepository.items[0].status).toBe('CANCELLED');
  });

  it('should return CancellationWindowExpiredError when less than 4 hours remain', async () => {
    const scheduledAt = new Date('2026-12-20T18:00:00Z');
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt,
    });
    await reservationsRepository.create(reservation);

    const result = await sut.execute({
      reservationId: reservation.id,
      now: new Date('2026-12-20T14:01:00Z'),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(CancellationWindowExpiredError);
    expect(reservationsRepository.items[0].status).toBe('PENDING');
  });

  it('should return InvalidReservationStatusError when reservation is already CHECKED_IN', async () => {
    const scheduledAt = new Date('2026-12-20T18:00:00Z');
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt,
    });
    reservation.confirm();
    reservation.checkIn();
    reservation.clearEvents();
    await reservationsRepository.create(reservation);

    const result = await sut.execute({
      reservationId: reservation.id,
      now: new Date('2026-12-20T10:00:00Z'),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidReservationStatusError);
  });

  it('should return ReservationNotFoundError when reservation does not exist', async () => {
    const result = await sut.execute({ reservationId: 'missing-id' });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ReservationNotFoundError);
  });
});
