import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LinksController } from './links.controller';
import { LinksService } from './links.service';
import { Link } from '../../entities/link.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { WebsitesModule } from '../websites/websites.module';
import { SendModule } from '../send/send.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Link, TeamUser]),
    WebsitesModule,
    SendModule,
  ],
  controllers: [LinksController],
  providers: [LinksService],
  exports: [LinksService],
})
export class LinksModule {}

