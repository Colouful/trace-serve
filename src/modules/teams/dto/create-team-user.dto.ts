import { IsUUID, IsString, IsEnum } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum TeamRole {
  TEAM_OWNER = 'team-owner',
  TEAM_MANAGER = 'team-manager',
  TEAM_MEMBER = 'team-member',
  TEAM_VIEW_ONLY = 'team-view-only',
}

export class CreateTeamUserDto {
  @ApiProperty({ description: '用户ID' })
  @IsUUID()
  userId: string;

  @ApiProperty({ description: '角色', enum: TeamRole })
  @IsEnum(TeamRole)
  role: TeamRole;
}
