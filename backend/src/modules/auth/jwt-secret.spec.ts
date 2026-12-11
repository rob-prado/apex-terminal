import { afterEach, describe, expect, it } from 'vitest';
import { getJwtSecret } from './jwt-secret.js';

describe('getJwtSecret', () => {
  const originalSecret = process.env.JWT_SECRET;

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = originalSecret;
    }
  });

  it('should return trimmed JWT_SECRET when configured', () => {
    process.env.JWT_SECRET = '  custom-secret-value  ';
    expect(getJwtSecret()).toBe('custom-secret-value');
  });

  it('should throw when JWT_SECRET is missing or blank', () => {
    delete process.env.JWT_SECRET;
    expect(() => getJwtSecret()).toThrow(
      'JWT_SECRET environment variable is required',
    );

    process.env.JWT_SECRET = '   ';
    expect(() => getJwtSecret()).toThrow(
      'JWT_SECRET environment variable is required',
    );
  });
});
