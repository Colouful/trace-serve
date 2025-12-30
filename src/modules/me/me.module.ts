import { Module } from '@nestjs/common';
import { MeController } from './me.controller';
import { UsersService } from '../users/users.service';
import { AuthService } from '../auth/auth.service';
import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';
import { WebsitesModule } from '../websites/websites.module';
import { TeamsModule } from '../teams/teams.module';

@Module({
  imports: [AuthModule, UsersModule, WebsitesModule, TeamsModule],
  controllers: [MeController],
})
export class MeModule {}

