import { describe, expect, it } from 'vitest';
import { CancellationWindowExpiredError } from '../errors/cancellation-window-expired-error.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { ReservationConfirmedEvent } from '../events/reservation-confirmed-event.js';
import { Reservation } from './reservation.js';

const baseScheduledAt = new Date('2026-12-15T18:00:00Z');

describe('Reservation', () => {
  it('should create a reservation with PENDING status', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });

    expect(reservation.status).toBe('PENDING');
    expect(reservation.domainEvents).toHaveLength(0);
  });

  it('should restore a persisted reservation without emitting events and allow check-in', () => {
    const createdAt = new Date('2026-12-10T10:00:00Z');
    const reservation = Reservation.restore(
      {
        passengerId: 'passenger-1',
        slotId: 'slot-1',
        scheduledAt: baseScheduledAt,
        status: 'CONFIRMED',
        createdAt,
      },
      'reservation-persisted-id',
    );

    expect(reservation.id).toBe('reservation-persisted-id');
    expect(reservation.status).toBe('CONFIRMED');
    expect(reservation.createdAt).toEqual(createdAt);
    expect(reservation.domainEvents).toHaveLength(0);

    reservation.checkIn();
    expect(reservation.status).toBe('CHECKED_IN');
  });

  it('should confirm a PENDING reservation and emit ReservationConfirmedEvent', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });

    reservation.confirm();

    expect(reservation.status).toBe('CONFIRMED');
    expect(reservation.domainEvents).toHaveLength(1);
    expect(reservation.domainEvents[0]).toBeInstanceOf(ReservationConfirmedEvent);
  });

  it('should not emit ReservationConfirmedEvent when confirm fails', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });
    reservation.confirm();
    reservation.clearEvents();

    expect(() => reservation.confirm()).toThrow(InvalidReservationStatusError);
    expect(reservation.domainEvents).toHaveLength(0);
  });

  it('should check in a CONFIRMED reservation and complete it afterwards', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });
    reservation.confirm();

    reservation.checkIn();
    expect(reservation.status).toBe('CHECKED_IN');

    reservation.complete();
    expect(reservation.status).toBe('COMPLETED');
  });

  it('should throw InvalidReservationStatusError when checking in a PENDING reservation', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });

    expect(() => reservation.checkIn()).toThrow(InvalidReservationStatusError);
  });

  it('should throw InvalidReservationStatusError when cancelling a CHECKED_IN reservation', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });
    reservation.confirm();
    reservation.checkIn();

    expect(() => reservation.cancel(new Date('2026-12-15T10:00:00Z'))).toThrow(
      InvalidReservationStatusError,
    );
  });

  it('should keep COMPLETED reservations immutable', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });
    reservation.confirm();
    reservation.checkIn();
    reservation.complete();

    expect(() => reservation.confirm()).toThrow(InvalidReservationStatusError);
    expect(() => reservation.checkIn()).toThrow(InvalidReservationStatusError);
    expect(() => reservation.complete()).toThrow(InvalidReservationStatusError);
    expect(() => reservation.cancel(new Date('2026-12-15T10:00:00Z'))).toThrow(
      InvalidReservationStatusError,
    );
  });

  it('should cancel a reservation when at least 4 hours before scheduledAt', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });

    reservation.cancel(new Date('2026-12-15T14:00:00Z'));

    expect(reservation.status).toBe('CANCELLED');
  });

  it('should throw CancellationWindowExpiredError when cancelling less than 4 hours before scheduledAt', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });

    expect(() => reservation.cancel(new Date('2026-12-15T15:00:00Z'))).toThrow(
      CancellationWindowExpiredError,
    );
    expect(reservation.status).toBe('PENDING');
  });

  it('should keep CANCELLED reservations immutable', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });
    reservation.cancel(new Date('2026-12-15T12:00:00Z'));

    expect(() => reservation.confirm()).toThrow(InvalidReservationStatusError);
    expect(() => reservation.checkIn()).toThrow(InvalidReservationStatusError);
    expect(() => reservation.complete()).toThrow(InvalidReservationStatusError);
    expect(() => reservation.cancel(new Date('2026-12-15T10:00:00Z'))).toThrow(
      InvalidReservationStatusError,
    );
  });
});
