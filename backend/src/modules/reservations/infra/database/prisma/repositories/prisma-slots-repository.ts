import { Injectable } from '@nestjs/common';
import { Slot } from '../../../../domain/entities/slot.js';
import { SlotsRepository } from '../../../../domain/repositories/slots-repository.js';
import { PrismaSlotMapper } from '../mappers/prisma-slot-mapper.js';
import { PrismaService } from '../prisma.service.js';

@Injectable()
export class PrismaSlotsRepository implements SlotsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Slot | null> {
    const raw = await this.prisma.slot.findUnique({
      where: { id },
    });

    if (!raw) {
      return null;
    }

    return PrismaSlotMapper.toDomain(raw);
  }
}
