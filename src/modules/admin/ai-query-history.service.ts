import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { v4 as uuidv4 } from 'uuid';
import { AiQueryHistory } from '../../entities/ai-query-history.entity';
import { AiQueryHistoryDetail } from '../../entities/ai-query-history-detail.entity';
import {
  CreateQueryHistoryDto,
  CreateQueryHistoryDetailDto,
} from './dto/ai-query-history.dto';

@Injectable()
export class AiQueryHistoryService {
  constructor(
    @InjectRepository(AiQueryHistory)
    private readonly historyRepository: Repository<AiQueryHistory>,
    @InjectRepository(AiQueryHistoryDetail)
    private readonly detailRepository: Repository<AiQueryHistoryDetail>,
  ) {}

  /**
   * 保存查询历史（双表）
   */
  async saveQueryHistory(
    historyDto: CreateQueryHistoryDto,
    detailDto: CreateQueryHistoryDetailDto,
  ) {
    const historyId = uuidv4();
    const detailId = uuidv4();

    // 保存主表（sessionId 可选，兼容旧数据）
    const history = this.historyRepository.create({
      historyId,
      ...historyDto,
    });
    await this.historyRepository.save(history);

    // 保存详情表
    const detail = this.detailRepository.create({
      detailId,
      historyId,
      ...detailDto,
    });
    await this.detailRepository.save(detail);

    return { historyId, detailId };
  }

  /**
   * 获取查询历史列表（仅主表）
   */
  async getQueryHistory(websiteId: string, userId: string, limit: number = 50) {
    return this.historyRepository.find({
      where: {
        websiteId,
        userId,
        isDeleted: 0,
      },
      order: {
        createdAt: 'DESC',
      },
      take: limit,
    });
  }

  /**
   * 获取查询历史详情
   */
  async getQueryHistoryDetail(historyId: string) {
    return this.detailRepository.findOne({
      where: { historyId },
    });
  }

  /**
   * 按会话拉取多轮历史（用于恢复完整对话）
   */
  async getHistoryBySession(sessionId: string): Promise<
    Array<{ history: AiQueryHistory; detail: AiQueryHistoryDetail }>
  > {
    const histories = await this.historyRepository.find({
      where: { sessionId, isDeleted: 0 },
      order: { createdAt: 'ASC' },
    });
    const result: Array<{ history: AiQueryHistory; detail: AiQueryHistoryDetail }> = [];
    for (const h of histories) {
      const detail = await this.detailRepository.findOne({
        where: { historyId: h.historyId },
      });
      if (detail) {
        result.push({ history: h, detail });
      }
    }
    return result;
  }

  /**
   * 删除查询历史（软删除）
   */
  async deleteQueryHistory(historyId: string) {
    await this.historyRepository.update(
      { historyId },
      { isDeleted: 1 },
    );
    return { success: true };
  }

  /**
   * 更新查询历史标题
   */
  async updateQueryHistoryTitle(historyId: string, title: string) {
    await this.historyRepository.update(
      { historyId },
      { title },
    );
    return { success: true };
  }
}
