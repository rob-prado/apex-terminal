import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import {
  Reservation,
  ReservationStatus,
} from '../../../../domain/entities/reservation.js';
import { SlotNotAvailableError } from '../../../../domain/errors/slot-not-available-error.js';
import { ReservationsRepository } from '../../../../domain/repositories/reservations-repository.js';
import { PrismaReservationMapper } from '../mappers/prisma-reservation-mapper.js';
import { PrismaService } from '../prisma.service.js';

const OCCUPIED_STATUSES: ReservationStatus[] = [
  'CONFIRMED',
  'CHECKED_IN',
  'COMPLETED',
];

@Injectable()
export class PrismaReservationsRepository implements ReservationsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(reservation: Reservation): Promise<void> {
    await this.prisma.reservation.create({
      data: PrismaReservationMapper.toPrisma(reservation),
    });
  }

  async findById(id: string): Promise<Reservation | null> {
    const raw = await this.prisma.reservation.findUnique({
      where: { id },
    });

    if (!raw) {
      return null;
    }

    return PrismaReservationMapper.toDomain(raw);
  }

  async saveWithExpectedStatus(
    reservation: Reservation,
    expectedStatuses: ReservationStatus[],
  ): Promise<boolean> {
    try {
      const result = await this.prisma.reservation.updateMany({
        where: {
          id: reservation.id,
          status: { in: expectedStatuses },
        },
        data: {
          status: reservation.status,
        },
      });

      return result.count > 0;
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new SlotNotAvailableError();
      }

      throw error;
    }
  }

  async isSlotOccupied(slotId: string): Promise<boolean> {
    const count = await this.prisma.reservation.count({
      where: {
        slotId,
        status: { in: OCCUPIED_STATUSES },
      },
    });

    return count > 0;
  }
}
