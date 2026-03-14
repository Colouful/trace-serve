import { IsString, IsNumber, IsOptional, IsObject } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateQueryHistoryDto {
  @ApiProperty({ description: '网站ID' })
  @IsString()
  websiteId: string;

  @ApiProperty({ description: '用户ID' })
  @IsString()
  userId: string;

  @ApiProperty({ description: '会话ID，同一对话内多轮共用', required: false })
  @IsOptional()
  @IsString()
  sessionId?: string;

  @ApiProperty({ description: '查询标题', required: false })
  @IsOptional()
  @IsString()
  title?: string;

  @ApiProperty({ description: '用户问题' })
  @IsString()
  question: string;

  @ApiProperty({ description: 'SQL预览', required: false })
  @IsOptional()
  @IsString()
  sqlPreview?: string;

  @ApiProperty({ description: '结果数量' })
  @IsNumber()
  resultCount: number;

  @ApiProperty({ description: '执行时间(ms)' })
  @IsNumber()
  executionTime: number;
}

export class CreateQueryHistoryDetailDto {
  @ApiProperty({ description: '查询类型' })
  @IsString()
  queryType: string;

  @ApiProperty({ description: 'SQL语句' })
  @IsString()
  sqlStatement: string;

  @ApiProperty({ description: 'SQL说明', required: false })
  @IsOptional()
  @IsString()
  sqlExplanation?: string;

  @ApiProperty({ description: '查询参数', required: false })
  @IsOptional()
  @IsObject()
  parameters?: any;

  @ApiProperty({ description: '结果摘要', required: false })
  @IsOptional()
  @IsObject()
  resultSummary?: any;

  @ApiProperty({ description: 'AI洞察', required: false })
  @IsOptional()
  @IsString()
  aiInsights?: string;

  @ApiProperty({ description: '错误信息', required: false })
  @IsOptional()
  @IsString()
  errorMessage?: string;

  @ApiProperty({ description: '执行状态', enum: ['success', 'failed', 'timeout'] })
  @IsString()
  status: string;

  @ApiProperty({ description: '执行时间(ms)' })
  @IsNumber()
  executionTime: number;
}

export class SaveQueryHistoryDto {
  @ApiProperty({ description: '历史记录主表数据' })
  history: CreateQueryHistoryDto;

  @ApiProperty({ description: '历史记录详情数据' })
  detail: CreateQueryHistoryDetailDto;
}

export class UpdateQueryHistoryTitleDto {
  @ApiProperty({ description: '查询标题' })
  @IsString()
  title: string;
}
