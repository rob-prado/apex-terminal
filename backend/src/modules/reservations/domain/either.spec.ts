import { describe, expect, it } from 'vitest';
import { left, right } from './either.js';

describe('Either', () => {
  it('should create a Left result representing an error', () => {
    const result = left('failure');

    expect(result.isLeft()).toBe(true);
    expect(result.isRight()).toBe(false);
    expect(result.value).toBe('failure');
  });

  it('should create a Right result representing success', () => {
    const result = right({ id: 'res-1' });

    expect(result.isRight()).toBe(true);
    expect(result.isLeft()).toBe(false);
    expect(result.value).toEqual({ id: 'res-1' });
  });
});
