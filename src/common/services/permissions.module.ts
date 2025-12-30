import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PermissionsService } from './permissions.service';
import { Website } from '../../entities/website.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { User } from '../../entities/user.entity';
import { Team } from '../../entities/team.entity';
import { Report } from '../../entities/report.entity';
import { Segment } from '../../entities/segment.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Website,
      TeamUser,
      Link,
      Pixel,
      User,
      Team,
      Report,
      Segment,
    ]),
  ],
  providers: [PermissionsService],
  exports: [PermissionsService],
})
export class PermissionsModule {}

