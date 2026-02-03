import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TrackingController } from './tracking.controller';
import { TrackingService } from './tracking.service';
import { WebsitesModule } from '../websites/websites.module';
import { EventDictionary } from '../../entities/event-dictionary.entity';
import { EventDictionaryParam } from '../../entities/event-dictionary-param.entity';
import { EventDictionaryAudit } from '../../entities/event-dictionary-audit.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      EventDictionary,
      EventDictionaryParam,
      EventDictionaryAudit,
    ]),
    forwardRef(() => WebsitesModule),
  ],
  controllers: [TrackingController],
  providers: [TrackingService],
  exports: [TrackingService],
})
export class TrackingModule {}
