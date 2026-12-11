import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { Reservation } from '../../../../domain/entities/reservation.js';
import { SlotNotAvailableError } from '../../../../domain/errors/slot-not-available-error.js';
import { PrismaService } from '../prisma.service.js';
import { PrismaReservationsRepository } from './prisma-reservations-repository.js';

describe('PrismaReservationsRepository (SQLite)', () => {
  const prisma = new PrismaService();
  const repository = new PrismaReservationsRepository(prisma);
  const scheduledAt = new Date('2026-12-25T18:00:00.000Z');

  async function cleanupTestData(): Promise<void> {
    await prisma.reservation.deleteMany({
      where: { id: { startsWith: 'test-' } },
    });
    await prisma.slot.deleteMany({
      where: { id: { startsWith: 'test-' } },
    });
    await prisma.passenger.deleteMany({
      where: { id: { startsWith: 'test-' } },
    });
  }

  beforeAll(async () => {
    await prisma.$connect();
  });

  beforeEach(async () => {
    await cleanupTestData();

    await prisma.passenger.createMany({
      data: [
        {
          id: 'test-passenger-1',
          name: 'Test Passenger 1',
          email: 'test-p1@apex.aero',
        },
        {
          id: 'test-passenger-2',
          name: 'Test Passenger 2',
          email: 'test-p2@apex.aero',
        },
      ],
    });

    await prisma.slot.create({
      data: {
        id: 'test-slot-1',
        name: 'Test Lounge',
        type: 'VIP_LOUNGE',
        startsAt: scheduledAt,
        endsAt: new Date('2026-12-25T20:00:00.000Z'),
      },
    });
  });

  afterAll(async () => {
    await cleanupTestData();
    await prisma.$disconnect();
  });

  it('should persist and restore reservation status without emitting domain events', async () => {
    const reservation = Reservation.create(
      {
        passengerId: 'test-passenger-1',
        slotId: 'test-slot-1',
        scheduledAt,
      },
      'test-res-1',
    );
    await repository.create(reservation);

    reservation.confirm();
    const updated = await repository.saveWithExpectedStatus(reservation, [
      'PENDING',
    ]);
    expect(updated).toBe(true);

    const restored = await repository.findById('test-res-1');
    expect(restored).not.toBeNull();
    expect(restored?.status).toBe('CONFIRMED');
    expect(restored?.domainEvents).toHaveLength(0);
  });

  it('should reject stale concurrent status update on the same reservation', async () => {
    const reservation = Reservation.create(
      {
        passengerId: 'test-passenger-1',
        slotId: 'test-slot-1',
        scheduledAt,
      },
      'test-res-race',
    );
    await repository.create(reservation);

    const firstAttempt = await repository.findById('test-res-race');
    const secondAttempt = await repository.findById('test-res-race');

    firstAttempt!.confirm();
    secondAttempt!.confirm();

    const firstSaved = await repository.saveWithExpectedStatus(firstAttempt!, [
      'PENDING',
    ]);
    const secondSaved = await repository.saveWithExpectedStatus(
      secondAttempt!,
      ['PENDING'],
    );

    expect(firstSaved).toBe(true);
    expect(secondSaved).toBe(false);
  });

  it('should throw SlotNotAvailableError when SQLite partial unique index blocks a second occupied reservation', async () => {
    const first = Reservation.create(
      {
        passengerId: 'test-passenger-1',
        slotId: 'test-slot-1',
        scheduledAt,
      },
      'test-res-slot-1',
    );
    const second = Reservation.create(
      {
        passengerId: 'test-passenger-2',
        slotId: 'test-slot-1',
        scheduledAt,
      },
      'test-res-slot-2',
    );

    await repository.create(first);
    await repository.create(second);

    first.confirm();
    await repository.saveWithExpectedStatus(first, ['PENDING']);

    second.confirm();
    await expect(
      repository.saveWithExpectedStatus(second, ['PENDING']),
    ).rejects.toThrow(SlotNotAvailableError);
  });
});
