import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  MaxLength,
  IsBoolean,
} from 'class-validator';
import { Transform, Expose } from 'class-transformer';

export class CreateEventParamDto {
  @ApiProperty({ description: '网站ID', format: 'uuid' })
  @Expose({ name: 'website_id' })
  @Transform(({ value, obj }) => {
    const resolved = value ?? obj.websiteId ?? obj.website_id;
    return resolved === undefined || resolved === null
      ? resolved
      : String(resolved);
  })
  @IsString()
  websiteId: string;

  @ApiProperty({ description: '参数Key', maxLength: 128 })
  @Expose({ name: 'param_key' })
  @Transform(({ value, obj }) => value ?? obj.paramKey ?? obj.param_key)
  @IsString()
  @MaxLength(128)
  paramKey: string;

  @ApiProperty({ description: '中文名称', maxLength: 255 })
  @Expose({ name: 'zh_name' })
  @Transform(({ value, obj }) => value ?? obj.zhName ?? obj.zh_name)
  @IsString()
  @MaxLength(255)
  zhName: string;

  @ApiProperty({ description: '英文名称', required: false, maxLength: 255 })
  @Expose({ name: 'en_name' })
  @Transform(({ value, obj }) => value ?? obj.enName ?? obj.en_name)
  @IsOptional()
  @IsString()
  @MaxLength(255)
  enName?: string;

  @ApiProperty({ description: '参数描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '参数类型', maxLength: 64 })
  @Expose({ name: 'param_type' })
  @Transform(({ value, obj }) => value ?? obj.paramType ?? obj.param_type)
  @IsString()
  @MaxLength(64)
  paramType: string;

  @ApiProperty({ description: '是否必填', required: false })
  @IsOptional()
  @Transform(({ value }) =>
    value === true || value === 'true' || value === 1 || value === '1',
  )
  @IsBoolean()
  required?: boolean;
}
