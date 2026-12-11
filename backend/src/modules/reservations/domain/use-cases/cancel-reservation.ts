import { Either, left, right } from '../either.js';
import { Reservation } from '../entities/reservation.js';
import { CancellationWindowExpiredError } from '../errors/cancellation-window-expired-error.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { ReservationNotFoundError } from '../errors/reservation-not-found-error.js';
import { ReservationsRepository } from '../repositories/reservations-repository.js';

export interface CancelReservationInput {
  reservationId: string;
  now?: Date;
}

export type CancelReservationOutput = Either<
  | ReservationNotFoundError
  | InvalidReservationStatusError
  | CancellationWindowExpiredError,
  { reservation: Reservation }
>;

export class CancelReservationUseCase {
  constructor(
    private readonly reservationsRepository: ReservationsRepository,
  ) {}

  async execute(
    input: CancelReservationInput,
  ): Promise<CancelReservationOutput> {
    const reservation = await this.reservationsRepository.findById(
      input.reservationId,
    );

    if (!reservation) {
      return left(new ReservationNotFoundError());
    }

    try {
      reservation.cancel(input.now);
    } catch (error) {
      if (
        error instanceof InvalidReservationStatusError ||
        error instanceof CancellationWindowExpiredError
      ) {
        return left(error);
      }
      throw error;
    }

    const updated = await this.reservationsRepository.saveWithExpectedStatus(
      reservation,
      ['PENDING', 'CONFIRMED'],
    );

    if (!updated) {
      return left(new InvalidReservationStatusError());
    }

    return right({ reservation });
  }
}
