import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { RolesGuard } from './roles.guard.js';

function createMockContext(role?: Role): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({
        user: role ? { userId: 'user-1', role } : undefined,
      }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  it('should deny access when user has VIEWER role on AGENT/ADMIN route', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(['ADMIN', 'AGENT']),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    const allowed = guard.canActivate(createMockContext('VIEWER'));

    expect(allowed).toBe(false);
  });

  it('should allow access when user has AGENT or ADMIN role', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(['ADMIN', 'AGENT']),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(createMockContext('AGENT'))).toBe(true);
    expect(guard.canActivate(createMockContext('ADMIN'))).toBe(true);
  });

  it('should allow access when route has no role restrictions', () => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue(undefined),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);

    expect(guard.canActivate(createMockContext('VIEWER'))).toBe(true);
  });
});
