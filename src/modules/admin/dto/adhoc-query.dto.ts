import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsOptional,
  IsInt,
  Min,
  Max,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';

export class AdhocQueryDto {
  @ApiProperty({ description: 'MySQL 查询语句（仅支持 SELECT）', example: 'SELECT 1' })
  @IsString()
  @IsNotEmpty({ message: 'query 不能为空' })
  @MaxLength(10000, { message: 'query 长度不能超过 10000 字符' })
  query: string;

  @ApiProperty({
    description: '页码，从 1 开始；与 pageSize 同时省略时不分页',
    required: false,
    default: 1,
    minimum: 1,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'pageNum 最小为 1' })
  pageNum?: number;

  @ApiProperty({
    description: '每页条数；与 pageNum 同时省略时不分页',
    required: false,
    default: 20,
    minimum: 1,
    maximum: 500,
  })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1, { message: 'pageSize 最小为 1' })
  @Max(500, { message: 'pageSize 最大为 500' })
  pageSize?: number;
}
