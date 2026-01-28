import {
  Injectable,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { startOfHour, startOfMonth } from '../../common/utils/date-fns.util';
import { Website } from '../../entities/website.entity';
import { Link } from '../../entities/link.entity';
import { Pixel } from '../../entities/pixel.entity';
import { Session } from '../../entities/session.entity';
import { WebsiteEvent } from '../../entities/website-event.entity';
import { EventData } from '../../entities/event-data.entity';
import { SessionData } from '../../entities/session-data.entity';
import { Revenue } from '../../entities/revenue.entity';
import { uuid } from '../../common/utils/uuid.util';
import { hash, secret } from '../../common/utils/crypto.util';
import {
  URL_LENGTH,
  PAGE_TITLE_LENGTH,
  EVENT_NAME_LENGTH,
} from '../../constant/Constants';
import { COLLECTION_TYPE, EVENT_TYPE } from '../../constant/EventTypes';
import {
  flattenJSON,
  DATA_TYPE,
  getStringValue,
} from '../../common/utils/data.util';
import {
  safeDecodeURI,
  safeDecodeURIComponent,
} from '../../common/utils/url.util';
import {
  detectBrowser,
  detectOS,
  detectDevice,
} from '../../common/utils/detect.util';
import { getGeoIPWithCache } from '../../common/utils/geoip.util';
import { stripPort } from '../../common/utils/ip.util';
import { SendEventDto } from './dto/send-event.dto';
import { RedisCacheService } from '../../redis/redis-cache.service';
import { RedisPrefixWebsiteDomain } from '../../constant/RedisKeyPrefix';
import { WEBSITE_DOMAIN_CACHE_TTL } from '../../constant/LengthOfTime';

@Injectable()
export class SendService {
  constructor(
    @InjectRepository(Website)
    private websiteRepository: Repository<Website>,
    @InjectRepository(Link)
    private linkRepository: Repository<Link>,
    @InjectRepository(Pixel)
    private pixelRepository: Repository<Pixel>,
    @InjectRepository(Session)
    private sessionRepository: Repository<Session>,
    @InjectRepository(WebsiteEvent)
    private websiteEventRepository: Repository<WebsiteEvent>,
    @InjectRepository(EventData)
    private eventDataRepository: Repository<EventData>,
    @InjectRepository(SessionData)
    private sessionDataRepository: Repository<SessionData>,
    @InjectRepository(Revenue)
    private revenueRepository: Repository<Revenue>,
    private dataSource: DataSource,
    private jwtService: JwtService,
    private configService: ConfigService,
    private redisCacheService: RedisCacheService,
  ) {}

  private normalizeHost(value?: string | null): { host: string; hostname: string; hasPort: boolean } | null {
    if (!value) {
      return null;
    }
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }
    try {
      const url = trimmed.startsWith('http://') || trimmed.startsWith('https://')
        ? new URL(trimmed)
        : new URL(`http://${trimmed}`);
      const host = url.host.toLowerCase();
      const hostname = url.hostname.toLowerCase();
      return { host, hostname, hasPort: host.includes(':') };
    } catch {
      return null;
    }
  }

  private normalizeId(value: unknown): string | null {
    if (typeof value !== 'string') {
      return null;
    }
    const trimmed = value.trim();
    return trimmed ? trimmed : null;
  }

  private normalizeDurationValue(value: unknown): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (typeof value === 'number' && Number.isFinite(value)) {
      return `${Math.max(0, Math.floor(value))}`;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) {
        return null;
      }
      const parsed = Number(trimmed);
      if (Number.isFinite(parsed)) {
        return `${Math.max(0, Math.floor(parsed))}`;
      }
      return trimmed;
    }
    return null;
  }

  private normalizeExtraInfos(value: unknown): string | null {
    if (value === null || value === undefined) {
      return null;
    }
    if (typeof value === 'string') {
      const trimmed = value.trim();
      return trimmed ? trimmed : null;
    }
    try {
      return JSON.stringify(value);
    } catch {
      return null;
    }
  }

  private extractReportedHost(
    payloadHostname?: string,
    payloadUrl?: string,
    payloadReferrer?: string,
    request?: Request | any,
  ): string | null {
    const candidates = [
      payloadHostname,
      payloadUrl,
      payloadReferrer,
      request?.headers?.referer,
    ];
    for (const candidate of candidates) {
      const parsed = this.normalizeHost(candidate);
      if (parsed?.host) {
        return parsed.host;
      }
    }
    return null;
  }

  private async getWebsiteDomainCached(
    websiteId: string,
    fallbackDomain?: string | null,
  ): Promise<string | null> {
    const key = `${RedisPrefixWebsiteDomain}${websiteId}`;
    try {
      const cached = await this.redisCacheService.cacheGet(key);
      if (cached !== null && cached !== undefined) {
        return cached || null;
      }
    } catch {
      // Redis异常时降级，直接使用数据库值
      return fallbackDomain?.trim() || null;
    }

    const value = fallbackDomain?.trim() || '';
    try {
      await this.redisCacheService.cacheSet(key, value, WEBSITE_DOMAIN_CACHE_TTL);
    } catch {
      // Redis异常时忽略缓存写入
    }
    return value || null;
  }

  private isDomainMatch(expected: string, reportedHost: string): boolean {
    const expectedParsed = this.normalizeHost(expected);
    const reportedParsed = this.normalizeHost(reportedHost);
    if (!expectedParsed || !reportedParsed) {
      return false;
    }
    if (expectedParsed.hasPort && reportedParsed.hasPort) {
      return expectedParsed.host === reportedParsed.host;
    }
    return expectedParsed.hostname === reportedParsed.hostname;
  }

  async sendEvent(sendEventDto: SendEventDto, request: Request | any) {
    const { type, payload } = sendEventDto;
    const {
      website: websiteId,
      pixel: pixelId,
      link: linkId,
      hostname,
      screen,
      language,
      url,
      referrer,
      name,
      data,
      title,
      tag,
      timestamp,
      id,
      eventId,
      duration,
      durationId,
      currentDurationId,
      preDurationId,
      extraInfos,
    } = payload;

    const sourceId = websiteId || pixelId || linkId;

    if (!sourceId) {
      throw new BadRequestException(
        'Exactly one of website, link, or pixel must be provided',
      );
    }

    // Validate source exists
    let website: Website | null = null;
    if (websiteId) {
      website = await this.websiteRepository.findOne({
        where: { id: websiteId, deletedAt: null },
      });
      if (!website) {
        throw new BadRequestException('Website not found.');
      }
    } else if (linkId) {
      const link = await this.linkRepository.findOne({
        where: { id: linkId, deletedAt: null },
      });
      if (!link) {
        throw new BadRequestException('Link not found.');
      }
    } else if (pixelId) {
      const pixel = await this.pixelRepository.findOne({
        where: { id: pixelId, deletedAt: null },
      });
      if (!pixel) {
        throw new BadRequestException('Pixel not found.');
      }
    }

    // 校验上报域名与项目配置域名一致（仅网站上报）
    if (websiteId && website) {
      const reportedHost = this.extractReportedHost(
        hostname,
        url,
        referrer,
        request,
      );
      if (!reportedHost) {
        throw new BadRequestException('Hostname not found in payload.');
      }

      const expectedDomain = await this.getWebsiteDomainCached(
        websiteId,
        website.domain,
      );
      if (!expectedDomain) {
        throw new ForbiddenException('Website domain not configured.');
      } else if (!this.isDomainMatch(expectedDomain, reportedHost)) {
        throw new ForbiddenException('Domain mismatch.');
      }
    }

    // TODO: Bot check (需要安装isbot包)
    // TODO: IP block check (需要实现hasBlockedIp)
    // TODO: Get client info (需要实现getClientInfo，涉及maxmind等)

    const createdAt = timestamp ? new Date(timestamp * 1000) : new Date();
    const now = Math.floor(Date.now() / 1000);

    const sessionSalt = hash(startOfMonth(createdAt).toUTCString());
    const visitSalt = hash(startOfHour(createdAt).toUTCString());

    // Get client info
    // Express request.headers is an object, not a Headers API
    const userAgent = payload.userAgent || request.headers['user-agent'] || '';

    // 获取IP地址（多种方式，按优先级）
    // 优先级：payload.ip > x-forwarded-for > x-real-ip > request.ip > socket.remoteAddress > connection.remoteAddress
    const payloadIp = payload.ip;
    const forwardedFor = (request.headers['x-forwarded-for'] as string)
      ?.split(',')[0]
      ?.trim();
    const realIp = request.headers['x-real-ip'] as string;
    const requestIp = (request as any).ip;
    const socketRemoteAddress = (request as any).socket?.remoteAddress;
    const connectionRemoteAddress = (request as any).connection?.remoteAddress;

    // 尝试多个IP来源
    let ip =
      payloadIp ||
      forwardedFor ||
      realIp ||
      requestIp ||
      socketRemoteAddress ||
      connectionRemoteAddress ||
      '';

    // 处理IPv6映射的IPv4地址格式 (::ffff:127.0.0.1 -> 127.0.0.1)
    if (ip && ip.startsWith('::ffff:')) {
      ip = ip.replace('::ffff:', '');
    }

    // 处理IPv6格式的本地地址 (::1 -> 127.0.0.1)
    if (ip === '::1') {
      ip = '127.0.0.1';
    }

    // 去除端口号（如果有）
    if (ip) {
      ip = stripPort(ip);
    }

    // 如果 payload 中没有提供 browser/os/device，则从 userAgent 解析
    const browser = payload.browser || detectBrowser(userAgent);
    const os = payload.os || detectOS(userAgent);
    const device = payload.device || detectDevice(userAgent, screen);

    // 解析IP地址获取地理位置信息（支持中国IP）
    let country: string | null = null;
    let region: string | null = null;
    let city: string | null = null;

    if (ip) {
      try {
        const geoInfo = await getGeoIPWithCache(ip);
        country = geoInfo.country || null;
        region = geoInfo.region || null;
        city = geoInfo.city || null;

        // 如果解析不到国家，默认使用"CN"
        if (!country) {
          country = 'CN';
        }

        // 如果解析不到州/省，默认使用"北京市"
        if (!region) {
          region = '北京市';
        }

        // 如果解析不到县/市，默认使用"北京市"
        if (!city) {
          city = '北京市';
        }
      } catch (error: any) {
        // 静默处理错误，使用默认值
      }
    }

    const sessionId = id
      ? uuid(sourceId, id)
      : uuid(sourceId, ip, userAgent, sessionSalt);

    // Create session if needed
    const existingSession = await this.sessionRepository.findOne({
      where: { id: sessionId, websiteId: sourceId },
    });

    if (!existingSession) {
      const session = this.sessionRepository.create({
        id: sessionId,
        websiteId: sourceId,
        browser,
        os,
        device,
        screen: screen || null,
        language: language || null,
        country,
        region,
        city,
        distinctId: id || null,
        createdAt,
      });
      await this.sessionRepository.save(session);
    } else {
      // 如果session已存在但地理位置信息为空，尝试更新
      if (
        (!existingSession.country || existingSession.country === '未知') &&
        country
      ) {
        await this.sessionRepository.update(
          { id: sessionId, websiteId: sourceId },
          {
            country: country || existingSession.country,
            region: region || existingSession.region,
            city: city || existingSession.city,
          },
        );
      }
    }

    // Visit info
    let visitId = uuid(sessionId, visitSalt);
    let iat = now;

    // Expire visit after 30 minutes
    if (!timestamp && now - iat > 1800) {
      visitId = uuid(sessionId, visitSalt);
      iat = now;
    }

    if (type === COLLECTION_TYPE.EVENT) {
      const base = hostname ? `https://${hostname}` : 'https://localhost';
      const currentUrl = new URL(url || '/', base);

      let urlPath =
        currentUrl.pathname === '/undefined'
          ? ''
          : currentUrl.pathname + currentUrl.hash;
      const urlQuery = currentUrl.search.substring(1);
      const urlDomain = currentUrl.hostname.replace(/^www./, '');

      let referrerPath: string;
      let referrerQuery: string;
      let referrerDomain: string;

      // UTM Params
      const utmSource = currentUrl.searchParams.get('utm_source');
      const utmMedium = currentUrl.searchParams.get('utm_medium');
      const utmCampaign = currentUrl.searchParams.get('utm_campaign');
      const utmContent = currentUrl.searchParams.get('utm_content');
      const utmTerm = currentUrl.searchParams.get('utm_term');

      // Click IDs
      const gclid = currentUrl.searchParams.get('gclid');
      const fbclid = currentUrl.searchParams.get('fbclid');
      const msclkid = currentUrl.searchParams.get('msclkid');
      const ttclid = currentUrl.searchParams.get('ttclid');
      const lifatid = currentUrl.searchParams.get('li_fat_id');
      const twclid = currentUrl.searchParams.get('twclid');

      if (process.env.REMOVE_TRAILING_SLASH) {
        urlPath = urlPath.replace(/\/(?=(#.*)?$)/, '');
      }

      if (referrer) {
        const referrerUrl = new URL(referrer, base);
        referrerPath = referrerUrl.pathname;
        referrerQuery = referrerUrl.search.substring(1);
        referrerDomain = referrerUrl.hostname.replace(/^www\./, '');
      }

      const eventType = linkId
        ? EVENT_TYPE.LINK_EVENT
        : pixelId
          ? EVENT_TYPE.PIXEL_EVENT
          : name
            ? EVENT_TYPE.CUSTOM_EVENT
            : EVENT_TYPE.PAGE_VIEW;

      const rawEventId = eventId ?? (payload as any).event_id;
      const rawDurationId =
        durationId ??
        currentDurationId ??
        (payload as any).duration_id ??
        (payload as any).current_duration_id;
      const rawPreDurationId = preDurationId ?? (payload as any).pre_duration_id;
      const rawExtraInfos = extraInfos ?? (payload as any).extra_infos;

      const normalizedEventId = this.normalizeId(rawEventId) || uuid();
      const normalizedDurationId =
        this.normalizeId(rawDurationId) || normalizedEventId;
      const normalizedPreDurationId = this.normalizeId(rawPreDurationId);
      const previousDurationId = normalizedPreDurationId;
      const durationValue = this.normalizeDurationValue(
        duration ?? (payload as any).duration,
      );
      const extraInfosValue = this.normalizeExtraInfos(rawExtraInfos);
      const isSameDurationId =
        previousDurationId && previousDurationId === normalizedDurationId;
      const currentDuration =
        durationValue && (!previousDurationId || isSameDurationId)
          ? durationValue
          : null;
      const websiteEventId = normalizedEventId;
      const websiteEvent = this.websiteEventRepository.create({
        id: websiteEventId,
        websiteId: sourceId,
        sessionId,
        visitId,
        eventType,
        urlPath: safeDecodeURI(urlPath)?.substring(0, URL_LENGTH),
        urlQuery: urlQuery?.substring(0, URL_LENGTH),
        utmSource,
        utmMedium,
        utmCampaign,
        utmContent,
        utmTerm,
        referrerPath: safeDecodeURI(referrerPath)?.substring(0, URL_LENGTH),
        referrerQuery: referrerQuery?.substring(0, URL_LENGTH),
        referrerDomain: referrerDomain?.substring(0, URL_LENGTH),
        pageTitle: safeDecodeURIComponent(title)?.substring(
          0,
          PAGE_TITLE_LENGTH,
        ),
        gclid,
        fbclid,
        msclkid,
        ttclid,
        lifatid,
        twclid,
        eventName: name ? name.substring(0, EVENT_NAME_LENGTH) : null,
        duration: currentDuration?.substring(0, 12),
        durationId: normalizedDurationId?.substring(0, 36),
        preDurationId: normalizedPreDurationId?.substring(0, 36),
        extraInfos: extraInfosValue?.substring(0, 500),
        tag,
        hostname: hostname || urlDomain,
        createdAt,
      });

      await this.websiteEventRepository.save(websiteEvent);

      if (
        eventType === EVENT_TYPE.PAGE_VIEW &&
        durationValue &&
        previousDurationId &&
        !isSameDurationId
      ) {
        await this.websiteEventRepository.update(
          { websiteId: sourceId, durationId: previousDurationId },
          { duration: durationValue?.substring(0, 12) },
        );
      }

      // Save event data if provided
      if (data) {
        const jsonKeys = flattenJSON(data);
        const eventDataRecords = jsonKeys.map((keyValue) => ({
          id: uuid(),
          websiteId: sourceId,
          websiteEventId,
          dataKey: keyValue.key,
          stringValue: getStringValue(keyValue.value, keyValue.dataType),
          numberValue:
            keyValue.dataType === DATA_TYPE.number ? keyValue.value : null,
          dateValue:
            keyValue.dataType === DATA_TYPE.date
              ? new Date(keyValue.value)
              : null,
          dataType: keyValue.dataType,
          createdAt,
        }));

        await this.eventDataRepository.save(eventDataRecords);

        // Save revenue if present
        const revenue = data.revenue;
        const currency = data.currency;
        if (revenue && typeof revenue === 'number' && revenue > 0 && currency) {
          const revenueRecord = this.revenueRepository.create({
            id: uuid(),
            websiteId: sourceId,
            sessionId,
            eventId: websiteEventId,
            eventName: name?.substring(0, EVENT_NAME_LENGTH),
            currency,
            revenue,
            createdAt,
          });
          await this.revenueRepository.save(revenueRecord);
        }
      }
    } else if (type === COLLECTION_TYPE.IDENTIFY) {
      if (data) {
        const jsonKeys = flattenJSON(data);
        const sessionDataRecords = jsonKeys.map((keyValue) => ({
          id: uuid(),
          websiteId: sourceId,
          sessionId,
          dataKey: keyValue.key,
          stringValue: getStringValue(keyValue.value, keyValue.dataType),
          numberValue:
            keyValue.dataType === DATA_TYPE.number ? keyValue.value : null,
          dateValue:
            keyValue.dataType === DATA_TYPE.date
              ? new Date(keyValue.value)
              : null,
          dataType: keyValue.dataType,
          distinctId: id || null,
          createdAt,
        }));

        // Update or insert session data
        for (const record of sessionDataRecords) {
          const existing = await this.sessionDataRepository.findOne({
            where: { sessionId: record.sessionId, dataKey: record.dataKey },
          });

          if (existing) {
            await this.sessionDataRepository.update(existing.id, {
              stringValue: record.stringValue,
              numberValue: record.numberValue,
              dateValue: record.dateValue,
              dataType: record.dataType,
            });
          } else {
            await this.sessionDataRepository.save(record);
          }
        }
      }
    }

    // Generate cache token
    const token = this.jwtService.sign(
      { websiteId: sourceId, sessionId, visitId, iat },
      { expiresIn: '1h' },
    );

    return {
      cache: token,
      sessionId,
      visitId,
    };
  }
}
