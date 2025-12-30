import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsObject,
  IsOptional,
  IsUUID,
  MaxLength,
} from 'class-validator';

export class CreateSegmentDto {
  @ApiProperty({
    description: '分段ID (可选)',
    format: 'uuid',
    required: false,
  })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: '分段类型' })
  @IsString()
  type: string;

  @ApiProperty({ description: '分段名称', maxLength: 200 })
  @IsString()
  @MaxLength(200)
  name: string;

  @ApiProperty({ description: '分段参数', type: 'object' })
  @IsObject()
  parameters: Record<string, any>;
}
