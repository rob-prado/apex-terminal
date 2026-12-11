import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InMemoryReservationsRepository } from '../../../../../test/repositories/in-memory-reservations-repository.js';
import { Reservation } from '../entities/reservation.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { ReservationNotFoundError } from '../errors/reservation-not-found-error.js';
import { SlotNotAvailableError } from '../errors/slot-not-available-error.js';
import { DomainEvent } from '../events/domain-event.js';
import { DomainEventDispatcher } from '../events/domain-event-dispatcher.js';
import { ReservationConfirmedEvent } from '../events/reservation-confirmed-event.js';
import { ConfirmReservationUseCase } from './confirm-reservation.js';

class FakeEventDispatcher implements DomainEventDispatcher {
  public dispatchedEvents: DomainEvent[] = [];

  dispatch(event: DomainEvent): void {
    this.dispatchedEvents.push(event);
  }
}

let reservationsRepository: InMemoryReservationsRepository;
let eventDispatcher: FakeEventDispatcher;
let sut: ConfirmReservationUseCase;

describe('ConfirmReservationUseCase', () => {
  beforeEach(() => {
    reservationsRepository = new InMemoryReservationsRepository();
    eventDispatcher = new FakeEventDispatcher();
    sut = new ConfirmReservationUseCase(
      reservationsRepository,
      eventDispatcher,
    );
  });

  it('should confirm a PENDING reservation and dispatch ReservationConfirmedEvent', async () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });
    await reservationsRepository.create(reservation);

    const result = await sut.execute({ reservationId: reservation.id });

    expect(result.isRight()).toBe(true);
    expect(reservationsRepository.items[0].status).toBe('CONFIRMED');
    expect(eventDispatcher.dispatchedEvents).toHaveLength(1);
    expect(eventDispatcher.dispatchedEvents[0]).toBeInstanceOf(
      ReservationConfirmedEvent,
    );
    expect(reservation.domainEvents).toHaveLength(0);
  });

  it('should return ReservationNotFoundError when reservation does not exist', async () => {
    const result = await sut.execute({ reservationId: 'non-existent-id' });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ReservationNotFoundError);
    expect(eventDispatcher.dispatchedEvents).toHaveLength(0);
  });

  it('should return SlotNotAvailableError when another reservation in the same slot is already occupied', async () => {
    const confirmedReservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });
    confirmedReservation.confirm();
    confirmedReservation.clearEvents();

    const pendingReservation = Reservation.create({
      passengerId: 'passenger-2',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });

    await reservationsRepository.create(confirmedReservation);
    await reservationsRepository.create(pendingReservation);

    const result = await sut.execute({
      reservationId: pendingReservation.id,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(SlotNotAvailableError);
    expect(pendingReservation.status).toBe('PENDING');
    expect(eventDispatcher.dispatchedEvents).toHaveLength(0);
  });

  it('should return InvalidReservationStatusError when reservation is not PENDING', async () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });
    reservation.confirm();
    reservation.clearEvents();
    await reservationsRepository.create(reservation);

    const result = await sut.execute({ reservationId: reservation.id });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidReservationStatusError);
    expect(eventDispatcher.dispatchedEvents).toHaveLength(0);
  });

  it('should return InvalidReservationStatusError and not dispatch events if reservation changed concurrently', async () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });
    await reservationsRepository.create(reservation);

    vi.spyOn(
      reservationsRepository,
      'saveWithExpectedStatus',
    ).mockResolvedValueOnce(false);

    const result = await sut.execute({ reservationId: reservation.id });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidReservationStatusError);
    expect(eventDispatcher.dispatchedEvents).toHaveLength(0);
  });

  it('should translate concurrent database unique constraint failure into SlotNotAvailableError', async () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: new Date('2026-12-15T18:00:00Z'),
    });
    await reservationsRepository.create(reservation);

    vi.spyOn(
      reservationsRepository,
      'saveWithExpectedStatus',
    ).mockRejectedValueOnce(new SlotNotAvailableError());

    const result = await sut.execute({ reservationId: reservation.id });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(SlotNotAvailableError);
    expect(eventDispatcher.dispatchedEvents).toHaveLength(0);
  });
});
