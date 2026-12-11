import { beforeEach, describe, expect, it } from 'vitest';
import { InMemoryPassengersRepository } from '../../../../../test/repositories/in-memory-passengers-repository.js';
import { InMemoryReservationsRepository } from '../../../../../test/repositories/in-memory-reservations-repository.js';
import { InMemorySlotsRepository } from '../../../../../test/repositories/in-memory-slots-repository.js';
import { Passenger } from '../entities/passenger.js';
import { Reservation } from '../entities/reservation.js';
import { Slot } from '../entities/slot.js';
import { PassengerNotFoundError } from '../errors/passenger-not-found-error.js';
import { SlotNotAvailableError } from '../errors/slot-not-available-error.js';
import { SlotNotFoundError } from '../errors/slot-not-found-error.js';
import { CreateReservationUseCase } from './create-reservation.js';

let reservationsRepository: InMemoryReservationsRepository;
let slotsRepository: InMemorySlotsRepository;
let passengersRepository: InMemoryPassengersRepository;
let sut: CreateReservationUseCase;

describe('CreateReservationUseCase', () => {
  beforeEach(() => {
    reservationsRepository = new InMemoryReservationsRepository();
    slotsRepository = new InMemorySlotsRepository();
    passengersRepository = new InMemoryPassengersRepository();
    sut = new CreateReservationUseCase(
      reservationsRepository,
      slotsRepository,
      passengersRepository,
    );

    slotsRepository.items.push(
      Slot.create(
        {
          name: 'Sala VIP Alpha',
          type: 'VIP_LOUNGE',
          startsAt: new Date('2026-12-15T18:00:00Z'),
          endsAt: new Date('2026-12-15T20:00:00Z'),
        },
        'slot-1',
      ),
    );

    passengersRepository.items.push(
      Passenger.create(
        {
          name: 'Helena Vasconcelos',
          email: 'helena@executive.aero',
          vipTier: 'PLATINUM',
        },
        'passenger-1',
      ),
    );
  });

  it('should create a PENDING reservation deriving scheduledAt from slot', async () => {
    const result = await sut.execute({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.reservation.status).toBe('PENDING');
      expect(result.value.reservation.scheduledAt).toEqual(
        new Date('2026-12-15T18:00:00Z'),
      );
      expect(reservationsRepository.items).toHaveLength(1);
    }
  });

  it('should return SlotNotFoundError when slot does not exist', async () => {
    const result = await sut.execute({
      passengerId: 'passenger-1',
      slotId: 'non-existent-slot',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(SlotNotFoundError);
  });

  it('should return PassengerNotFoundError when passenger does not exist', async () => {
    const result = await sut.execute({
      passengerId: 'non-existent-passenger',
      slotId: 'slot-1',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(PassengerNotFoundError);
  });

  it('should return SlotNotAvailableError when slot already has an occupied reservation', async () => {
    const existing = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });
    existing.confirm();
    existing.checkIn();
    await reservationsRepository.create(existing);

    const result = await sut.execute({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(SlotNotAvailableError);
    expect(reservationsRepository.items).toHaveLength(1);
  });
});
