import { ApiProperty } from '@nestjs/swagger';
import {
  IsDate,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  ValidateNested,
  IsObject,
} from 'class-validator';
import { Type } from 'class-transformer';

export class JourneyParametersDto {
  @ApiProperty({ description: '开始日期', type: Date })
  @IsDate()
  @Type(() => Date)
  startDate: Date;

  @ApiProperty({ description: '结束日期', type: Date })
  @IsDate()
  @Type(() => Date)
  endDate: Date;

  @ApiProperty({ description: '步骤数量', example: 5 })
  @IsNumber()
  steps: number;

  @ApiProperty({ description: '起始步骤', required: false })
  @IsOptional()
  @IsString()
  startStep?: string;

  @ApiProperty({ description: '结束步骤', required: false })
  @IsOptional()
  @IsString()
  endStep?: string;
}

export class JourneyRequestDto {
  @ApiProperty({ description: '网站ID', format: 'uuid' })
  @IsUUID()
  websiteId: string;

  @ApiProperty({ description: '报告参数' })
  @ValidateNested()
  @Type(() => JourneyParametersDto)
  parameters: JourneyParametersDto;

  @ApiProperty({ description: '过滤条件', required: false })
  @IsOptional()
  @IsObject()
  filters?: Record<string, any>;
}
