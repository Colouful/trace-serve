"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("./app.module");
const ServerListen_1 = require("./constant/ServerListen");
const common_1 = require("@nestjs/common");
const transform_filter_1 = require("./core/filter/transform.filter");
const transform_interceptor_1 = require("./core/interceptor/transform.interceptor");
const logging_interceptor_1 = require("./interceptors/logging.interceptor");
const bodyParser = require("body-parser");
const swagger_1 = require("@nestjs/swagger");
const platform_socket_io_1 = require("@nestjs/platform-socket.io");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.useWebSocketAdapter(new platform_socket_io_1.IoAdapter(app));
    app.enableCors({
        origin: '*',
        methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
        preflightContinue: false,
        optionsSuccessStatus: 204,
    });
    app.set('trust proxy', true);
    app.use(bodyParser.json({ limit: '50mb' }));
    app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));
    app.setGlobalPrefix('api');
    app.useGlobalFilters(new transform_filter_1.HttpExceptionFilter());
    app.useGlobalInterceptors(new transform_interceptor_1.TransformInterceptor());
    app.useGlobalInterceptors(new logging_interceptor_1.LoggingInterceptor());
    app.useGlobalPipes(new common_1.ValidationPipe({
        transform: true,
        whitelist: false,
        forbidNonWhitelisted: false,
        enableDebugMessages: true,
        stopAtFirstError: false,
        disableErrorMessages: false,
    }));
    const config = new swagger_1.DocumentBuilder()
        .setTitle('Trace Pilot API')
        .setDescription('Trace Pilot API documentation')
        .setVersion('1.0')
        .build();
    const document = swagger_1.SwaggerModule.createDocument(app, config);
    swagger_1.SwaggerModule.setup('api', app, document);
    await app.listen(ServerListen_1.PORT);
}
bootstrap();
//# sourceMappingURL=main.js.map