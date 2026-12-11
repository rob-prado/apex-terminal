export class PassengerNotFoundError extends Error {
  constructor(message = 'Passenger not found.') {
    super(message);
    this.name = 'PassengerNotFoundError';
  }
}
