import { describe, expect, it } from 'vitest';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { Reservation } from './reservation.js';

describe('Reservation', () => {
  it('should create a reservation with PENDING status', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
    });

    expect(reservation.status).toBe('PENDING');
  });

  it('should confirm a PENDING reservation', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
    });

    reservation.confirm();

    expect(reservation.status).toBe('CONFIRMED');
  });

  it('should throw InvalidReservationStatusError when confirming an already confirmed reservation', () => {
    const reservation = Reservation.create({
      passengerId: 'passenger-1',
      slotId: 'slot-1',
    });
    reservation.confirm();

    expect(() => reservation.confirm()).toThrow(InvalidReservationStatusError);
  });
});
