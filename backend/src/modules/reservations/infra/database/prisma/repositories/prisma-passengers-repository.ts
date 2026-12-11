import { Injectable } from '@nestjs/common';
import { Passenger } from '../../../../domain/entities/passenger.js';
import { PassengersRepository } from '../../../../domain/repositories/passengers-repository.js';
import { PrismaPassengerMapper } from '../mappers/prisma-passenger-mapper.js';
import { PrismaService } from '../prisma.service.js';

@Injectable()
export class PrismaPassengersRepository implements PassengersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findById(id: string): Promise<Passenger | null> {
    const raw = await this.prisma.passenger.findUnique({
      where: { id },
    });

    if (!raw) {
      return null;
    }

    return PrismaPassengerMapper.toDomain(raw);
  }
}
