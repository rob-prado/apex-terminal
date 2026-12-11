import 'server-only';
import { cache } from 'react';
import { cookies } from 'next/headers';
import {
  decodeJwtPayload,
  SESSION_COOKIE_NAME,
  SessionPayload,
} from './auth-token';

const DEFAULT_MAX_AGE_SECONDS = 60 * 60 * 24;

export interface ActiveSession extends SessionPayload {
  token: string;
}

export const getSession = cache(async (): Promise<ActiveSession | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

  if (!token) {
    return null;
  }

  const payload = decodeJwtPayload(token);
  if (!payload) {
    return null;
  }

  return {
    token,
    ...payload,
  };
});

export async function setSessionCookie(token: string): Promise<void> {
  const cookieStore = await cookies();
  const payload = decodeJwtPayload(token);
  const nowInSeconds = Math.floor(Date.now() / 1000);
  const maxAge =
    payload?.exp && payload.exp > nowInSeconds
      ? payload.exp - nowInSeconds
      : DEFAULT_MAX_AGE_SECONDS;

  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    secure: process.env.SESSION_COOKIE_SECURE === 'true',
    maxAge,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}
