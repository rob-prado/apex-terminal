import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PassengersRepository } from './domain/repositories/passengers-repository.js';
import { ReservationsRepository } from './domain/repositories/reservations-repository.js';
import { SlotsRepository } from './domain/repositories/slots-repository.js';
import { CreateReservationUseCase } from './domain/use-cases/create-reservation.js';
import { PrismaModule } from './infra/database/prisma/prisma.module.js';
import { PrismaPassengersRepository } from './infra/database/prisma/repositories/prisma-passengers-repository.js';
import { PrismaReservationsRepository } from './infra/database/prisma/repositories/prisma-reservations-repository.js';
import { PrismaSlotsRepository } from './infra/database/prisma/repositories/prisma-slots-repository.js';
import { ReservationsController } from './infra/http/controllers/reservations.controller.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ReservationsController],
  providers: [
    {
      provide: ReservationsRepository,
      useClass: PrismaReservationsRepository,
    },
    {
      provide: SlotsRepository,
      useClass: PrismaSlotsRepository,
    },
    {
      provide: PassengersRepository,
      useClass: PrismaPassengersRepository,
    },
    {
      provide: CreateReservationUseCase,
      useFactory: (
        reservationsRepository: ReservationsRepository,
        slotsRepository: SlotsRepository,
        passengersRepository: PassengersRepository,
      ) =>
        new CreateReservationUseCase(
          reservationsRepository,
          slotsRepository,
          passengersRepository,
        ),
      inject: [ReservationsRepository, SlotsRepository, PassengersRepository],
    },
  ],
})
export class ReservationsModule {}
