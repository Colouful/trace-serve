import { IsString, IsOptional, MaxLength, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdatePixelDto {
  @ApiProperty({ description: '像素名称', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiProperty({ description: 'Slug（最少8位）', required: false })
  @IsOptional()
  @IsString()
  @MinLength(8)
  slug?: string;
}

