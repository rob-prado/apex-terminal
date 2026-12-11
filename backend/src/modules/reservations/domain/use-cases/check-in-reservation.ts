import { Either, left, right } from '../either.js';
import { Reservation } from '../entities/reservation.js';
import { InvalidReservationStatusError } from '../errors/invalid-reservation-status-error.js';
import { ReservationNotFoundError } from '../errors/reservation-not-found-error.js';
import { ReservationsRepository } from '../repositories/reservations-repository.js';

export interface CheckInReservationInput {
  reservationId: string;
}

export type CheckInReservationOutput = Either<
  ReservationNotFoundError | InvalidReservationStatusError,
  { reservation: Reservation }
>;

export class CheckInReservationUseCase {
  constructor(
    private readonly reservationsRepository: ReservationsRepository,
  ) {}

  async execute(
    input: CheckInReservationInput,
  ): Promise<CheckInReservationOutput> {
    const reservation = await this.reservationsRepository.findById(
      input.reservationId,
    );

    if (!reservation) {
      return left(new ReservationNotFoundError());
    }

    try {
      reservation.checkIn();
    } catch (error) {
      if (error instanceof InvalidReservationStatusError) {
        return left(error);
      }
      throw error;
    }

    const updated = await this.reservationsRepository.saveWithExpectedStatus(
      reservation,
      ['CONFIRMED'],
    );

    if (!updated) {
      return left(new InvalidReservationStatusError());
    }

    return right({ reservation });
  }
}
