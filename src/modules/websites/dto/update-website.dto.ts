import { IsString, IsOptional, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateWebsiteDto {
  @ApiProperty({ description: '网站名称', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @ApiProperty({ description: '域名', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  domain?: string;

  @ApiProperty({ description: '分享ID', required: false })
  @IsOptional()
  @IsString()
  @Matches(/^[a-zA-Z0-9]{8,50}$/)
  shareId?: string | null;
}

