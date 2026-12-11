import { Injectable } from '@nestjs/common';
import { Prisma, ReservationStatus } from '@prisma/client';
import { PrismaService } from '../prisma.service.js';

export interface ListReservationsFilters {
  status?: ReservationStatus;
  date?: string;
  slotId?: string;
  page: number;
  pageSize: number;
}

export type ReservationWithRelations = Prisma.ReservationGetPayload<{
  include: {
    passenger: true;
    slot: true;
  };
}>;

export interface PaginatedReservationsResult {
  items: ReservationWithRelations[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

@Injectable()
export class ReservationsQueryService {
  constructor(private readonly prisma: PrismaService) {}

  async findMany(
    filters: ListReservationsFilters,
  ): Promise<PaginatedReservationsResult> {
    const where: Prisma.ReservationWhereInput = {};

    if (filters.status) {
      where.status = filters.status;
    }

    if (filters.slotId) {
      where.slotId = filters.slotId;
    }

    if (filters.date) {
      const startOfDay = new Date(`${filters.date}T00:00:00.000-03:00`);
      const nextDay = new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000);
      where.scheduledAt = {
        gte: startOfDay,
        lt: nextDay,
      };
    }

    const [items, total] = await Promise.all([
      this.prisma.reservation.findMany({
        where,
        include: {
          passenger: true,
          slot: true,
        },
        orderBy: [{ scheduledAt: 'asc' }, { createdAt: 'desc' }, { id: 'asc' }],
        skip: (filters.page - 1) * filters.pageSize,
        take: filters.pageSize,
      }),
      this.prisma.reservation.count({ where }),
    ]);

    return {
      items,
      total,
      page: filters.page,
      pageSize: filters.pageSize,
      totalPages: Math.max(1, Math.ceil(total / filters.pageSize)),
    };
  }

  async findByIdWithDetails(
    id: string,
  ): Promise<ReservationWithRelations | null> {
    return this.prisma.reservation.findUnique({
      where: { id },
      include: {
        passenger: true,
        slot: true,
      },
    });
  }

  async listSlots() {
    const slots = await this.prisma.slot.findMany({
      where: {
        startsAt: { gte: new Date() },
      },
      include: {
        _count: {
          select: {
            reservations: {
              where: {
                status: { in: ['CONFIRMED', 'CHECKED_IN', 'COMPLETED'] },
              },
            },
          },
        },
      },
      orderBy: [{ startsAt: 'asc' }, { id: 'asc' }],
    });

    return slots.map((slot) => ({
      id: slot.id,
      name: slot.name,
      type: slot.type,
      startsAt: slot.startsAt.toISOString(),
      endsAt: slot.endsAt.toISOString(),
      isAvailable: slot._count.reservations === 0,
    }));
  }

  async listPassengers() {
    const passengers = await this.prisma.passenger.findMany({
      orderBy: { name: 'asc' },
    });

    return passengers.map((passenger) => ({
      id: passenger.id,
      name: passenger.name,
      email: passenger.email,
      vipTier: passenger.vipTier ?? null,
    }));
  }
}
