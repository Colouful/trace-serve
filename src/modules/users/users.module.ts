import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';
import { User } from '../../entities/user.entity';
import { Website } from '../../entities/website.entity';
import { Team } from '../../entities/team.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Report } from '../../entities/report.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { Revenue } from '../../entities/revenue.entity';
import { WebsitesModule } from '../websites/websites.module';
import { TeamsModule } from '../teams/teams.module';
import { PermissionsModule } from '../../common/services/permissions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      User,
      Website,
      Team,
      TeamUser,
      Report,
      EventData,
      SessionData,
      WebsiteEvent,
      Session,
      Revenue,
    ]),
    forwardRef(() => WebsitesModule),
    forwardRef(() => TeamsModule),
    forwardRef(() => PermissionsModule),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

