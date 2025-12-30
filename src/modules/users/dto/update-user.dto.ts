import { IsString, IsOptional, MaxLength, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UpdateUserDto {
  @ApiProperty({ description: '用户名', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  username?: string;

  @ApiProperty({ description: '密码', required: false })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  password?: string;

  @ApiProperty({
    description: '角色',
    enum: ['admin', 'user', 'view-only'],
    required: false,
  })
  @IsOptional()
  @IsString()
  @Matches(/^(admin|user|view-only)$/i)
  role?: string;
}
