import { Slot as PrismaSlot } from '@prisma/client';
import { Slot, SlotType } from '../../../../domain/entities/slot.js';

export class PrismaSlotMapper {
  static toDomain(raw: PrismaSlot): Slot {
    return Slot.create(
      {
        name: raw.name,
        type: raw.type as SlotType,
        startsAt: raw.startsAt,
        endsAt: raw.endsAt,
      },
      raw.id,
    );
  }
}
