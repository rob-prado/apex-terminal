import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { AppModule } from '../../../../../app.module.js';
import { DomainEventDispatcher } from '../../../domain/events/domain-event-dispatcher.js';
import { PrismaService } from '../../database/prisma/prisma.service.js';

describe('Reservation state transitions & SQLite concurrency (Integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let eventDispatcher: DomainEventDispatcher;
  let baseUrl: string;
  let agentToken: string;
  let viewerToken: string;

  const futureStart = new Date('2026-12-28T18:00:00.000Z');
  const futureEnd = new Date('2026-12-28T20:00:00.000Z');

  async function login(email: string, password: string): Promise<string> {
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const body = (await response.json()) as { accessToken: string };
    return body.accessToken;
  }

  async function cleanupTestData(): Promise<void> {
    await prisma.reservation.deleteMany({
      where: { id: { startsWith: 'test-conc-' } },
    });
    await prisma.slot.deleteMany({
      where: { id: { startsWith: 'test-conc-' } },
    });
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.listen(0);
    baseUrl = await app.getUrl();
    prisma = app.get(PrismaService);
    eventDispatcher = app.get(DomainEventDispatcher);

    agentToken = await login('raquell@apex.aero', 'apex1234');
    viewerToken = await login('luiz@apex.aero', 'apex1234');
  });

  beforeEach(async () => {
    vi.restoreAllMocks();
    await cleanupTestData();

    await prisma.slot.create({
      data: {
        id: 'test-conc-slot-1',
        name: 'Concurrency Lounge',
        type: 'VIP_LOUNGE',
        startsAt: futureStart,
        endsAt: futureEnd,
      },
    });
  });

  afterAll(async () => {
    await cleanupTestData();
    await app.close();
  });

  it('should allow only one confirmation when two PENDING reservations compete for the same slot', async () => {
    const dispatchSpy = vi
      .spyOn(eventDispatcher, 'dispatch')
      .mockImplementation(() => undefined);

    await prisma.reservation.createMany({
      data: [
        {
          id: 'test-conc-res-a',
          passengerId: 'passenger-helena',
          slotId: 'test-conc-slot-1',
          scheduledAt: futureStart,
          status: 'PENDING',
        },
        {
          id: 'test-conc-res-b',
          passengerId: 'passenger-carlos',
          slotId: 'test-conc-slot-1',
          scheduledAt: futureStart,
          status: 'PENDING',
        },
      ],
    });

    const [resA, resB] = await Promise.all([
      fetch(`${baseUrl}/reservations/test-conc-res-a/confirm`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${agentToken}` },
      }),
      fetch(`${baseUrl}/reservations/test-conc-res-b/confirm`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${agentToken}` },
      }),
    ]);

    const statuses = [resA.status, resB.status].sort();
    expect(statuses).toEqual([200, 409]);
    expect(dispatchSpy).toHaveBeenCalledTimes(1);
  });

  it('should allow only one confirmation and dispatch one event when two requests confirm the same reservation concurrently', async () => {
    const dispatchSpy = vi
      .spyOn(eventDispatcher, 'dispatch')
      .mockImplementation(() => undefined);

    await prisma.reservation.create({
      data: {
        id: 'test-conc-res-same',
        passengerId: 'passenger-helena',
        slotId: 'test-conc-slot-1',
        scheduledAt: futureStart,
        status: 'PENDING',
      },
    });

    const [attempt1, attempt2] = await Promise.all([
      fetch(`${baseUrl}/reservations/test-conc-res-same/confirm`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${agentToken}` },
      }),
      fetch(`${baseUrl}/reservations/test-conc-res-same/confirm`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${agentToken}` },
      }),
    ]);

    const statuses = [attempt1.status, attempt2.status].sort();
    expect(statuses).toEqual([200, 409]);
    expect(dispatchSpy).toHaveBeenCalledTimes(1);
  });

  it('should check in a CONFIRMED reservation and keep the slot occupied against other PENDING reservations', async () => {
    await prisma.reservation.createMany({
      data: [
        {
          id: 'test-conc-res-confirmed',
          passengerId: 'passenger-helena',
          slotId: 'test-conc-slot-1',
          scheduledAt: futureStart,
          status: 'CONFIRMED',
        },
        {
          id: 'test-conc-res-other-pending',
          passengerId: 'passenger-carlos',
          slotId: 'test-conc-slot-1',
          scheduledAt: futureStart,
          status: 'PENDING',
        },
      ],
    });

    const checkinResponse = await fetch(
      `${baseUrl}/reservations/test-conc-res-confirmed/checkin`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${agentToken}` },
      },
    );
    expect(checkinResponse.status).toBe(200);

    const checkinBody = (await checkinResponse.json()) as {
      reservation: { status: string };
    };
    expect(checkinBody.reservation.status).toBe('CHECKED_IN');

    const conflictConfirm = await fetch(
      `${baseUrl}/reservations/test-conc-res-other-pending/confirm`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${agentToken}` },
      },
    );
    expect(conflictConfirm.status).toBe(409);
  });

  it('should cancel a reservation when scheduled at least 4 hours in the future and reject VIEWER role', async () => {
    await prisma.reservation.create({
      data: {
        id: 'test-conc-res-cancel',
        passengerId: 'passenger-helena',
        slotId: 'test-conc-slot-1',
        scheduledAt: futureStart,
        status: 'PENDING',
      },
    });

    const forbiddenResponse = await fetch(
      `${baseUrl}/reservations/test-conc-res-cancel`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${viewerToken}` },
      },
    );
    expect(forbiddenResponse.status).toBe(403);

    const cancelResponse = await fetch(
      `${baseUrl}/reservations/test-conc-res-cancel`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${agentToken}` },
      },
    );
    expect(cancelResponse.status).toBe(200);

    const cancelBody = (await cancelResponse.json()) as {
      reservation: { status: string };
    };
    expect(cancelBody.reservation.status).toBe('CANCELLED');
  });
});
