import { IsOptional, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class TransferWebsiteDto {
  @ApiProperty({ description: '用户ID', required: false })
  @IsOptional()
  @IsUUID()
  userId?: string;

  @ApiProperty({ description: '团队ID', required: false })
  @IsOptional()
  @IsUUID()
  teamId?: string;
}

