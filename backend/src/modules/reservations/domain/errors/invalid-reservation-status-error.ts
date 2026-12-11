export class InvalidReservationStatusError extends Error {
  constructor(message = 'Invalid reservation status transition.') {
    super(message);
    this.name = 'InvalidReservationStatusError';
  }
}
