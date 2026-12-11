import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const passwordHash = await hash('apex1234', 8);

  await prisma.user.upsert({
    where: { email: 'robert@apex.aero' },
    update: {},
    create: {
      name: 'Robert',
      email: 'robert@apex.aero',
      passwordHash,
      role: 'ADMIN',
    },
  });

  await prisma.user.upsert({
    where: { email: 'raquell@apex.aero' },
    update: {},
    create: {
      name: 'Raquell',
      email: 'raquell@apex.aero',
      passwordHash,
      role: 'AGENT',
    },
  });

  await prisma.user.upsert({
    where: { email: 'luiz@apex.aero' },
    update: {},
    create: {
      name: 'Luiz',
      email: 'luiz@apex.aero',
      passwordHash,
      role: 'VIEWER',
    },
  });

  await prisma.user.upsert({
    where: { email: 'flavia@apex.aero' },
    update: {},
    create: {
      name: 'Flavia',
      email: 'flavia@apex.aero',
      passwordHash,
      role: 'AGENT',
    },
  });

  await prisma.passenger.upsert({
    where: { email: 'helena@executive.aero' },
    update: {},
    create: {
      id: 'passenger-helena',
      name: 'Helena Vasconcelos',
      email: 'helena@executive.aero',
      vipTier: 'PLATINUM',
    },
  });

  await prisma.passenger.upsert({
    where: { email: 'carlos@crew.aero' },
    update: {},
    create: {
      id: 'passenger-carlos',
      name: 'Carlos Mendes',
      email: 'carlos@crew.aero',
    },
  });

  const tomorrowStart = new Date(Date.now() + 24 * 60 * 60 * 1000);
  tomorrowStart.setMinutes(0, 0, 0);
  const tomorrowEnd = new Date(tomorrowStart.getTime() + 2 * 60 * 60 * 1000);

  await prisma.slot.upsert({
    where: {
      type_name_startsAt: {
        type: 'VIP_LOUNGE',
        name: 'Sala VIP Alpha',
        startsAt: tomorrowStart,
      },
    },
    update: {},
    create: {
      id: 'slot-vip-alpha',
      name: 'Sala VIP Alpha',
      type: 'VIP_LOUNGE',
      startsAt: tomorrowStart,
      endsAt: tomorrowEnd,
    },
  });

  await prisma.slot.upsert({
    where: {
      type_name_startsAt: {
        type: 'HANGAR',
        name: 'Hangar 01',
        startsAt: tomorrowStart,
      },
    },
    update: {},
    create: {
      id: 'slot-hangar-01',
      name: 'Hangar 01',
      type: 'HANGAR',
      startsAt: tomorrowStart,
      endsAt: tomorrowEnd,
    },
  });
}

main()
  .finally(async () => {
    await prisma.$disconnect();
  });
