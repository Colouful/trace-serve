import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { RealtimeController } from './realtime.controller';
import { RealtimeService } from './realtime.service';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { WebsitesModule } from '../websites/websites.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([WebsiteEvent, Session]),
    WebsitesModule,
  ],
  controllers: [RealtimeController],
  providers: [RealtimeService],
})
export class RealtimeModule {}

