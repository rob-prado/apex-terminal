export class SlotNotFoundError extends Error {
  constructor(message = 'Slot not found.') {
    super(message);
    this.name = 'SlotNotFoundError';
  }
}
