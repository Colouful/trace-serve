import { BatchService } from './batch.service';
import { SendEventDto } from '../send/dto/send-event.dto';
export declare class BatchController {
    private readonly batchService;
    constructor(batchService: BatchService);
    batch(events: SendEventDto[], request: Request): Promise<{
        size: number;
        processed: number;
        errors: number;
        details: any[];
        cache: any;
    }>;
}
