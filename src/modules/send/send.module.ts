import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SendController, HeartbeatController } from './send.controller';
import { SendService } from './send.service';
import { Website } from '../../entities/website.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { Session } from '../../entities/session.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
import { Revenue } from '../../entities/revenue.entity';
import { RedisCacheModule } from '../../redis/redis-cache.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Website,
      Link,
      Pixel,
      Session,
      WebsiteEvent,
      EventData,
      SessionData,
      Revenue,
    ]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET', 'your-secret-key'),
        signOptions: { expiresIn: '1h' },
      }),
    }),
    RedisCacheModule,
  ],
  controllers: [SendController, HeartbeatController],
  providers: [SendService],
  exports: [SendService],
})
export class SendModule {}
