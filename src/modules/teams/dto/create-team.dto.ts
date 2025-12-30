import { IsString, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamDto {
  @ApiProperty({ description: '团队名称', maxLength: 50 })
  @IsString()
  @MaxLength(50)
  name: string;
}

