import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryReservationsRepository } from '../../../../../test/repositories/in-memory-reservations-repository.js';
import { Reservation } from '../entities/reservation.js';
import { SlotNotAvailableError } from '../errors/slot-not-available-error.js';
import { CreateReservationUseCase } from './create-reservation.js';

let reservationsRepository: InMemoryReservationsRepository;
let sut: CreateReservationUseCase;

describe('CreateReservationUseCase', () => {
  beforeEach(() => {
    reservationsRepository = new InMemoryReservationsRepository();
    sut = new CreateReservationUseCase(reservationsRepository);
  });

  it('should create a reservation with PENDING status when slot is available', async () => {
    const result = await sut.execute({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.reservation.status).toBe('PENDING');
      expect(reservationsRepository.items).toHaveLength(1);
    }
  });

  it('should return SlotNotAvailableError when slot already has a CONFIRMED reservation', async () => {
    const existing = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });
    existing.confirm();
    await reservationsRepository.create(existing);

    const result = await sut.execute({
      passengerId: 'passenger-2',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(SlotNotAvailableError);
    expect(reservationsRepository.items).toHaveLength(1);
  });

  it('should allow creating a reservation when existing reservation in the same slot is PENDING', async () => {
    const pendingReservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });
    await reservationsRepository.create(pendingReservation);

    const result = await sut.execute({
      passengerId: 'passenger-2',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });

    expect(result.isRight()).toBe(true);
    expect(reservationsRepository.items).toHaveLength(2);
  });
});
