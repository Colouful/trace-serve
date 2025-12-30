import { Injectable } from '@nestjs/common';
import { SendService } from '../send/send.service';

@Injectable()
export class BatchService {
  constructor(private readonly sendService: SendService) {}

  async processBatch(events: any[], request: Request) {
    const errors = [];
    let cache = null;

    for (let index = 0; index < events.length; index++) {
      try {
        const event = events[index];
        const result = await this.sendService.sendEvent(event, request);

        if (result && !cache) {
          cache = result.cache;
        }
      } catch (error: any) {
        errors.push({
          index,
          response: {
            message: error.message,
            status: error.status || 500,
          },
        });
      }
    }

    return {
      size: events.length,
      processed: events.length - errors.length,
      errors: errors.length,
      details: errors,
      cache,
    };
  }
}

