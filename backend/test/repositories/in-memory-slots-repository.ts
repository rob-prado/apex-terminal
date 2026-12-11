import { Slot } from '../../src/modules/reservations/domain/entities/slot.js';
import { SlotsRepository } from '../../src/modules/reservations/domain/repositories/slots-repository.js';

export class InMemorySlotsRepository implements SlotsRepository {
  public items: Slot[] = [];

  async findById(id: string): Promise<Slot | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }
}
