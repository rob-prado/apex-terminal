import { Either, left, right } from '../either.js';
import { Reservation } from '../entities/reservation.js';
import { PassengerNotFoundError } from '../errors/passenger-not-found-error.js';
import { SlotNotAvailableError } from '../errors/slot-not-available-error.js';
import { SlotNotFoundError } from '../errors/slot-not-found-error.js';
import { PassengersRepository } from '../repositories/passengers-repository.js';
import { ReservationsRepository } from '../repositories/reservations-repository.js';
import { SlotsRepository } from '../repositories/slots-repository.js';

export interface CreateReservationInput {
  passengerId: string;
  slotId: string;
}

export type CreateReservationOutput = Either<
  SlotNotFoundError | PassengerNotFoundError | SlotNotAvailableError,
  { reservation: Reservation }
>;

export class CreateReservationUseCase {
  constructor(
    private readonly reservationsRepository: ReservationsRepository,
    private readonly slotsRepository: SlotsRepository,
    private readonly passengersRepository: PassengersRepository,
  ) {}

  async execute(
    input: CreateReservationInput,
  ): Promise<CreateReservationOutput> {
    const slot = await this.slotsRepository.findById(input.slotId);

    if (!slot) {
      return left(new SlotNotFoundError());
    }

    const passenger = await this.passengersRepository.findById(
      input.passengerId,
    );

    if (!passenger) {
      return left(new PassengerNotFoundError());
    }

    const hasConflict =
      await this.reservationsRepository.hasConfirmedReservationInSlot(slot.id);

    if (hasConflict) {
      return left(new SlotNotAvailableError());
    }

    const reservation = Reservation.create({
      passengerId: passenger.id,
      slotId: slot.id,
      scheduledAt: slot.startsAt,
    });

    await this.reservationsRepository.create(reservation);

    return right({ reservation });
  }
}
