import { Logger } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';
import { ReservationConfirmedEvent } from '../../domain/events/reservation-confirmed-event.js';
import { ConsoleDomainEventDispatcher } from './console-domain-event-dispatcher.js';

describe('ConsoleDomainEventDispatcher', () => {
  it('should log dispatched ReservationConfirmedEvent with payload', () => {
    const logSpy = vi
      .spyOn(Logger.prototype, 'log')
      .mockImplementation(() => undefined);
    const dispatcher = new ConsoleDomainEventDispatcher();

    const event = new ReservationConfirmedEvent({
      reservationId: 'res-event-1',
      slotId: 'slot-1',
      passengerId: 'passenger-1',
    });

    dispatcher.dispatch(event);

    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining('ReservationConfirmedEvent dispatched'),
    );
    expect(logSpy).toHaveBeenCalledWith(
      expect.stringContaining('"reservationId":"res-event-1"'),
    );

    logSpy.mockRestore();
  });
});
