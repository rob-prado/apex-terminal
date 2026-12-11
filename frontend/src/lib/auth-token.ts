export const SESSION_COOKIE_NAME = 'apex_token';

export type UserRole = 'ADMIN' | 'AGENT' | 'VIEWER';

export interface SessionPayload {
  userId: string;
  role: UserRole;
  exp?: number;
}

export function decodeJwtPayload(token: string): SessionPayload | null {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }

    const base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      '=',
    );
    const decoded = JSON.parse(atob(padded)) as {
      sub?: string;
      userId?: string;
      role?: UserRole;
      exp?: number;
    };

    if (decoded.exp && decoded.exp * 1000 <= Date.now()) {
      return null;
    }

    const userId = decoded.userId ?? decoded.sub;
    const role = decoded.role;

    if (!userId || !role || !['ADMIN', 'AGENT', 'VIEWER'].includes(role)) {
      return null;
    }

    return {
      userId,
      role,
      exp: decoded.exp,
    };
  } catch {
    return null;
  }
}
