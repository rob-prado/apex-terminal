import { describe, expect, it } from 'vitest';
import { Passenger } from './passenger.js';

describe('Passenger', () => {
  it('should create a passenger with generated id and properties', () => {
    const passenger = Passenger.create({
      name: 'Helena Vasconcelos',
      email: 'helena@executive.aero',
      vipTier: 'PLATINUM',
    });

    expect(passenger.id).toBeTruthy();
    expect(passenger.name).toBe('Helena Vasconcelos');
    expect(passenger.email).toBe('helena@executive.aero');
    expect(passenger.vipTier).toBe('PLATINUM');
  });

  it('should preserve an existing id and allow optional vipTier', () => {
    const passenger = Passenger.create(
      {
        name: 'Carlos Mendes',
        email: 'carlos@crew.aero',
      },
      'passenger-fixed-id',
    );

    expect(passenger.id).toBe('passenger-fixed-id');
    expect(passenger.vipTier).toBeUndefined();
  });
});
