import { IsString, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateTeamDto {
  @ApiProperty({ description: '团队名称', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  name?: string;

  @ApiProperty({ description: '访问码', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  accessCode?: string;
}

