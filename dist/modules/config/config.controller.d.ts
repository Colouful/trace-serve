import { ConfigService } from '@nestjs/config';
export declare class ConfigController {
    private configService;
    constructor(configService: ConfigService);
    getConfig(): {
        cloudMode: boolean;
        faviconUrl: any;
        linksUrl: any;
        pixelsUrl: any;
        privateMode: boolean;
        telemetryDisabled: boolean;
        trackerScriptName: any;
        updatesDisabled: boolean;
    };
}
