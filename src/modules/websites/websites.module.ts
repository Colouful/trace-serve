import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { WebsitesController } from './websites.controller';
import { WebWatchPublicController } from './web-watch-public.controller';
import { WebsitesService } from './websites.service';
import { WebsitesStatsService } from './websites-stats.service';
import { WebsitesAnalyticsService } from './websites-analytics.service';
import { Website } from '../../entities/website.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Team } from '../../entities/team.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Segment } from '../../entities/segment.entity';
import { Session } from '../../entities/session.entity';
import { Revenue } from '../../entities/revenue.entity';
import { Report } from '../../entities/report.entity';
import { PermissionsModule } from '../../common/services/permissions.module';
import { RedisCacheModule } from '../../redis/redis-cache.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Website,
      TeamUser,
      Team,
      Link,
      Pixel,
      EventData,
      SessionData,
      WebsiteEvent,
      Session,
      Revenue,
      Report,
      Segment,
    ]),
    forwardRef(() => PermissionsModule),
    RedisCacheModule,
  ],
  controllers: [WebsitesController, WebWatchPublicController],
  providers: [WebsitesService, WebsitesStatsService, WebsitesAnalyticsService],
  exports: [WebsitesService, WebsitesStatsService, WebsitesAnalyticsService],
})
export class WebsitesModule {}
