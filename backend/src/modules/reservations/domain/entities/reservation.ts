import { CancellationWindowExpiredError } from '../errors/cancellation-window-expired-error.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { DomainEvent } from '../events/domain-event.js';
import { ReservationConfirmedEvent } from '../events/reservation-confirmed-event.js';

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
  createdAt?: Date;
}

export interface RestoreReservationProps extends CreateReservationProps {
  status: ReservationStatus;
}

const FOUR_HOURS_IN_MS = 4 * 60 * 60 * 1000;

export class Reservation {
  public readonly id: string;
  public readonly passengerId: string;
  public readonly slotId: string;
  public readonly scheduledAt: Date;
  public readonly createdAt: Date;
  private _status: ReservationStatus;
  private _domainEvents: DomainEvent[] = [];

  private constructor(
    props: CreateReservationProps,
    status: ReservationStatus,
    id?: string,
  ) {
    this.id = id ?? crypto.randomUUID();
    this.passengerId = props.passengerId;
    this.slotId = props.slotId;
    this.scheduledAt = props.scheduledAt;
    this.createdAt = props.createdAt ?? new Date();
    this._status = status;
  }

  get status(): ReservationStatus {
    return this._status;
  }

  get domainEvents(): DomainEvent[] {
    return this._domainEvents;
  }

  clearEvents(): void {
    this._domainEvents = [];
  }

  confirm(): void {
    if (this._status !== 'PENDING') {
      throw new InvalidReservationStatusError(
        `Cannot confirm reservation in ${this._status} status.`,
      );
    }

    this._status = 'CONFIRMED';
    this._domainEvents.push(
      new ReservationConfirmedEvent({
        reservationId: this.id,
        slotId: this.slotId,
        passengerId: this.passengerId,
      }),
    );
  }

  checkIn(): void {
    if (this._status !== 'CONFIRMED') {
      throw new InvalidReservationStatusError(
        `Cannot check in reservation in ${this._status} status.`,
      );
    }

    this._status = 'CHECKED_IN';
  }

  complete(): void {
    if (this._status !== 'CHECKED_IN') {
      throw new InvalidReservationStatusError(
        `Cannot complete reservation in ${this._status} status.`,
      );
    }

    this._status = 'COMPLETED';
  }

  cancel(now: Date = new Date()): void {
    if (this._status !== 'PENDING' && this._status !== 'CONFIRMED') {
      throw new InvalidReservationStatusError(
        `Cannot cancel reservation in ${this._status} status.`,
      );
    }

    if (this.scheduledAt.getTime() - now.getTime() < FOUR_HOURS_IN_MS) {
      throw new CancellationWindowExpiredError();
    }

    this._status = 'CANCELLED';
  }

  static create(props: CreateReservationProps, id?: string): Reservation {
    return new Reservation(props, 'PENDING', id);
  }

  static restore(props: RestoreReservationProps, id: string): Reservation {
    return new Reservation(props, props.status, id);
  }
}
