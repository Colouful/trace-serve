import {
  IsString,
  IsOptional,
  IsUUID,
  MaxLength,
  Matches,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ description: '用户ID（可选）', required: false })
  @IsOptional()
  @IsUUID()
  id?: string;

  @ApiProperty({ description: '用户名', maxLength: 255 })
  @IsString()
  @MaxLength(255)
  username: string;

  @ApiProperty({ description: '密码' })
  @IsString()
  password: string;

  @ApiProperty({ description: '角色', enum: ['admin', 'user', 'view-only'] })
  @IsString()
  @Matches(/^(admin|user|view-only)$/i)
  role: string;
}
