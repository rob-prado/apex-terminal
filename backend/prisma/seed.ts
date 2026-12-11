import { PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

function getTomorrowDateSaoPaulo(): string {
  const saoPauloOffsetMs = -3 * 60 * 60 * 1000;
  const tomorrowSaoPaulo = new Date(
    Date.now() + saoPauloOffsetMs + 24 * 60 * 60 * 1000,
  );
  return tomorrowSaoPaulo.toISOString().slice(0, 10);
}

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

  const tomorrowDate = getTomorrowDateSaoPaulo();
  const primaryStart = new Date(`${tomorrowDate}T15:00:00.000-03:00`);
  const primaryEnd = new Date(`${tomorrowDate}T17:00:00.000-03:00`);
  const lateStart = new Date(`${tomorrowDate}T18:00:00.000-03:00`);
  const lateEnd = new Date(`${tomorrowDate}T19:00:00.000-03:00`);

  const imminentStart = new Date(Date.now() + 2 * 60 * 60 * 1000);
  imminentStart.setSeconds(0, 0);
  const imminentEnd = new Date(imminentStart.getTime() + 60 * 60 * 1000);

  await prisma.slot.upsert({
    where: { id: 'slot-vip-alpha' },
    update: { startsAt: primaryStart, endsAt: primaryEnd },
    create: {
      id: 'slot-vip-alpha',
      name: 'Sala VIP Alpha',
      type: 'VIP_LOUNGE',
      startsAt: primaryStart,
      endsAt: primaryEnd,
    },
  });

  await prisma.slot.upsert({
    where: { id: 'slot-hangar-01' },
    update: { startsAt: primaryStart, endsAt: primaryEnd },
    create: {
      id: 'slot-hangar-01',
      name: 'Hangar 01',
      type: 'HANGAR',
      startsAt: primaryStart,
      endsAt: primaryEnd,
    },
  });

  await prisma.slot.upsert({
    where: { id: 'slot-gate-02' },
    update: { startsAt: lateStart, endsAt: lateEnd },
    create: {
      id: 'slot-gate-02',
      name: 'Gate 02',
      type: 'GATE',
      startsAt: lateStart,
      endsAt: lateEnd,
    },
  });

  await prisma.slot.upsert({
    where: { id: 'slot-vip-imminent' },
    update: { startsAt: imminentStart, endsAt: imminentEnd },
    create: {
      id: 'slot-vip-imminent',
      name: 'Sala VIP Express',
      type: 'VIP_LOUNGE',
      startsAt: imminentStart,
      endsAt: imminentEnd,
    },
  });

  await prisma.reservation.upsert({
    where: { id: 'res-pending-01' },
    update: { scheduledAt: primaryStart, status: 'PENDING' },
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
    update: { scheduledAt: primaryStart, status: 'PENDING' },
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
    update: { scheduledAt: primaryStart, status: 'CONFIRMED' },
    create: {
      id: 'res-confirmed-01',
      passengerId: 'passenger-helena',
      slotId: 'slot-hangar-01',
      scheduledAt: primaryStart,
      status: 'CONFIRMED',
    },
  });

  await prisma.reservation.upsert({
    where: { id: 'res-imminent-01' },
    update: { scheduledAt: imminentStart, status: 'CONFIRMED' },
    create: {
      id: 'res-imminent-01',
      passengerId: 'passenger-carlos',
      slotId: 'slot-vip-imminent',
      scheduledAt: imminentStart,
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
