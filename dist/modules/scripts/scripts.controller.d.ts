import { Response } from 'express';
import { ConfigService } from '@nestjs/config';
export declare class ScriptsController {
    private configService;
    constructor(configService: ConfigService);
    getScript(res: Response): Response<any, Record<string, any>>;
    getTelemetry(res: Response): Response<any, Record<string, any>>;
}
