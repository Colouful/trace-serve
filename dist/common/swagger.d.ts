import { NestExpressApplication } from '@nestjs/platform-express';
export declare class SwaggerConfig {
    app: NestExpressApplication;
    constructor(app: NestExpressApplication);
    Init(): void;
}
