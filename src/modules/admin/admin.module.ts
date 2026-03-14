import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminUsersController } from './admin-users.controller';
import { AdminWebsitesController } from './admin-websites.controller';
import { AdminTeamsController } from './admin-teams.controller';
import { AdminQueryController } from './admin-query.controller';
import { AdminQueryService } from './admin-query.service';
import { AiQueryHistoryController } from './ai-query-history.controller';
import { AiQueryHistoryService } from './ai-query-history.service';
import { AdhocQueryKeyGuard } from './guards/adhoc-query-key.guard';
import { UsersService } from '../users/users.service';
import { WebsitesService } from '../websites/websites.service';
import { TeamsService } from '../teams/teams.service';
import { UsersModule } from '../users/users.module';
import { WebsitesModule } from '../websites/websites.module';
import { TeamsModule } from '../teams/teams.module';
import { AiQueryHistory } from '../../entities/ai-query-history.entity';
import { AiQueryHistoryDetail } from '../../entities/ai-query-history-detail.entity';

@Module({
  imports: [
    UsersModule,
    WebsitesModule,
    TeamsModule,
    TypeOrmModule.forFeature([AiQueryHistory, AiQueryHistoryDetail]),
  ],
  controllers: [
    AdminUsersController,
    AdminWebsitesController,
    AdminTeamsController,
    AdminQueryController,
    AiQueryHistoryController,
  ],
  providers: [AdhocQueryKeyGuard, AdminQueryService, AiQueryHistoryService],
})
export class AdminModule {}
