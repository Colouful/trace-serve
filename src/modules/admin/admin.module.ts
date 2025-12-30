import { Module } from '@nestjs/common';
import { AdminUsersController } from './admin-users.controller';
import { AdminWebsitesController } from './admin-websites.controller';
import { AdminTeamsController } from './admin-teams.controller';
import { UsersService } from '../users/users.service';
import { WebsitesService } from '../websites/websites.service';
import { TeamsService } from '../teams/teams.service';
import { UsersModule } from '../users/users.module';
import { WebsitesModule } from '../websites/websites.module';
import { TeamsModule } from '../teams/teams.module';

@Module({
  imports: [UsersModule, WebsitesModule, TeamsModule],
  controllers: [
    AdminUsersController,
    AdminWebsitesController,
    AdminTeamsController,
  ],
})
export class AdminModule {}
