import {
  IsString,
  IsArray,
  IsOptional,
  IsUUID,
  IsObject,
} from 'class-validator';

export class BreakdownParametersDto {
  @IsOptional()
  startDate?: Date;

  @IsOptional()
  endDate?: Date;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  fields?: string[];

  @IsOptional()
  timezone?: string;
}

export class BreakdownRequestDto {
  @IsUUID()
  websiteId: string;

  @IsObject()
  parameters: BreakdownParametersDto;

  @IsOptional()
  @IsObject()
  filters?: Record<string, any>;
}
