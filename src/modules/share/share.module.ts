import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { ShareController } from './share.controller';
import { ShareService } from './share.service';
import { Website } from '../../entities/website.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([Website, Link, Pixel]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET', 'your-secret-key'),
        signOptions: { expiresIn: '7d' },
      }),
    }),
  ],
  controllers: [ShareController],
  providers: [ShareService],
})
export class ShareModule {}

