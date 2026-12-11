import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { DomainEventDispatcher } from './domain/events/domain-event-dispatcher.js';
import { PassengersRepository } from './domain/repositories/passengers-repository.js';
import { ReservationsRepository } from './domain/repositories/reservations-repository.js';
import { SlotsRepository } from './domain/repositories/slots-repository.js';
import { CancelReservationUseCase } from './domain/use-cases/cancel-reservation.js';
import { CheckInReservationUseCase } from './domain/use-cases/check-in-reservation.js';
import { ConfirmReservationUseCase } from './domain/use-cases/confirm-reservation.js';
import { CreateReservationUseCase } from './domain/use-cases/create-reservation.js';
import { PrismaModule } from './infra/database/prisma/prisma.module.js';
import { ReservationsQueryService } from './infra/database/prisma/queries/reservations-query.service.js';
import { PrismaPassengersRepository } from './infra/database/prisma/repositories/prisma-passengers-repository.js';
import { PrismaReservationsRepository } from './infra/database/prisma/repositories/prisma-reservations-repository.js';
import { PrismaSlotsRepository } from './infra/database/prisma/repositories/prisma-slots-repository.js';
import { ConsoleDomainEventDispatcher } from './infra/events/console-domain-event-dispatcher.js';
import { CatalogController } from './infra/http/controllers/catalog.controller.js';
import { ReservationsController } from './infra/http/controllers/reservations.controller.js';

@Module({
  imports: [PrismaModule, AuthModule],
  controllers: [ReservationsController, CatalogController],
  providers: [
    ReservationsQueryService,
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
      provide: DomainEventDispatcher,
      useClass: ConsoleDomainEventDispatcher,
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
    {
      provide: ConfirmReservationUseCase,
      useFactory: (
        reservationsRepository: ReservationsRepository,
        eventDispatcher: DomainEventDispatcher,
      ) =>
        new ConfirmReservationUseCase(reservationsRepository, eventDispatcher),
      inject: [ReservationsRepository, DomainEventDispatcher],
    },
    {
      provide: CheckInReservationUseCase,
      useFactory: (reservationsRepository: ReservationsRepository) =>
        new CheckInReservationUseCase(reservationsRepository),
      inject: [ReservationsRepository],
    },
    {
      provide: CancelReservationUseCase,
      useFactory: (reservationsRepository: ReservationsRepository) =>
        new CancelReservationUseCase(reservationsRepository),
      inject: [ReservationsRepository],
    },
  ],
})
export class ReservationsModule {}
