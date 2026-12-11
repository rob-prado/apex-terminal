import { DomainEvent } from './domain-event.js';

export class ReservationConfirmedEvent implements DomainEvent {
  public readonly occurredAt = new Date();
  public readonly reservationId: string;
  public readonly slotId: string;
  public readonly passengerId: string;

  constructor(params: {
    reservationId: string;
    slotId: string;
    passengerId: string;
  }) {
    this.reservationId = params.reservationId;
    this.slotId = params.slotId;
    this.passengerId = params.passengerId;
  }
}
