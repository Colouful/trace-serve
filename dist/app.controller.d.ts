import { AppService } from './app.service';
export declare class AppController {
    private readonly appService;
    constructor(appService: AppService);
    getHello(): void;
    health(): {
        status: string;
        timestamp: string;
    };
}
