import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  HttpCode,
  HttpStatus,
  NotFoundException,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { z } from 'zod';
import { Roles } from '../../../../auth/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../../../auth/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../../../auth/guards/roles.guard.js';
import { PassengerNotFoundError } from '../../../domain/errors/passenger-not-found-error.js';
import { SlotNotAvailableError } from '../../../domain/errors/slot-not-available-error.js';
import { SlotNotFoundError } from '../../../domain/errors/slot-not-found-error.js';
import { CreateReservationUseCase } from '../../../domain/use-cases/create-reservation.js';
import { ReservationPresenter } from '../presenters/reservation-presenter.js';

const createReservationBodySchema = z.object({
  passengerId: z.string().min(1, 'Passenger ID is required'),
  slotId: z.string().min(1, 'Slot ID is required'),
});

@ApiTags('Reservations')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('reservations')
export class ReservationsController {
  constructor(
    private readonly createReservationUseCase: CreateReservationUseCase,
  ) {}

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
}
