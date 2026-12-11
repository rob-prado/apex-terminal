export class InvalidReservationStatusError extends Error {
  constructor(message = 'Only PENDING reservations can be confirmed.') {
    super(message);
    this.name = 'InvalidReservationStatusError';
  }
}
