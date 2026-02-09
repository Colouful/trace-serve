import { SendService } from '../send/send.service';
export declare class BatchService {
    private readonly sendService;
    constructor(sendService: SendService);
    processBatch(events: any[], request: Request): Promise<{
        size: number;
        processed: number;
        errors: number;
        details: any[];
        cache: any;
    }>;
}
