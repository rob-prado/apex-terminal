export class ReservationNotFoundError extends Error {
  constructor(message = 'Reservation not found.') {
    super(message);
    this.name = 'ReservationNotFoundError';
  }
}
