import { Injectable, Logger } from '@nestjs/common';
import { DomainEvent } from '../../domain/events/domain-event.js';
import { DomainEventDispatcher } from '../../domain/events/domain-event-dispatcher.js';

@Injectable()
export class ConsoleDomainEventDispatcher implements DomainEventDispatcher {
  private readonly logger = new Logger(ConsoleDomainEventDispatcher.name);

  dispatch(event: DomainEvent): void {
    this.logger.log(
      `${event.constructor.name} dispatched at ${event.occurredAt.toISOString()}: ${JSON.stringify(event)}`,
    );
  }
}
