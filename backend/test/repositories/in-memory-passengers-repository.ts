import { Passenger } from '../../src/modules/reservations/domain/entities/passenger.js';
import { PassengersRepository } from '../../src/modules/reservations/domain/repositories/passengers-repository.js';

export class InMemoryPassengersRepository implements PassengersRepository {
  public items: Passenger[] = [];

  async findById(id: string): Promise<Passenger | null> {
    return this.items.find((item) => item.id === id) ?? null;
  }
}
