import { IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class JoinTeamDto {
  @ApiProperty({ description: '访问码', maxLength: 50 })
  @IsString()
  @MaxLength(50)
  accessCode: string;
}

