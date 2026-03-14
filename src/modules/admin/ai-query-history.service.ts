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

    // 保存主表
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
