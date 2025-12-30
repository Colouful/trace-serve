"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SwaggerConfig = void 0;
const swagger_1 = require("@nestjs/swagger");
const CONST = require("../constant/SwaggerConfig");
class SwaggerConfig {
    constructor(app) {
        this.app = app;
    }
    Init() {
        const config = new swagger_1.DocumentBuilder()
            .setTitle(CONST.TITLE)
            .setDescription(CONST.DESC)
            .addBearerAuth()
            .setVersion(CONST.VER)
            .addBearerAuth()
            .build();
        const document = swagger_1.SwaggerModule.createDocument(this.app, config);
        swagger_1.SwaggerModule.setup('docs', this.app, document);
    }
}
exports.SwaggerConfig = SwaggerConfig;
//# sourceMappingURL=swagger.js.map