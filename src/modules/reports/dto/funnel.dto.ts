import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsNumber,
  IsArray,
  IsString,
  IsEnum,
  IsUUID,
  ValidateNested,
  IsOptional,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';

export class FunnelStepDto {
  @ApiProperty({ description: '步骤类型', enum: ['path', 'event'] })
  @IsEnum(['path', 'event'])
  type: 'path' | 'event';

  @ApiProperty({ description: '步骤值', example: '/home' })
  @IsString()
  value: string;
}

export class FunnelParametersDto {
  @ApiProperty({ description: '开始日期', type: Date })
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty({ description: '结束日期', type: Date })
  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @ApiProperty({ description: '时间窗口（分钟）', example: 30 })
  @IsNumber()
  window: number;

  @ApiProperty({ description: '漏斗步骤', type: [FunnelStepDto] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => FunnelStepDto)
  steps: FunnelStepDto[];
}

export class FunnelRequestDto {
  @ApiProperty({ description: '网站ID', format: 'uuid' })
  @IsUUID()
  websiteId: string;

  @ApiProperty({ description: '报告参数' })
  @ValidateNested()
  @Type(() => FunnelParametersDto)
  parameters: FunnelParametersDto;

  @ApiProperty({ description: '过滤条件', required: false })
  @IsOptional()
  @IsObject()
  filters?: Record<string, any>;
}
