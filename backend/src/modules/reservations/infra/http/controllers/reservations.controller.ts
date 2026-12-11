import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Param,
  Patch,
  Post,
  UnprocessableEntityException,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { z } from 'zod';
import { Roles } from '../../../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../auth/guards/roles.guard.js';
import { CancellationWindowExpiredError } from '../../../domain/errors/cancellation-window-expired-error.js';
import { InvalidReservationStatusError } from '../../../domain/errors/invalid-reservation-status-error.js';
import { PassengerNotFoundError } from '../../../domain/errors/passenger-not-found-error.js';
import { ReservationNotFoundError } from '../../../domain/errors/reservation-not-found-error.js';
import { SlotNotAvailableError } from '../../../domain/errors/slot-not-available-error.js';
import { SlotNotFoundError } from '../../../domain/errors/slot-not-found-error.js';
import { CancelReservationUseCase } from '../../../domain/use-cases/cancel-reservation.js';
import { CheckInReservationUseCase } from '../../../domain/use-cases/check-in-reservation.js';
import { ConfirmReservationUseCase } from '../../../domain/use-cases/confirm-reservation.js';
import { CreateReservationUseCase } from '../../../domain/use-cases/create-reservation.js';
import { ReservationPresenter } from '../presenters/reservation-presenter.js';

const createReservationBodySchema = z.object({
  passengerId: z.string().min(1, 'Passenger ID is required'),
  slotId: z.string().min(1, 'Slot ID is required'),
});

const reservationIdSchema = z.string().min(1, 'Reservation ID is required');

@ApiTags('Reservations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(
    private readonly createReservationUseCase: CreateReservationUseCase,
    private readonly confirmReservationUseCase: ConfirmReservationUseCase,
    private readonly checkInReservationUseCase: CheckInReservationUseCase,
    private readonly cancelReservationUseCase: CancelReservationUseCase,
  ) {}

  private parseReservationId(id: string): string {
    const parsed = reservationIdSchema.safeParse(id);
    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: parsed.error.issues.map((issue) => ({
          field: 'id',
          message: issue.message,
        })),
      });
    }
    return parsed.data;
  }

  @Post()
  @Roles('ADMIN', 'AGENT')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new reservation with PENDING status' })
  @ApiBody({
    schema: {
      type: 'object',
      required: ['passengerId', 'slotId'],
      properties: {
        passengerId: { type: 'string', example: 'passenger-carlos' },
        slotId: { type: 'string', example: 'slot-gate-02' },
      },
    },
  })
  @ApiResponse({ status: 201, description: 'Reservation created as PENDING' })
  @ApiResponse({ status: 400, description: 'Validation error' })
  @ApiResponse({ status: 403, description: 'Forbidden for VIEWER role' })
  @ApiResponse({ status: 404, description: 'Slot or passenger not found' })
  @ApiResponse({ status: 409, description: 'Slot is already occupied' })
  async create(@Body() body: unknown) {
    const parsed = createReservationBodySchema.safeParse(body);

    if (!parsed.success) {
      throw new BadRequestException({
        message: 'Validation failed',
        errors: parsed.error.issues.map((issue) => ({
          field: issue.path.join('.'),
          message: issue.message,
        })),
      });
    }

    const result = await this.createReservationUseCase.execute(parsed.data);

    if (result.isLeft()) {
      const error = result.value;

      if (
        error instanceof SlotNotFoundError ||
        error instanceof PassengerNotFoundError
      ) {
        throw new NotFoundException(error.message);
      }

      if (error instanceof SlotNotAvailableError) {
        throw new ConflictException(error.message);
      }

      throw error;
    }

    return {
      reservation: ReservationPresenter.toHTTP(result.value.reservation),
    };
  }

  @Patch(':id/confirm')
  @Roles('ADMIN', 'AGENT')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Confirm a PENDING reservation' })
  @ApiParam({ name: 'id', example: 'res-pending-01' })
  @ApiResponse({ status: 200, description: 'Reservation confirmed' })
  @ApiResponse({ status: 403, description: 'Forbidden for VIEWER role' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  @ApiResponse({
    status: 409,
    description: 'Slot already occupied or reservation status changed concurrently',
  })
  async confirm(@Param('id') id: string) {
    const reservationId = this.parseReservationId(id);
    const result = await this.confirmReservationUseCase.execute({
      reservationId,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof ReservationNotFoundError) {
        throw new NotFoundException(error.message);
      }

      if (
        error instanceof SlotNotAvailableError ||
        error instanceof InvalidReservationStatusError
      ) {
        throw new ConflictException(error.message);
      }

      throw error;
    }

    return {
      reservation: ReservationPresenter.toHTTP(result.value.reservation),
    };
  }

  @Patch(':id/checkin')
  @Roles('ADMIN', 'AGENT')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check in a CONFIRMED reservation' })
  @ApiParam({ name: 'id', example: 'res-confirmed-01' })
  @ApiResponse({ status: 200, description: 'Reservation checked in' })
  @ApiResponse({ status: 403, description: 'Forbidden for VIEWER role' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  @ApiResponse({ status: 409, description: 'Invalid reservation status' })
  async checkIn(@Param('id') id: string) {
    const reservationId = this.parseReservationId(id);
    const result = await this.checkInReservationUseCase.execute({
      reservationId,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof ReservationNotFoundError) {
        throw new NotFoundException(error.message);
      }

      if (error instanceof InvalidReservationStatusError) {
        throw new ConflictException(error.message);
      }

      throw error;
    }

    return {
      reservation: ReservationPresenter.toHTTP(result.value.reservation),
    };
  }

  @Delete(':id')
  @Roles('ADMIN', 'AGENT')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Cancel a PENDING or CONFIRMED reservation (at least 4h before scheduled time)',
  })
  @ApiParam({ name: 'id', example: 'res-pending-01' })
  @ApiResponse({ status: 200, description: 'Reservation cancelled' })
  @ApiResponse({ status: 403, description: 'Forbidden for VIEWER role' })
  @ApiResponse({ status: 404, description: 'Reservation not found' })
  @ApiResponse({ status: 409, description: 'Invalid reservation status' })
  @ApiResponse({ status: 422, description: 'Cancellation window expired (< 4h)' })
  async cancel(@Param('id') id: string) {
    const reservationId = this.parseReservationId(id);
    const result = await this.cancelReservationUseCase.execute({
      reservationId,
    });

    if (result.isLeft()) {
      const error = result.value;

      if (error instanceof ReservationNotFoundError) {
        throw new NotFoundException(error.message);
      }

      if (error instanceof InvalidReservationStatusError) {
        throw new ConflictException(error.message);
      }

      if (error instanceof CancellationWindowExpiredError) {
        throw new UnprocessableEntityException(error.message);
      }

      throw error;
    }

    return {
      reservation: ReservationPresenter.toHTTP(result.value.reservation),
    };
  }
}
