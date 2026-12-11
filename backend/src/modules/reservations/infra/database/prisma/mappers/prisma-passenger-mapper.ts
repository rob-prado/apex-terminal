import { Passenger as PrismaPassenger } from '@prisma/client';
import { Passenger } from '../../../../domain/entities/passenger.js';

export class PrismaPassengerMapper {
  static toDomain(raw: PrismaPassenger): Passenger {
    return Passenger.create(
      {
        name: raw.name,
        email: raw.email,
        vipTier: raw.vipTier ?? undefined,
      },
      raw.id,
    );
  }
}
