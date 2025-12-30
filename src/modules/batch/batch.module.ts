import { Module } from '@nestjs/common';
import { BatchController } from './batch.controller';
import { BatchService } from './batch.service';
import { SendModule } from '../send/send.module';

@Module({
  imports: [SendModule],
  controllers: [BatchController],
  providers: [BatchService],
})
export class BatchModule {}

