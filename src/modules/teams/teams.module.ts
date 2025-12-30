import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TeamsController } from './teams.controller';
import { TeamsService } from './teams.service';
import { Team } from '../../entities/team.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Website } from '../../entities/website.entity';
import { User } from '../../entities/user.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { PermissionsModule } from '../../common/services/permissions.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Team, TeamUser, Website, User, Link, Pixel]),
    forwardRef(() => PermissionsModule),
  ],
  controllers: [TeamsController],
  providers: [TeamsService],
  exports: [TeamsService],
})
export class TeamsModule {}

