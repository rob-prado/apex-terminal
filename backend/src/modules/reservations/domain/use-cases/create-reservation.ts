import { Either, left, right } from '../either.js';
import { Reservation } from '../entities/reservation.js';
import { SlotNotAvailableError } from '../errors/slot-not-available-error.js';
import { ReservationsRepository } from '../repositories/reservations-repository.js';

export interface CreateReservationInput {
  passengerId: string;
  slotId: string;
  scheduledAt: Date;
}

export type CreateReservationOutput = Either<
  SlotNotAvailableError,
  { reservation: Reservation }
>;

export class CreateReservationUseCase {
  constructor(private readonly reservationsRepository: ReservationsRepository) {}

  async execute(
    input: CreateReservationInput,
  ): Promise<CreateReservationOutput> {
    const hasConflict =
      await this.reservationsRepository.hasConfirmedReservationInSlot(
        input.slotId,
      );

    if (hasConflict) {
      return left(new SlotNotAvailableError());
    }

    const reservation = Reservation.create({
      passengerId: input.passengerId,
      slotId: input.slotId,
      scheduledAt: input.scheduledAt,
    });

    await this.reservationsRepository.create(reservation);

    return right({ reservation });
  }
}
