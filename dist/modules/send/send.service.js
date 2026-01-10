"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SendService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const jwt_1 = require("@nestjs/jwt");
const config_1 = require("@nestjs/config");
const date_fns_util_1 = require("../../common/utils/date-fns.util");
const website_entity_1 = require("../../entities/website.entity");
const link_entity_1 = require("../../entities/link.entity");
const pixel_entity_1 = require("../../entities/pixel.entity");
const session_entity_1 = require("../../entities/session.entity");
const website_event_entity_1 = require("../../entities/website-event.entity");
const event_data_entity_1 = require("../../entities/event-data.entity");
const session_data_entity_1 = require("../../entities/session-data.entity");
const revenue_entity_1 = require("../../entities/revenue.entity");
const uuid_util_1 = require("../../common/utils/uuid.util");
const crypto_util_1 = require("../../common/utils/crypto.util");
const Constants_1 = require("../../constant/Constants");
const EventTypes_1 = require("../../constant/EventTypes");
const data_util_1 = require("../../common/utils/data.util");
const url_util_1 = require("../../common/utils/url.util");
const detect_util_1 = require("../../common/utils/detect.util");
const geoip_util_1 = require("../../common/utils/geoip.util");
const ip_util_1 = require("../../common/utils/ip.util");
let SendService = class SendService {
    constructor(websiteRepository, linkRepository, pixelRepository, sessionRepository, websiteEventRepository, eventDataRepository, sessionDataRepository, revenueRepository, dataSource, jwtService, configService) {
        this.websiteRepository = websiteRepository;
        this.linkRepository = linkRepository;
        this.pixelRepository = pixelRepository;
        this.sessionRepository = sessionRepository;
        this.websiteEventRepository = websiteEventRepository;
        this.eventDataRepository = eventDataRepository;
        this.sessionDataRepository = sessionDataRepository;
        this.revenueRepository = revenueRepository;
        this.dataSource = dataSource;
        this.jwtService = jwtService;
        this.configService = configService;
    }
    async sendEvent(sendEventDto, request) {
        const { type, payload } = sendEventDto;
        const { website: websiteId, pixel: pixelId, link: linkId, hostname, screen, language, url, referrer, name, data, title, tag, timestamp, id, } = payload;
        const sourceId = websiteId || pixelId || linkId;
        if (!sourceId) {
            throw new common_1.BadRequestException('Exactly one of website, link, or pixel must be provided');
        }
        if (websiteId) {
            const website = await this.websiteRepository.findOne({
                where: { id: websiteId, deletedAt: null },
            });
            if (!website) {
                throw new common_1.BadRequestException('Website not found.');
            }
        }
        else if (linkId) {
            const link = await this.linkRepository.findOne({
                where: { id: linkId, deletedAt: null },
            });
            if (!link) {
                throw new common_1.BadRequestException('Link not found.');
            }
        }
        else if (pixelId) {
            const pixel = await this.pixelRepository.findOne({
                where: { id: pixelId, deletedAt: null },
            });
            if (!pixel) {
                throw new common_1.BadRequestException('Pixel not found.');
            }
        }
        const createdAt = timestamp ? new Date(timestamp * 1000) : new Date();
        const now = Math.floor(Date.now() / 1000);
        const sessionSalt = (0, crypto_util_1.hash)((0, date_fns_util_1.startOfMonth)(createdAt).toUTCString());
        const visitSalt = (0, crypto_util_1.hash)((0, date_fns_util_1.startOfHour)(createdAt).toUTCString());
        const userAgent = payload.userAgent || request.headers['user-agent'] || '';
        console.log(`[GeoIP] payload: ${JSON.stringify(payload)}`);
        const payloadIp = payload.ip;
        const forwardedFor = request.headers['x-forwarded-for']
            ?.split(',')[0]
            ?.trim();
        const realIp = request.headers['x-real-ip'];
        const requestIp = request.ip;
        const socketRemoteAddress = request.socket?.remoteAddress;
        const connectionRemoteAddress = request.connection?.remoteAddress;
        let ip = payloadIp ||
            forwardedFor ||
            realIp ||
            requestIp ||
            socketRemoteAddress ||
            connectionRemoteAddress ||
            '';
        if (ip && ip.startsWith('::ffff:')) {
            ip = ip.replace('::ffff:', '');
        }
        if (ip === '::1') {
            ip = '127.0.0.1';
        }
        if (ip) {
            ip = (0, ip_util_1.stripPort)(ip);
        }
        console.log('[GeoIP] ========== IP地理位置解析开始 ==========');
        console.log(`[GeoIP] 步骤1 - IP地址获取:`);
        console.log(`  - payload.ip: ${payloadIp || '(空)'}`);
        console.log(`  - x-forwarded-for: ${forwardedFor || '(空)'}`);
        console.log(`  - x-real-ip: ${realIp || '(空)'}`);
        console.log(`  - request.ip: ${requestIp || '(空)'}`);
        console.log(`  - socket.remoteAddress: ${socketRemoteAddress || '(空)'}`);
        console.log(`  - connection.remoteAddress: ${connectionRemoteAddress || '(空)'}`);
        console.log(`  - 最终使用IP: ${ip || '(未获取到IP)'}`);
        const browser = payload.browser || (0, detect_util_1.detectBrowser)(userAgent);
        const os = payload.os || (0, detect_util_1.detectOS)(userAgent);
        const device = payload.device || (0, detect_util_1.detectDevice)(userAgent, screen);
        let country = null;
        let region = null;
        let city = null;
        if (ip) {
            try {
                console.log(`[GeoIP] 步骤2 - 开始解析IP地址: ${ip}`);
                const geoInfo = await (0, geoip_util_1.getGeoIPWithCache)(ip);
                country = geoInfo.country || null;
                region = geoInfo.region || null;
                city = geoInfo.city || null;
                if (!country) {
                    country = 'CN';
                    console.log(`[GeoIP] ⚠️  IP ${ip} 解析失败，使用默认值: 中国CN`);
                }
                if (!region) {
                    region = '北京市';
                    console.log(`[GeoIP] ⚠️  IP ${ip} 州/省解析失败，使用默认值: 北京市`);
                }
                if (!city) {
                    city = '北京市';
                    console.log(`[GeoIP] ⚠️  IP ${ip} 县/市解析失败，使用默认值: 北京市`);
                }
                console.log(`[GeoIP] 步骤3 - 解析结果:`);
                console.log(`  - country: ${country || '(空)'}`);
                console.log(`  - region: ${region || '(空)'}`);
                console.log(`  - city: ${city || '(空)'}`);
                if (country) {
                    console.log(`[GeoIP] ✅ IP ${ip} 解析成功: ${country} ${region || ''} ${city || ''}`);
                }
            }
            catch (error) {
                console.error(`[GeoIP] ❌ IP ${ip} 解析异常:`, error?.message || error);
                console.error(`[GeoIP] 错误堆栈:`, error?.stack);
            }
        }
        else {
            console.warn('[GeoIP] ⚠️  未获取到IP地址，无法解析地理位置');
        }
        console.log(`[GeoIP] ========== IP地理位置解析结束 ==========\n`);
        const sessionId = id
            ? (0, uuid_util_1.uuid)(sourceId, id)
            : (0, uuid_util_1.uuid)(sourceId, ip, userAgent, sessionSalt);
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
        }
        else {
            console.log(`[GeoIP] Session已存在，当前地理位置信息:`);
            console.log(`  - country: ${existingSession.country || '(空)'}`);
            console.log(`  - region: ${existingSession.region || '(空)'}`);
            console.log(`  - city: ${existingSession.city || '(空)'}`);
            if ((!existingSession.country || existingSession.country === '未知') &&
                country) {
                console.log(`[GeoIP] 更新Session的地理位置信息:`);
                console.log(`  - 新country: ${country}`);
                console.log(`  - 新region: ${region || '(空)'}`);
                console.log(`  - 新city: ${city || '(空)'}`);
                await this.sessionRepository.update({ id: sessionId, websiteId: sourceId }, {
                    country: country || existingSession.country,
                    region: region || existingSession.region,
                    city: city || existingSession.city,
                });
                console.log(`[GeoIP] ✅ Session地理位置信息已更新`);
            }
            else {
                console.log(`[GeoIP] Session已有地理位置信息，无需更新`);
            }
        }
        let visitId = (0, uuid_util_1.uuid)(sessionId, visitSalt);
        let iat = now;
        if (!timestamp && now - iat > 1800) {
            visitId = (0, uuid_util_1.uuid)(sessionId, visitSalt);
            iat = now;
        }
        if (type === EventTypes_1.COLLECTION_TYPE.EVENT) {
            const base = hostname ? `https://${hostname}` : 'https://localhost';
            const currentUrl = new URL(url || '/', base);
            let urlPath = currentUrl.pathname === '/undefined'
                ? ''
                : currentUrl.pathname + currentUrl.hash;
            const urlQuery = currentUrl.search.substring(1);
            const urlDomain = currentUrl.hostname.replace(/^www./, '');
            let referrerPath;
            let referrerQuery;
            let referrerDomain;
            const utmSource = currentUrl.searchParams.get('utm_source');
            const utmMedium = currentUrl.searchParams.get('utm_medium');
            const utmCampaign = currentUrl.searchParams.get('utm_campaign');
            const utmContent = currentUrl.searchParams.get('utm_content');
            const utmTerm = currentUrl.searchParams.get('utm_term');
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
                ? EventTypes_1.EVENT_TYPE.LINK_EVENT
                : pixelId
                    ? EventTypes_1.EVENT_TYPE.PIXEL_EVENT
                    : name
                        ? EventTypes_1.EVENT_TYPE.CUSTOM_EVENT
                        : EventTypes_1.EVENT_TYPE.PAGE_VIEW;
            const websiteEventId = (0, uuid_util_1.uuid)();
            const websiteEvent = this.websiteEventRepository.create({
                id: websiteEventId,
                websiteId: sourceId,
                sessionId,
                visitId,
                eventType,
                urlPath: (0, url_util_1.safeDecodeURI)(urlPath)?.substring(0, Constants_1.URL_LENGTH),
                urlQuery: urlQuery?.substring(0, Constants_1.URL_LENGTH),
                utmSource,
                utmMedium,
                utmCampaign,
                utmContent,
                utmTerm,
                referrerPath: (0, url_util_1.safeDecodeURI)(referrerPath)?.substring(0, Constants_1.URL_LENGTH),
                referrerQuery: referrerQuery?.substring(0, Constants_1.URL_LENGTH),
                referrerDomain: referrerDomain?.substring(0, Constants_1.URL_LENGTH),
                pageTitle: (0, url_util_1.safeDecodeURIComponent)(title)?.substring(0, Constants_1.PAGE_TITLE_LENGTH),
                gclid,
                fbclid,
                msclkid,
                ttclid,
                lifatid,
                twclid,
                eventName: name ? name.substring(0, Constants_1.EVENT_NAME_LENGTH) : null,
                tag,
                hostname: hostname || urlDomain,
                createdAt,
            });
            await this.websiteEventRepository.save(websiteEvent);
            if (data) {
                const jsonKeys = (0, data_util_1.flattenJSON)(data);
                const eventDataRecords = jsonKeys.map((keyValue) => ({
                    id: (0, uuid_util_1.uuid)(),
                    websiteId: sourceId,
                    websiteEventId,
                    dataKey: keyValue.key,
                    stringValue: (0, data_util_1.getStringValue)(keyValue.value, keyValue.dataType),
                    numberValue: keyValue.dataType === data_util_1.DATA_TYPE.number ? keyValue.value : null,
                    dateValue: keyValue.dataType === data_util_1.DATA_TYPE.date
                        ? new Date(keyValue.value)
                        : null,
                    dataType: keyValue.dataType,
                    createdAt,
                }));
                await this.eventDataRepository.save(eventDataRecords);
                const revenue = data.revenue;
                const currency = data.currency;
                if (revenue && typeof revenue === 'number' && revenue > 0 && currency) {
                    const revenueRecord = this.revenueRepository.create({
                        id: (0, uuid_util_1.uuid)(),
                        websiteId: sourceId,
                        sessionId,
                        eventId: websiteEventId,
                        eventName: name?.substring(0, Constants_1.EVENT_NAME_LENGTH),
                        currency,
                        revenue,
                        createdAt,
                    });
                    await this.revenueRepository.save(revenueRecord);
                }
            }
        }
        else if (type === EventTypes_1.COLLECTION_TYPE.IDENTIFY) {
            if (data) {
                const jsonKeys = (0, data_util_1.flattenJSON)(data);
                const sessionDataRecords = jsonKeys.map((keyValue) => ({
                    id: (0, uuid_util_1.uuid)(),
                    websiteId: sourceId,
                    sessionId,
                    dataKey: keyValue.key,
                    stringValue: (0, data_util_1.getStringValue)(keyValue.value, keyValue.dataType),
                    numberValue: keyValue.dataType === data_util_1.DATA_TYPE.number ? keyValue.value : null,
                    dateValue: keyValue.dataType === data_util_1.DATA_TYPE.date
                        ? new Date(keyValue.value)
                        : null,
                    dataType: keyValue.dataType,
                    distinctId: id || null,
                    createdAt,
                }));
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
                    }
                    else {
                        await this.sessionDataRepository.save(record);
                    }
                }
            }
        }
        const token = this.jwtService.sign({ websiteId: sourceId, sessionId, visitId, iat }, { expiresIn: '1h' });
        return {
            cache: token,
            sessionId,
            visitId,
        };
    }
};
exports.SendService = SendService;
exports.SendService = SendService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(website_entity_1.Website)),
    __param(1, (0, typeorm_1.InjectRepository)(link_entity_1.Link)),
    __param(2, (0, typeorm_1.InjectRepository)(pixel_entity_1.Pixel)),
    __param(3, (0, typeorm_1.InjectRepository)(session_entity_1.Session)),
    __param(4, (0, typeorm_1.InjectRepository)(website_event_entity_1.WebsiteEvent)),
    __param(5, (0, typeorm_1.InjectRepository)(event_data_entity_1.EventData)),
    __param(6, (0, typeorm_1.InjectRepository)(session_data_entity_1.SessionData)),
    __param(7, (0, typeorm_1.InjectRepository)(revenue_entity_1.Revenue)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource,
        jwt_1.JwtService,
        config_1.ConfigService])
], SendService);
//# sourceMappingURL=send.service.js.map