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
  ) {}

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
    } = payload;

    const sourceId = websiteId || pixelId || linkId;

    if (!sourceId) {
      throw new BadRequestException(
        'Exactly one of website, link, or pixel must be provided',
      );
    }

    // Validate source exists
    if (websiteId) {
      const website = await this.websiteRepository.findOne({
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
    console.log(`[GeoIP] payload: ${JSON.stringify(payload)}`);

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

    console.log('[GeoIP] ========== IP地理位置解析开始 ==========');
    console.log(`[GeoIP] 步骤1 - IP地址获取:`);
    console.log(`  - payload.ip: ${payloadIp || '(空)'}`);
    console.log(`  - x-forwarded-for: ${forwardedFor || '(空)'}`);
    console.log(`  - x-real-ip: ${realIp || '(空)'}`);
    console.log(`  - request.ip: ${requestIp || '(空)'}`);
    console.log(`  - socket.remoteAddress: ${socketRemoteAddress || '(空)'}`);
    console.log(
      `  - connection.remoteAddress: ${connectionRemoteAddress || '(空)'}`,
    );
    console.log(`  - 最终使用IP: ${ip || '(未获取到IP)'}`);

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
        console.log(`[GeoIP] 步骤2 - 开始解析IP地址: ${ip}`);
        const geoInfo = await getGeoIPWithCache(ip);
        country = geoInfo.country || null;
        region = geoInfo.region || null;
        city = geoInfo.city || null;

        // 如果解析不到国家，默认使用"CN"
        if (!country) {
          country = 'CN';
          console.log(`[GeoIP] ⚠️  IP ${ip} 解析失败，使用默认值: 中国CN`);
        }

        // 如果解析不到州/省，默认使用"北京市"
        if (!region) {
          region = '北京市';
          console.log(`[GeoIP] ⚠️  IP ${ip} 州/省解析失败，使用默认值: 北京市`);
        }

        // 如果解析不到县/市，默认使用"北京市"
        if (!city) {
          city = '北京市';
          console.log(`[GeoIP] ⚠️  IP ${ip} 县/市解析失败，使用默认值: 北京市`);
        }

        console.log(`[GeoIP] 步骤3 - 解析结果:`);
        console.log(`  - country: ${country || '(空)'}`);
        console.log(`  - region: ${region || '(空)'}`);
        console.log(`  - city: ${city || '(空)'}`);

        if (country) {
          console.log(
            `[GeoIP] ✅ IP ${ip} 解析成功: ${country} ${region || ''} ${city || ''}`,
          );
        }
      } catch (error: any) {
        console.error(`[GeoIP] ❌ IP ${ip} 解析异常:`, error?.message || error);
        console.error(`[GeoIP] 错误堆栈:`, error?.stack);
      }
    } else {
      console.warn('[GeoIP] ⚠️  未获取到IP地址，无法解析地理位置');
    }

    console.log(`[GeoIP] ========== IP地理位置解析结束 ==========\n`);

    const sessionId = id
      ? uuid(sourceId, id)
      : uuid(sourceId, ip, userAgent, sessionSalt);

    // Create session if needed
    const existingSession = await this.sessionRepository.findOne({
      where: { id: sessionId, websiteId: sourceId },
    });

    if (!existingSession) {
      console.log(`[GeoIP] 创建新Session，保存地理位置信息:`);
      console.log(`  - country: ${country || '(空)'}`);
      console.log(`  - region: ${region || '(空)'}`);
      console.log(`  - city: ${city || '(空)'}`);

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
      console.log(`[GeoIP] ✅ Session已创建并保存地理位置信息`);
    } else {
      console.log(`[GeoIP] Session已存在，当前地理位置信息:`);
      console.log(`  - country: ${existingSession.country || '(空)'}`);
      console.log(`  - region: ${existingSession.region || '(空)'}`);
      console.log(`  - city: ${existingSession.city || '(空)'}`);

      // 如果session已存在但地理位置信息为空，尝试更新
      if (
        (!existingSession.country || existingSession.country === '未知') &&
        country
      ) {
        console.log(`[GeoIP] 更新Session的地理位置信息:`);
        console.log(`  - 新country: ${country}`);
        console.log(`  - 新region: ${region || '(空)'}`);
        console.log(`  - 新city: ${city || '(空)'}`);

        await this.sessionRepository.update(
          { id: sessionId, websiteId: sourceId },
          {
            country: country || existingSession.country,
            region: region || existingSession.region,
            city: city || existingSession.city,
          },
        );
        console.log(`[GeoIP] ✅ Session地理位置信息已更新`);
      } else {
        console.log(`[GeoIP] Session已有地理位置信息，无需更新`);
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

      const websiteEventId = uuid();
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
        tag,
        hostname: hostname || urlDomain,
        createdAt,
      });

      await this.websiteEventRepository.save(websiteEvent);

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
