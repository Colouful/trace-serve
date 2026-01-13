import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { NestExpressApplication } from '@nestjs/platform-express';
import { PORT } from './constant/ServerListen';
import { ValidationPipe } from '@nestjs/common';
import { HttpExceptionFilter } from './core/filter/transform.filter';
import { TransformInterceptor } from './core/interceptor/transform.interceptor';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
// import { JwtAuthGuard } from './core/guard/jwt.guard';
import * as bodyParser from 'body-parser';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { IoAdapter } from '@nestjs/platform-socket.io';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const configService = app.get(ConfigService);

  // 配置 WebSocket
  app.useWebSocketAdapter(new IoAdapter(app));

  app.set('trust proxy', true);

  // 启用 CORS 配置（参考原项目 umami 的配置）
  app.enableCors({
    origin: '*', // 允许所有来源，参考原项目的配置
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: '*',
    credentials: false,
    maxAge: 86400, // 24小时，参考原项目的 CORS_MAX_AGE
  });

  // bodyParser配置（在CORS之后）
  app.use(bodyParser.json({ limit: '50mb' }));
  app.use(bodyParser.urlencoded({ limit: '50mb', extended: true }));

  app.setGlobalPrefix('api');
  app.useGlobalFilters(new HttpExceptionFilter());
  app.useGlobalInterceptors(new TransformInterceptor());
  app.useGlobalInterceptors(new LoggingInterceptor());
  // JWT Guard将在业务模块配置后启用
  // app.useGlobalGuards(new JwtAuthGuard());
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: false,
      forbidNonWhitelisted: false,
      enableDebugMessages: true,
      stopAtFirstError: false,
      disableErrorMessages: false,
    }),
  );

  // Swagger 配置：通过环境变量控制是否启用
  const enableSwagger =
    configService.get<string>('ENABLE_SWAGGER', 'true').toLowerCase() ===
    'true';
  if (enableSwagger) {
    const config = new DocumentBuilder()
      .setTitle('Trace Pilot API')
      .setDescription('Trace Pilot API documentation')
      .setVersion('1.0')
      .build();
    const document = SwaggerModule.createDocument(app, config);
    // Swagger 路径设置为 'api-docs'，避免与全局前缀 'api' 冲突
    SwaggerModule.setup('api-docs', app, document);
    console.log('Swagger 文档已启用，访问地址: /api-docs');
  } else {
    console.log('Swagger 文档已禁用');
  }

  await app.listen(PORT);
}
bootstrap();
