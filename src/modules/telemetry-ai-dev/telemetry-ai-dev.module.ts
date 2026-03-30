import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AiDevTelemetryEvent } from '../../entities/ai-dev-telemetry-event.entity';
import { TelemetryAiDevController } from './telemetry-ai-dev.controller';
import { TelemetryAiDevService } from './telemetry-ai-dev.service';

@Module({
  imports: [TypeOrmModule.forFeature([AiDevTelemetryEvent])],
  controllers: [TelemetryAiDevController],
  providers: [TelemetryAiDevService],
})
export class TelemetryAiDevModule {}
