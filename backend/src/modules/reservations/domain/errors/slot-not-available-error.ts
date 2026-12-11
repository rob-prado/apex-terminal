export class SlotNotAvailableError extends Error {
  constructor(
    message = 'There is already a confirmed reservation for this slot.',
  ) {
    super(message);
    this.name = 'SlotNotAvailableError';
  }
}
