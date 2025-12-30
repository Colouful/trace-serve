import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsObject,
  IsOptional,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateReportDto {
  @ApiProperty({
    description: '报告ID (可选)',
    format: 'uuid',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: '网站ID', format: 'uuid' })
  @IsUUID()
  websiteId: string;

  @ApiProperty({ description: '报告类型' })
  @IsString()
  type: string;

  @ApiProperty({ description: '报告名称', maxLength: 200 })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ description: '报告描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '报告参数', type: 'object' })
  @IsObject()
  parameters: Record<string, any>;
}
