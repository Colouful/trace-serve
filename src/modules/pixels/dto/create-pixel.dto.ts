import { IsString, IsOptional, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePixelDto {
  @ApiProperty({ description: '像素ID（可选）', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: '像素名称', maxLength: 100 })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: 'Slug', maxLength: 100 })
  @IsString()
  @MaxLength(100)
  slug: string;

  @ApiProperty({ description: '团队ID', required: false })
  @IsOptional()
  @IsUUID()
  teamId?: string;
}

