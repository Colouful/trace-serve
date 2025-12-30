import { IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TeamRole } from './create-team-user.dto';

export class UpdateTeamUserDto {
  @ApiProperty({ description: '角色', enum: TeamRole })
  @IsEnum(TeamRole)
  role: TeamRole;
}

