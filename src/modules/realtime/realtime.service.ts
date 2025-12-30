import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { Session } from '../../entities/session.entity';
import { subMinutes, startOfMinute } from '../../common/utils/date-fns.util';
import { REALTIME_RANGE } from '../../constant/Constants';

@Injectable()
export class RealtimeService {
  constructor(
    @InjectRepository(WebsiteEvent)
    private websiteEventRepository: Repository<WebsiteEvent>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
  ) {}

  async getRealtimeData(websiteId: string, startDate?: Date, endDate?: Date) {
    const start =
      startDate || subMinutes(startOfMinute(new Date()), REALTIME_RANGE);
    const end = endDate || new Date();

    // Get recent activity
    const activity = await this.websiteEventRepository
      .createQueryBuilder('event')
      .select([
        'event.session_id as sessionId',
        'event.event_name as eventName',
        'event.created_at as createdAt',
        'event.url_path as urlPath',
        'event.referrer_domain as referrerDomain',
      ])
      .leftJoin(
        'session',
        'session',
        'session.session_id = event.session_id AND session.website_id = event.website_id',
      )
      .addSelect('session.browser', 'browser')
      .addSelect('session.os', 'os')
      .addSelect('session.device', 'device')
      .addSelect('session.country', 'country')
      .where('event.website_id = :websiteId', { websiteId })
      .andWhere('event.created_at >= :startDate', { startDate: start })
      .andWhere('event.created_at <= :endDate', { endDate: end })
      .orderBy('event.created_at', 'DESC')
      .limit(100)
      .getRawMany();

    // Get pageview stats (simplified - by minute)
    const pageviews = await this.websiteEventRepository
      .createQueryBuilder('event')
      .select('DATE_FORMAT(event.created_at, "%Y-%m-%d %H:%i:00")', 'x')
      .addSelect('COUNT(*)', 'y')
      .where('event.website_id = :websiteId', { websiteId })
      .andWhere('event.created_at >= :startDate', { startDate: start })
      .andWhere('event.created_at <= :endDate', { endDate: end })
      .andWhere('event.event_type != :eventType', { eventType: 2 })
      .groupBy('x')
      .orderBy('x', 'ASC')
      .getRawMany();

    // Get session stats
    const sessions = await this.websiteEventRepository
      .createQueryBuilder('event')
      .select('DATE_FORMAT(event.created_at, "%Y-%m-%d %H:%i:00")', 'x')
      .addSelect('COUNT(DISTINCT event.session_id)', 'y')
      .where('event.website_id = :websiteId', { websiteId })
      .andWhere('event.created_at >= :startDate', { startDate: start })
      .andWhere('event.created_at <= :endDate', { endDate: end })
      .andWhere('event.event_type != :eventType', { eventType: 2 })
      .groupBy('x')
      .orderBy('x', 'ASC')
      .getRawMany();

    // Process activity data
    const uniques = new Set();
    const countries: Record<string, number> = {};
    const urls: Record<string, number> = {};
    const referrers: Record<string, number> = {};
    const events: any[] = [];

    activity.reverse().forEach((event: any) => {
      const { sessionId, urlPath, referrerDomain, country, eventName } = event;

      if (!uniques.has(sessionId)) {
        uniques.add(sessionId);
        if (country) {
          countries[country] = (countries[country] || 0) + 1;
        }
        events.push({ __type: 'session', ...event });
      }

      if (urlPath) {
        urls[urlPath] = (urls[urlPath] || 0) + 1;
      }
      if (referrerDomain) {
        referrers[referrerDomain] = (referrers[referrerDomain] || 0) + 1;
      }

      events.push({
        __type: eventName ? 'event' : 'pageview',
        ...event,
      });
    });

    return {
      countries,
      urls,
      referrers,
      events: events.reverse(),
      series: {
        views: pageviews.map((p: any) => ({ x: p.x, y: Number(p.y) })),
        visitors: sessions.map((s: any) => ({ x: s.x, y: Number(s.y) })),
      },
      totals: {
        views: pageviews.reduce((sum: number, p: any) => sum + Number(p.y), 0),
        visitors: sessions.reduce(
          (sum: number, s: any) => sum + Number(s.y),
          0,
        ),
        events: activity.filter((e: any) => e.eventName).length,
        countries: Object.keys(countries).length,
      },
      timestamp: Date.now(),
    };
  }
}
