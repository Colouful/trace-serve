import { Request } from 'express';
import { SendService } from './send.service';
import { SendEventDto } from './dto/send-event.dto';
export declare class SendController {
    private readonly sendService;
    constructor(sendService: SendService);
    send(sendEventDto: SendEventDto, request: Request): Promise<{
        cache: string;
        sessionId: string;
        visitId: string;
    }>;
}
export declare class HeartbeatController {
    heartbeat(): Promise<{
        ok: boolean;
    }>;
}
