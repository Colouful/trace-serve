import { Module, MiddlewareConsumer } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { APP_GUARD, APP_FILTER } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { JwtAuthGuard } from './core/guard/jwt.guard';
import { ScheduleModule } from '@nestjs/schedule';
import { LoggerMiddleware } from 'src/core/middleware/logger.middleware';
import { ConfigService, ConfigModule } from '@nestjs/config';
import { HttpExceptionFilter } from './core/filter/transform.filter';
import { RedisCacheModule } from './redis/redis-cache.module';
import { SpecificCorsMiddleware } from 'src/core/middleware/specific-cors.middleware';
import { AuthModule } from './modules/auth/auth.module';
import { ConfigModule as ConfigModuleCustom } from './modules/config/config.module';
import { UsersModule } from './modules/users/users.module';
import { MeModule } from './modules/me/me.module';
import { WebsitesModule } from './modules/websites/websites.module';
import { AdminModule } from './modules/admin/admin.module';
import { TeamsModule } from './modules/teams/teams.module';
import { LinksModule } from './modules/links/links.module';
import { PixelsModule } from './modules/pixels/pixels.module';
import { SendModule } from './modules/send/send.module';
import { RealtimeModule } from './modules/realtime/realtime.module';
import { ShareModule } from './modules/share/share.module';
import { BatchModule } from './modules/batch/batch.module';
import { SegmentsModule } from './modules/segments/segments.module';
import { ReportsModule } from './modules/reports/reports.module';
import { ScriptsModule } from './modules/scripts/scripts.module';
import { PermissionsModule } from './common/services/permissions.module';
import { TrackingModule } from './modules/tracking/tracking.module';
import { AiModule } from './modules/ai/ai.module';
import { TelemetryAiDevModule } from './modules/telemetry-ai-dev/telemetry-ai-dev.module';

const envFilePath = [];
export const SPEED_ENV = process.env.SPEED_ENV || 'dev';
console.log('SPEED_ENV', SPEED_ENV);
if (SPEED_ENV === 'prod') {
  envFilePath.push('.env.prod');
} else if (SPEED_ENV === 'pre') {
  envFilePath.push('.env.pre');
} else {
  envFilePath.push('.env');
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // 设置为全局
      envFilePath,
    }),
    ScheduleModule.forRoot(),
    /**
     * @desc 限速：限制客户端在一定时间内的请求次数
     */
    ThrottlerModule.forRoot([
      {
        ttl: 60,
        limit: 300,
      },
    ]),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        type: 'mysql', // 数据库类型
        host: configService.get('DB_HOST', 'localhost'), // 主机，默认为localhost
        port: configService.get<number>('DB_PORT', 3306), // 端口号
        username: configService.get('DB_USER', 'root'), // 用户名
        password: configService.get('DB_PASSWORD', ''), // 密码
        database: configService.get('DB_DATABASE', 'trace_pilot'), //数据库名
        autoLoadEntities: configService.get('DB_AUTO_LOAD_ENTITIES', true), // 如果为true,将自动加载实体 forFeature()方法注册的每个实体都将自动添加到配置对象的实体数组中 生产环境建议关闭
        timezone: '+08:00', // 服务器上配置的时区
        synchronize: false, // 设置为true会同步表,没有的话进行创建,建议关了自己建
        retryDelay: 500, // 重试连接数据库间隔
        retryAttempts: 10, // 重试连接数据库的次数
      }),
    }),
    RedisCacheModule,
    AuthModule,
    ConfigModuleCustom,
    UsersModule,
    MeModule,
    WebsitesModule,
    AdminModule,
    TeamsModule,
    LinksModule,
    PixelsModule,
    SendModule,
    RealtimeModule,
    ShareModule,
    BatchModule,
    SegmentsModule,
    ReportsModule,
    ScriptsModule,
    PermissionsModule,
    TrackingModule,
    AiModule,
    TelemetryAiDevModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_FILTER,
      useClass: HttpExceptionFilter,
    },
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware) // 应用中间件
      .forRoutes('*'); // 监听路径  参数：路径名或*，*是匹配所以的路由
    // 业务模块的中间件配置将在后续添加
  }
}
