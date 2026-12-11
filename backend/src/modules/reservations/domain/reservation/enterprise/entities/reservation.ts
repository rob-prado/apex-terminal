import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';

export type ReservationStatus = 'PENDING' | 'CONFIRMED';

export interface CreateReservationProps {
  passengerId: string;
  slotId: string;
}

export class Reservation {
  public readonly id: string;
  public readonly passengerId: string;
  public readonly slotId: string;
  private _status: ReservationStatus;

  private constructor(props: CreateReservationProps, id?: string) {
    this.id = id ?? crypto.randomUUID();
    this.passengerId = props.passengerId;
    this.slotId = props.slotId;
    this._status = 'PENDING';
  }

  get status(): ReservationStatus {
    return this._status;
  }

  confirm(): void {
    if (this._status !== 'PENDING') {
      throw new InvalidReservationStatusError();
    }

    this._status = 'CONFIRMED';
  }

  static create(props: CreateReservationProps, id?: string): Reservation {
    return new Reservation(props, id);
  }
}
