import { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../../../../../app.module.js';

function toSaoPauloDate(isoDate: string): string {
  const saoPauloOffsetMs = -3 * 60 * 60 * 1000;
  const local = new Date(new Date(isoDate).getTime() + saoPauloOffsetMs);
  return local.toISOString().slice(0, 10);
}

describe('Read endpoints & cancellation window: GET /reservations, GET /reservations/:id, GET /slots, GET /passengers', () => {
  let app: INestApplication;
  let baseUrl: string;
  let viewerToken: string;
  let agentToken: string;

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

    viewerToken = await login('luiz@apex.aero', 'apex1234');
    agentToken = await login('raquell@apex.aero', 'apex1234');
  });

  afterAll(async () => {
    await app.close();
  });

  it('should return reservation details by id, filter by its Sao Paulo date, and return 404 when not found', async () => {
    const foundResponse = await fetch(
      `${baseUrl}/reservations/res-pending-01`,
      {
        headers: { Authorization: `Bearer ${viewerToken}` },
      },
    );
    expect(foundResponse.status).toBe(200);

    const foundBody = (await foundResponse.json()) as {
      reservation: {
        id: string;
        scheduledAt: string;
        passenger: { name: string };
        slot: { name: string };
      };
    };
    expect(foundBody.reservation.id).toBe('res-pending-01');
    expect(foundBody.reservation.passenger.name).toBe('Helena Vasconcelos');
    expect(foundBody.reservation.slot.name).toBe('Sala VIP Alpha');

    const seededDate = toSaoPauloDate(foundBody.reservation.scheduledAt);

    const listResponse = await fetch(
      `${baseUrl}/reservations?status=PENDING&slotId=slot-vip-alpha&date=${seededDate}&page=1&pageSize=1`,
      {
        headers: { Authorization: `Bearer ${viewerToken}` },
      },
    );
    expect(listResponse.status).toBe(200);

    const listBody = (await listResponse.json()) as {
      reservations: Array<{
        id: string;
        status: string;
        passenger: { name: string };
        slot: { name: string };
      }>;
      meta: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
      };
    };

    expect(listBody.reservations).toHaveLength(1);
    expect(listBody.reservations[0].status).toBe('PENDING');
    expect(listBody.reservations[0].slot.name).toBe('Sala VIP Alpha');
    expect(listBody.meta.page).toBe(1);
    expect(listBody.meta.pageSize).toBe(1);
    expect(listBody.meta.total).toBeGreaterThanOrEqual(2);
    expect(listBody.meta.totalPages).toBeGreaterThanOrEqual(2);

    const missingResponse = await fetch(
      `${baseUrl}/reservations/non-existent-res`,
      {
        headers: { Authorization: `Bearer ${viewerToken}` },
      },
    );
    expect(missingResponse.status).toBe(404);
  });

  it('should return 400 with field errors when query params fail Zod validation', async () => {
    const response = await fetch(
      `${baseUrl}/reservations?status=UNKNOWN&date=invalid-date`,
      {
        headers: { Authorization: `Bearer ${viewerToken}` },
      },
    );

    expect(response.status).toBe(400);

    const body = (await response.json()) as {
      errors: Array<{ field: string; message: string }>;
    };
    expect(body.errors.some((err) => err.field === 'status')).toBe(true);
    expect(body.errors.some((err) => err.field === 'date')).toBe(true);
  });

  it('should allow VIEWER to list upcoming slots but forbid VIEWER from listing passengers', async () => {
    const [slotsRes, viewerPassengersRes, agentPassengersRes] =
      await Promise.all([
        fetch(`${baseUrl}/slots`, {
          headers: { Authorization: `Bearer ${viewerToken}` },
        }),
        fetch(`${baseUrl}/passengers`, {
          headers: { Authorization: `Bearer ${viewerToken}` },
        }),
        fetch(`${baseUrl}/passengers`, {
          headers: { Authorization: `Bearer ${agentToken}` },
        }),
      ]);

    expect(slotsRes.status).toBe(200);
    expect(viewerPassengersRes.status).toBe(403);
    expect(agentPassengersRes.status).toBe(200);

    const slotsBody = (await slotsRes.json()) as {
      slots: Array<{ id: string; isAvailable: boolean }>;
    };
    const passengersBody = (await agentPassengersRes.json()) as {
      passengers: Array<{ id: string; name: string }>;
    };

    expect(slotsBody.slots.length).toBeGreaterThanOrEqual(4);
    expect(passengersBody.passengers.length).toBeGreaterThanOrEqual(2);
  });

  it('should reject cancellation with 422 when reservation is within 4 hours of scheduledAt', async () => {
    const response = await fetch(
      `${baseUrl}/reservations/res-imminent-01`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${agentToken}` },
      },
    );

    expect(response.status).toBe(422);
  });
});
