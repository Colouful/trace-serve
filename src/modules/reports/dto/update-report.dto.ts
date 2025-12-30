import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsObject, IsOptional, MaxLength } from 'class-validator';
import { CreateReportDto } from './create-report.dto';

export class UpdateReportDto extends PartialType(CreateReportDto) {
  @ApiProperty({ description: '报告类型', required: false })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ description: '报告名称', maxLength: 200, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @ApiProperty({ description: '报告描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '报告参数', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  parameters?: Record<string, any>;
}

