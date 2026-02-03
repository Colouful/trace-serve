import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  MaxLength,
  IsIn,
} from 'class-validator';
import { Transform, Expose } from 'class-transformer';
import {
  EventDictionaryPriority,
  EventDictionaryStatus,
  EventDictionaryType,
} from '../../../entities/event-dictionary.entity';

export class CreateEventDictionaryDto {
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

  @ApiProperty({ description: '埋点Key', maxLength: 128 })
  @Expose({ name: 'event_key' })
  @Transform(({ value, obj }) => {
    const resolved = value ?? obj.eventKey ?? obj.event_key;
    return resolved === undefined || resolved === null
      ? resolved
      : String(resolved).trim();
  })
  @IsString()
  @MaxLength(128)
  eventKey: string;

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

  @ApiProperty({ description: '事件描述', required: false })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ description: '页面标识', required: false, maxLength: 128 })
  @Expose({ name: 'page_code' })
  @Transform(({ value, obj }) => value ?? obj.pageCode ?? obj.page_code)
  @IsOptional()
  @IsString()
  @MaxLength(128)
  pageCode?: string;

  @ApiProperty({ description: '模块标识', required: false, maxLength: 128 })
  @Expose({ name: 'module_code' })
  @Transform(({ value, obj }) => value ?? obj.moduleCode ?? obj.module_code)
  @IsOptional()
  @IsString()
  @MaxLength(128)
  moduleCode?: string;

  @ApiProperty({ description: '事件类型', enum: EventDictionaryType })
  @Expose({ name: 'event_type' })
  @Transform(({ value, obj }) => value ?? obj.eventType ?? obj.event_type)
  @IsString()
  @IsIn(Object.values(EventDictionaryType))
  eventType: EventDictionaryType;

  @ApiProperty({ description: '优先级', required: false, enum: EventDictionaryPriority })
  @Transform(({ value, obj }) => value ?? obj.priority ?? obj.priority)
  @IsOptional()
  @IsString()
  @IsIn(Object.values(EventDictionaryPriority))
  priority?: EventDictionaryPriority;

  @ApiProperty({ description: '负责人', required: false, maxLength: 128 })
  @Transform(({ value, obj }) => value ?? obj.owner)
  @IsOptional()
  @IsString()
  @MaxLength(128)
  owner?: string;

  @ApiProperty({ description: '版本', required: false, maxLength: 32 })
  @Transform(({ value, obj }) => value ?? obj.version)
  @IsOptional()
  @IsString()
  @MaxLength(32)
  version?: string;

  @ApiProperty({ description: '状态', required: false, enum: EventDictionaryStatus })
  @Transform(({ value, obj }) => value ?? obj.status)
  @IsOptional()
  @IsString()
  @IsIn(Object.values(EventDictionaryStatus))
  status?: EventDictionaryStatus;
}
