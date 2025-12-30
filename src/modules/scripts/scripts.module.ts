import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScriptsController } from './scripts.controller';

@Module({
  imports: [ConfigModule],
  controllers: [ScriptsController],
})
export class ScriptsModule {}

