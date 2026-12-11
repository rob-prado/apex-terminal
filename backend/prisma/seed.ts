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

  const primaryStart = new Date('2026-12-20T18:00:00.000Z');
  const primaryEnd = new Date('2026-12-20T20:00:00.000Z');
  const lateStart = new Date('2026-12-20T21:00:00.000Z');
  const lateEnd = new Date('2026-12-20T22:00:00.000Z');

  await prisma.slot.upsert({
    where: {
      type_name_startsAt: {
        type: 'VIP_LOUNGE',
        name: 'Sala VIP Alpha',
        startsAt: primaryStart,
      },
    },
    update: {},
    create: {
      id: 'slot-vip-alpha',
      name: 'Sala VIP Alpha',
      type: 'VIP_LOUNGE',
      startsAt: primaryStart,
      endsAt: primaryEnd,
    },
  });

  await prisma.slot.upsert({
    where: {
      type_name_startsAt: {
        type: 'HANGAR',
        name: 'Hangar 01',
        startsAt: primaryStart,
      },
    },
    update: {},
    create: {
      id: 'slot-hangar-01',
      name: 'Hangar 01',
      type: 'HANGAR',
      startsAt: primaryStart,
      endsAt: primaryEnd,
    },
  });

  await prisma.slot.upsert({
    where: {
      type_name_startsAt: {
        type: 'GATE',
        name: 'Gate 02',
        startsAt: lateStart,
      },
    },
    update: {},
    create: {
      id: 'slot-gate-02',
      name: 'Gate 02',
      type: 'GATE',
      startsAt: lateStart,
      endsAt: lateEnd,
    },
  });

  await prisma.reservation.upsert({
    where: { id: 'res-pending-01' },
    update: {},
    create: {
      id: 'res-pending-01',
      passengerId: 'passenger-helena',
      slotId: 'slot-vip-alpha',
      scheduledAt: primaryStart,
      status: 'PENDING',
    },
  });

  await prisma.reservation.upsert({
    where: { id: 'res-pending-02' },
    update: {},
    create: {
      id: 'res-pending-02',
      passengerId: 'passenger-carlos',
      slotId: 'slot-vip-alpha',
      scheduledAt: primaryStart,
      status: 'PENDING',
    },
  });

  await prisma.reservation.upsert({
    where: { id: 'res-confirmed-01' },
    update: {},
    create: {
      id: 'res-confirmed-01',
      passengerId: 'passenger-helena',
      slotId: 'slot-hangar-01',
      scheduledAt: primaryStart,
      status: 'CONFIRMED',
    },
  });
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
