import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsIn } from 'class-validator';
import { EventDictionaryStatus } from '../../../entities/event-dictionary.entity';

export class UpdateEventStatusDto {
  @ApiProperty({ description: '状态', enum: EventDictionaryStatus })
  @IsString()
  @IsIn(Object.values(EventDictionaryStatus))
  status: EventDictionaryStatus;
}
