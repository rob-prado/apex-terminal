import { Either, left, right } from '../either.js';
import { Reservation } from '../entities/reservation.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { ReservationNotFoundError } from '../errors/reservation-not-found-error.js';
import { SlotNotAvailableError } from '../errors/slot-not-available-error.js';
import { DomainEventDispatcher } from '../events/domain-event-dispatcher.js';
import { ReservationsRepository } from '../repositories/reservations-repository.js';

export interface ConfirmReservationInput {
  reservationId: string;
}

export type ConfirmReservationOutput = Either<
  | ReservationNotFoundError
  | SlotNotAvailableError
  | InvalidReservationStatusError,
  { reservation: Reservation }
>;

export class ConfirmReservationUseCase {
  constructor(
    private readonly reservationsRepository: ReservationsRepository,
    private readonly eventDispatcher: DomainEventDispatcher,
  ) {}

  async execute(
    input: ConfirmReservationInput,
  ): Promise<ConfirmReservationOutput> {
    const reservation = await this.reservationsRepository.findById(
      input.reservationId,
    );

    if (!reservation) {
      return left(new ReservationNotFoundError());
    }

    if (reservation.status === 'PENDING') {
      const slotAlreadyConfirmed =
        await this.reservationsRepository.hasConfirmedReservationInSlot(
          reservation.slotId,
        );

      if (slotAlreadyConfirmed) {
        return left(new SlotNotAvailableError());
      }
    }

    try {
      reservation.confirm();
    } catch (error) {
      if (error instanceof InvalidReservationStatusError) {
        return left(error);
      }
      throw error;
    }

    await this.reservationsRepository.save(reservation);

    for (const event of reservation.domainEvents) {
      await this.eventDispatcher.dispatch(event);
    }
    reservation.clearEvents();

    return right({ reservation });
  }
}
