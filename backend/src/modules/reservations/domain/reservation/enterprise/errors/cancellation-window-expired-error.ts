export class CancellationWindowExpiredError extends Error {
  constructor(
    message = 'Reservations can only be cancelled at least 4 hours before scheduled time.',
  ) {
    super(message);
    this.name = 'CancellationWindowExpiredError';
  }
}
