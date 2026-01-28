import {
  IsEnum,
  IsObject,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export enum CollectionType {
  EVENT = 'event',
  IDENTIFY = 'identify',
}

export class SendEventDto {
  @ApiProperty({ description: '类型', enum: CollectionType })
  @IsEnum(CollectionType)
  type: CollectionType;

  @ApiProperty({ description: '负载数据' })
  @IsObject()
  payload: {
    website?: string;
    link?: string;
    pixel?: string;
    data?: Record<string, any>;
    hostname?: string;
    language?: string;
    referrer?: string;
    screen?: string;
    title?: string;
    url?: string;
    name?: string;
    tag?: string;
    ip?: string;
    userAgent?: string;
    timestamp?: number;
    id?: string;
    eventId?: string;
    duration?: number | string;
    durationId?: string;
    currentDurationId?: string;
    preDurationId?: string;
    event_id?: string;
    duration_id?: string;
    current_duration_id?: string;
    pre_duration_id?: string;
    extraInfos?: string | Record<string, any>;
    browser?: string;
    os?: string;
    device?: string;
  };

  @ValidateIf((o) => !o.payload.website && !o.payload.link && !o.payload.pixel)
  @IsString()
  @IsOptional()
  error?: string;
}
