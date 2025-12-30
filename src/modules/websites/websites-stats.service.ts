import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { DEFAULT_RESET_DATE } from '../../constant/Constants';

@Injectable()
export class WebsitesStatsService {
  constructor(
    @InjectRepository(WebsiteEvent)
    private websiteEventRepository: Repository<WebsiteEvent>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
  ) {}

  async getWebsiteStats(websiteId: string, startDate: Date, endDate: Date) {
    // 查询页面浏览量、访客数、访问数、跳出率、总时长
    const events = await this.websiteEventRepository
      .createQueryBuilder('event')
      .select('event.sessionId', 'sessionId')
      .addSelect('event.visitId', 'visitId')
      .addSelect('MIN(event.createdAt)', 'minTime')
      .addSelect('MAX(event.createdAt)', 'maxTime')
      .addSelect('COUNT(*)', 'count')
      .where('event.websiteId = :websiteId', { websiteId })
      .andWhere('event.createdAt BETWEEN :startDate AND :endDate', {
        startDate,
        endDate,
      })
      .andWhere('event.eventType != :eventType', { eventType: 2 })
      .groupBy('event.sessionId')
      .addGroupBy('event.visitId')
      .getRawMany();

    const pageviews = events.reduce((sum, e) => sum + Number(e.count), 0);
    const visitors = new Set(events.map((e) => e.sessionId)).size;
    const visits = new Set(events.map((e) => e.visitId)).size;
    const bounces = events.filter((e) => Number(e.count) === 1).length;

    // 计算总时长（秒）
    const totaltime = events.reduce((sum, e) => {
      const minTime = new Date(e.minTime);
      const maxTime = new Date(e.maxTime);
      return sum + Math.floor((maxTime.getTime() - minTime.getTime()) / 1000);
    }, 0);

    return {
      pageviews,
      visitors,
      visits,
      bounces,
      totaltime,
    };
  }

  async getWebsiteDateRange(websiteId: string) {
    const result = await this.websiteEventRepository
      .createQueryBuilder('event')
      .select('MIN(event.createdAt)', 'startDate')
      .addSelect('MAX(event.createdAt)', 'endDate')
      .where('event.websiteId = :websiteId', { websiteId })
      .andWhere('event.createdAt >= :startDate', {
        startDate: new Date(DEFAULT_RESET_DATE),
      })
      .getRawOne();

    return result || null;
  }
}
