import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaService } from '../prisma.service.js';
import { PrismaPassengersRepository } from './prisma-passengers-repository.js';
import { PrismaSlotsRepository } from './prisma-slots-repository.js';

describe('PrismaSlotsRepository & PrismaPassengersRepository (SQLite)', () => {
  const prisma = new PrismaService();
  const slotsRepository = new PrismaSlotsRepository(prisma);
  const passengersRepository = new PrismaPassengersRepository(prisma);

  beforeAll(async () => {
    await prisma.$connect();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('should find a seeded slot by id and return null when not found', async () => {
    const slot = await slotsRepository.findById('slot-vip-alpha');
    const missing = await slotsRepository.findById('slot-does-not-exist');

    expect(slot).not.toBeNull();
    expect(slot?.name).toBe('Sala VIP Alpha');
    expect(slot?.type).toBe('VIP_LOUNGE');
    expect(missing).toBeNull();
  });

  it('should find seeded passengers by id normalizing optional vipTier', async () => {
    const vipPassenger = await passengersRepository.findById('passenger-helena');
    const standardPassenger =
      await passengersRepository.findById('passenger-carlos');
    const missing = await passengersRepository.findById(
      'passenger-does-not-exist',
    );

    expect(vipPassenger?.name).toBe('Helena Vasconcelos');
    expect(vipPassenger?.vipTier).toBe('PLATINUM');
    expect(standardPassenger?.name).toBe('Carlos Mendes');
    expect(standardPassenger?.vipTier).toBeUndefined();
    expect(missing).toBeNull();
  });
});
