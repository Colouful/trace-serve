import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { RedisCacheService } from './redis-cache.service';

const SPEED_ENV = process.env.SPEED_ENV || 'dev';
const envFilePath = [];

if (SPEED_ENV === 'prod') {
  envFilePath.push('.env.prod');
} else if (SPEED_ENV === 'pre') {
  envFilePath.push('.env.pre');
} else {
  envFilePath.push('.env');
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath,
    }),
  ],
  providers: [RedisCacheService, ConfigService],
  exports: [RedisCacheService],
})
export class RedisCacheModule {}
