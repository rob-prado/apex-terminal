import { describe, expect, it } from 'vitest';
import { Slot } from './slot.js';

describe('Slot', () => {
  it('should create a slot with generated id and resource properties', () => {
    const startsAt = new Date('2026-12-15T14:00:00Z');
    const endsAt = new Date('2026-12-15T16:00:00Z');

    const slot = Slot.create({
      name: 'Sala VIP Alpha',
      type: 'VIP_LOUNGE',
      startsAt,
      endsAt,
    });

    expect(slot.id).toBeTruthy();
    expect(slot.name).toBe('Sala VIP Alpha');
    expect(slot.type).toBe('VIP_LOUNGE');
    expect(slot.startsAt).toEqual(startsAt);
    expect(slot.endsAt).toEqual(endsAt);
  });

  it('should preserve an existing id when provided', () => {
    const slot = Slot.create(
      {
        name: 'Hangar 02',
        type: 'HANGAR',
        startsAt: new Date('2026-12-15T14:00:00Z'),
        endsAt: new Date('2026-12-15T18:00:00Z'),
      },
      'slot-fixed-id',
    );

    expect(slot.id).toBe('slot-fixed-id');
  });
});
