import { CancellationWindowExpiredError } from '../errors/cancellation-window-expired-error.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';

export type ReservationStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'CHECKED_IN'
  | 'COMPLETED'
  | 'CANCELLED';

export interface CreateReservationProps {
  passengerId: string;
  slotId: string;
  scheduledAt: Date;
}

const FOUR_HOURS_IN_MS = 4 * 60 * 60 * 1000;

export class Reservation {
  public readonly id: string;
  public readonly passengerId: string;
  public readonly slotId: string;
  public readonly scheduledAt: Date;
  private _status: ReservationStatus;

  private constructor(props: CreateReservationProps, id?: string) {
    this.id = id ?? crypto.randomUUID();
    this.passengerId = props.passengerId;
    this.slotId = props.slotId;
    this.scheduledAt = props.scheduledAt;
    this._status = 'PENDING';
  }

  get status(): ReservationStatus {
    return this._status;
  }

  private isFinalStatus(): boolean {
    return this._status === 'COMPLETED' || this._status === 'CANCELLED';
  }

  confirm(): void {
    if (this.isFinalStatus()) {
      throw new InvalidReservationStatusError(
        `Cannot confirm a ${this._status} reservation because it is immutable.`,
      );
    }

    if (this._status !== 'PENDING') {
      throw new InvalidReservationStatusError(
        `Only PENDING reservations can be confirmed. Current status: ${this._status}.`,
      );
    }

    this._status = 'CONFIRMED';
  }

  checkIn(): void {
    if (this.isFinalStatus()) {
      throw new InvalidReservationStatusError(
        `Cannot check in a ${this._status} reservation because it is immutable.`,
      );
    }

    if (this._status !== 'CONFIRMED') {
      throw new InvalidReservationStatusError(
        `Only CONFIRMED reservations can check in. Current status: ${this._status}.`,
      );
    }

    this._status = 'CHECKED_IN';
  }

  complete(): void {
    if (this.isFinalStatus()) {
      throw new InvalidReservationStatusError(
        `Cannot complete a ${this._status} reservation because it is immutable.`,
      );
    }

    if (this._status !== 'CHECKED_IN') {
      throw new InvalidReservationStatusError(
        `Only CHECKED_IN reservations can be completed. Current status: ${this._status}.`,
      );
    }

    this._status = 'COMPLETED';
  }

  cancel(now: Date = new Date()): void {
    if (this.isFinalStatus()) {
      throw new InvalidReservationStatusError(
        `Cannot cancel a ${this._status} reservation because it is immutable.`,
      );
    }

    const timeUntilScheduled = this.scheduledAt.getTime() - now.getTime();
    if (timeUntilScheduled < FOUR_HOURS_IN_MS) {
      throw new CancellationWindowExpiredError();
    }

    this._status = 'CANCELLED';
  }

  static create(props: CreateReservationProps, id?: string): Reservation {
    return new Reservation(props, id);
  }
}
