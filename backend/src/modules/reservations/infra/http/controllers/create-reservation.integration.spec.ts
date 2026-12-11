import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../../../../../app.module.js';
import { PrismaService } from '../../database/prisma/prisma.service.js';

describe('POST /reservations (Integration)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let baseUrl: string;
  let agentToken: string;
  let viewerToken: string;
  const createdReservationIds: string[] = [];

  async function login(email: string, password: string): Promise<string> {
    const response = await fetch(`${baseUrl}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const body = (await response.json()) as { accessToken: string };
    return body.accessToken;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    await app.listen(0);
    baseUrl = await app.getUrl();
    prisma = app.get(PrismaService);

    agentToken = await login('raquell@apex.aero', 'apex1234');
    viewerToken = await login('luiz@apex.aero', 'apex1234');
  });

  afterAll(async () => {
    if (createdReservationIds.length > 0) {
      await prisma.reservation.deleteMany({
        where: { id: { in: createdReservationIds } },
      });
    }
    await app.close();
  });

  it('should create a reservation as PENDING in SQLite when authenticated as AGENT', async () => {
    const response = await fetch(`${baseUrl}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${agentToken}`,
      },
      body: JSON.stringify({
        passengerId: 'passenger-carlos',
        slotId: 'slot-gate-02',
      }),
    });

    expect(response.status).toBe(201);

    const body = (await response.json()) as {
      reservation: {
        id: string;
        status: string;
        passengerId: string;
        slotId: string;
      };
    };

    createdReservationIds.push(body.reservation.id);

    expect(body.reservation.status).toBe('PENDING');
    expect(body.reservation.passengerId).toBe('passenger-carlos');
    expect(body.reservation.slotId).toBe('slot-gate-02');

    const persisted = await prisma.reservation.findUnique({
      where: { id: body.reservation.id },
    });
    expect(persisted).not.toBeNull();
    expect(persisted?.status).toBe('PENDING');
  });

  it('should return 409 Conflict when trying to reserve an already occupied slot', async () => {
    const response = await fetch(`${baseUrl}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${agentToken}`,
      },
      body: JSON.stringify({
        passengerId: 'passenger-carlos',
        slotId: 'slot-hangar-01',
      }),
    });

    expect(response.status).toBe(409);
  });

  it('should return 403 Forbidden when authenticated as VIEWER', async () => {
    const response = await fetch(`${baseUrl}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${viewerToken}`,
      },
      body: JSON.stringify({
        passengerId: 'passenger-carlos',
        slotId: 'slot-gate-02',
      }),
    });

    expect(response.status).toBe(403);
  });

  it('should return 400 with field errors when payload fails Zod validation', async () => {
    const response = await fetch(`${baseUrl}/reservations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${agentToken}`,
      },
      body: JSON.stringify({
        passengerId: '',
      }),
    });

    expect(response.status).toBe(400);

    const body = (await response.json()) as {
      errors: Array<{ field: string; message: string }>;
    };
    expect(body.errors.some((err) => err.field === 'passengerId')).toBe(true);
    expect(body.errors.some((err) => err.field === 'slotId')).toBe(true);
  });
});
