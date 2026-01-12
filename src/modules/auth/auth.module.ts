import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtStrategy } from './jwt.strategy';
import { User } from '../../entities/user.entity';
import { TeamUser } from '../../entities/team-user.entity';
import { Team } from '../../entities/team.entity';
import { ToolsCaptcha } from '../../common/captcha';
import { RedisCacheModule } from '../../redis/redis-cache.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, TeamUser, Team]),
    PassportModule,
    RedisCacheModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET', 'your-secret-key'),
        signOptions: { expiresIn: '1d' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy, ToolsCaptcha],
  exports: [AuthService],
})
export class AuthModule {}
