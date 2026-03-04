import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsController } from './reports.controller';
import { ReportsService } from './reports.service';
import { Report } from '../../entities/report.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { Segment } from '../../entities/segment.entity';
import { WebsitesModule } from '../websites/websites.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Report, WebsiteEvent, Session, Segment]),
    forwardRef(() => WebsitesModule),
  ],
  controllers: [ReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule {}
