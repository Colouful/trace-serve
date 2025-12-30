import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsString, IsObject, IsOptional, MaxLength } from 'class-validator';
import { CreateSegmentDto } from './create-segment.dto';

export class UpdateSegmentDto extends PartialType(CreateSegmentDto) {
  @ApiProperty({ description: '分段类型', required: false })
  @IsOptional()
  @IsString()
  type?: string;

  @ApiProperty({ description: '分段名称', maxLength: 200, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  name?: string;

  @ApiProperty({ description: '分段参数', type: 'object', required: false })
  @IsOptional()
  @IsObject()
  parameters?: Record<string, any>;
}

