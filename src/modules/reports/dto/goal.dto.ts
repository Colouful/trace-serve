import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class GoalParametersDto {
  @ApiProperty({ description: '开始日期', type: Date })
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty({ description: '结束日期', type: Date })
  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @ApiProperty({ description: '目标类型', example: 'path' })
  @IsString()
  type: string;

  @ApiProperty({ description: '目标值', example: '/home' })
  @IsString()
  value: string;

  @ApiProperty({ description: '操作符', required: false })
  @IsOptional()
  @IsString()
  operator?: string;

  @ApiProperty({ description: '属性', required: false })
  @IsOptional()
  @IsString()
  property?: string;
}

export class GoalRequestDto {
  @ApiProperty({ description: '网站ID', format: 'uuid' })
  @IsUUID()
  websiteId: string;

  @ApiProperty({ description: '报告参数' })
  @ValidateNested()
  @Type(() => GoalParametersDto)
  parameters: GoalParametersDto;

  @ApiProperty({ description: '过滤条件', required: false })
  @IsOptional()
  filters?: Record<string, any>;
}
