import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsArray, ArrayNotEmpty } from 'class-validator';
import { Transform, Expose } from 'class-transformer';

export class ValidateEventDictionaryDto {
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

  @ApiProperty({ description: '埋点Key列表', type: [String] })
  @Expose({ name: 'event_keys' })
  @Transform(({ value, obj }) => value ?? obj.eventKeys ?? obj.event_keys)
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  eventKeys: string[];
}
