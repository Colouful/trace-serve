import { IsString, IsOptional, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLinkDto {
  @ApiProperty({ description: '链接ID（可选）', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: '链接名称', maxLength: 100 })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'URL', maxLength: 2000 })
  @IsString()
  @MaxLength(2000)
  url: string;

  @ApiProperty({ description: 'Slug', maxLength: 100 })
  @IsString()
  @MaxLength(100)
  slug: string;

  @ApiProperty({ description: '团队ID', required: false })
  @IsOptional()
  @IsUUID()
  teamId?: string;
}
