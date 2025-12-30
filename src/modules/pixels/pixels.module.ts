import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PixelsController } from './pixels.controller';
import { PixelsService } from './pixels.service';
import { Pixel } from '../../entities/pixel.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { WebsitesModule } from '../websites/websites.module';
import { SendModule } from '../send/send.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Pixel, TeamUser]),
    WebsitesModule,
    SendModule,
  ],
  controllers: [PixelsController],
  providers: [PixelsService],
  exports: [PixelsService],
})
export class PixelsModule {}

