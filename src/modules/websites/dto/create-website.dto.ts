import { IsString, IsOptional, IsUUID, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateWebsiteDto {
  @ApiProperty({ description: '网站ID（可选）', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: '网站名称', maxLength: 100 })
  @IsString()
  @MaxLength(100)
  name: string;

  @ApiProperty({ description: '域名', maxLength: 500 })
  @IsString()
  @MaxLength(500)
  domain: string;

  @ApiProperty({ description: '分享ID', maxLength: 50, required: false })
  @IsOptional()
  @IsString()
  @MaxLength(50)
  shareId?: string;

  @ApiProperty({ description: '团队ID', required: false })
  @IsOptional()
  @IsUUID()
  teamId?: string;
}

