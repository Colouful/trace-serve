import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SegmentsController } from './segments.controller';
import { SegmentsService } from './segments.service';
import { Segment } from '../../entities/segment.entity';
import { WebsitesModule } from '../websites/websites.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Segment]),
    forwardRef(() => WebsitesModule),
  ],
  controllers: [SegmentsController],
  providers: [SegmentsService],
  exports: [SegmentsService],
})
export class SegmentsModule {}
