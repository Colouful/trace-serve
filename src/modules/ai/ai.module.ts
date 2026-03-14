import { Module } from '@nestjs/common';
import { AiDashscopeController } from './ai-dashscope.controller';
import { AiDashscopeService } from './ai-dashscope.service';

@Module({
  controllers: [AiDashscopeController],
  providers: [AiDashscopeService],
})
export class AiModule {}
