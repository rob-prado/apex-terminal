import { describe, expect, it } from 'vitest';
import { CancellationWindowExpiredError } from '../errors/cancellation-window-expired-error.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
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
  });

  it('should confirm a PENDING reservation', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });

    reservation.confirm();

    expect(reservation.status).toBe('CONFIRMED');
  });

  it('should throw InvalidReservationStatusError when confirming an already confirmed reservation', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
      scheduledAt: baseScheduledAt,
    });
    reservation.confirm();

    expect(() => reservation.confirm()).toThrow(InvalidReservationStatusError);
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
