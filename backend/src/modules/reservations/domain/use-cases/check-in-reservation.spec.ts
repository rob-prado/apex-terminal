import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryReservationsRepository } from '../../../../../test/repositories/in-memory-reservations-repository.js';
import { Reservation } from '../entities/reservation.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { ReservationNotFoundError } from '../errors/reservation-not-found-error.js';
import { CheckInReservationUseCase } from './check-in-reservation.js';

let reservationsRepository: InMemoryReservationsRepository;
let sut: CheckInReservationUseCase;

describe('CheckInReservationUseCase', () => {
  beforeEach(() => {
    reservationsRepository = new InMemoryReservationsRepository();
    sut = new CheckInReservationUseCase(reservationsRepository);
  });

  it('should check in a CONFIRMED reservation', async () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-20T18:00:00Z'),
    });
    reservation.confirm();
    reservation.clearEvents();
    await reservationsRepository.create(reservation);

    const result = await sut.execute({ reservationId: reservation.id });

    expect(result.isRight()).toBe(true);
    expect(reservationsRepository.items[0].status).toBe('CHECKED_IN');
  });

  it('should return ReservationNotFoundError when reservation does not exist', async () => {
    const result = await sut.execute({ reservationId: 'missing-id' });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ReservationNotFoundError);
  });

  it('should return InvalidReservationStatusError when reservation is not CONFIRMED', async () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-20T18:00:00Z'),
    });
    await reservationsRepository.create(reservation);

    const result = await sut.execute({ reservationId: reservation.id });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidReservationStatusError);
  });
});
