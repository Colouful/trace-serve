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
const redis_cache_service_1 = require("../../redis/redis-cache.service");
const RedisKeyPrefix_1 = require("../../constant/RedisKeyPrefix");
const LengthOfTime_1 = require("../../constant/LengthOfTime");
let SendService = class SendService {
    constructor(websiteRepository, linkRepository, pixelRepository, sessionRepository, websiteEventRepository, eventDataRepository, sessionDataRepository, revenueRepository, dataSource, jwtService, configService, redisCacheService) {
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
        this.redisCacheService = redisCacheService;
    }
    normalizeHost(value) {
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
        }
        catch {
            return null;
        }
    }
    normalizeId(value) {
        if (typeof value !== 'string') {
            return null;
        }
        const trimmed = value.trim();
        return trimmed ? trimmed : null;
    }
    normalizeDurationValue(value) {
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
    normalizeExtraInfos(value) {
        if (value === null || value === undefined) {
            return null;
        }
        if (typeof value === 'string') {
            const trimmed = value.trim();
            return trimmed ? trimmed : null;
        }
        try {
            return JSON.stringify(value);
        }
        catch {
            return null;
        }
    }
    extractReportedHost(payloadHostname, payloadUrl, payloadReferrer, request) {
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
    async getWebsiteDomainCached(websiteId, fallbackDomain) {
        const key = `${RedisKeyPrefix_1.RedisPrefixWebsiteDomain}${websiteId}`;
        try {
            const cached = await this.redisCacheService.cacheGet(key);
            if (cached !== null && cached !== undefined) {
                return cached || null;
            }
        }
        catch {
            return fallbackDomain?.trim() || null;
        }
        const value = fallbackDomain?.trim() || '';
        try {
            await this.redisCacheService.cacheSet(key, value, LengthOfTime_1.WEBSITE_DOMAIN_CACHE_TTL);
        }
        catch {
        }
        return value || null;
    }
    isDomainMatch(expected, reportedHost) {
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
    async sendEvent(sendEventDto, request) {
        const { type, payload } = sendEventDto;
        const { website: websiteId, pixel: pixelId, link: linkId, hostname, screen, language, url, referrer, name, data, title, tag, timestamp, id, eventId, duration, durationId, currentDurationId, preDurationId, extraInfos, } = payload;
        const sourceId = websiteId || pixelId || linkId;
        if (!sourceId) {
            throw new common_1.BadRequestException('Exactly one of website, link, or pixel must be provided');
        }
        let website = null;
        if (websiteId) {
            website = await this.websiteRepository.findOne({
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
        if (websiteId && website) {
            const reportedHost = this.extractReportedHost(hostname, url, referrer, request);
            if (!reportedHost) {
                throw new common_1.BadRequestException('Hostname not found in payload.');
            }
            const expectedDomain = await this.getWebsiteDomainCached(websiteId, website.domain);
            if (!expectedDomain) {
                throw new common_1.ForbiddenException('Website domain not configured.');
            }
            else if (!this.isDomainMatch(expectedDomain, reportedHost)) {
                throw new common_1.ForbiddenException('Domain mismatch.');
            }
        }
        const createdAt = timestamp ? new Date(timestamp * 1000) : new Date();
        const now = Math.floor(Date.now() / 1000);
        const sessionSalt = (0, crypto_util_1.hash)((0, date_fns_util_1.startOfMonth)(createdAt).toUTCString());
        const visitSalt = (0, crypto_util_1.hash)((0, date_fns_util_1.startOfHour)(createdAt).toUTCString());
        const userAgent = payload.userAgent || request.headers['user-agent'] || '';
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
        const browser = payload.browser || (0, detect_util_1.detectBrowser)(userAgent);
        const os = payload.os || (0, detect_util_1.detectOS)(userAgent);
        const device = payload.device || (0, detect_util_1.detectDevice)(userAgent, screen);
        let country = null;
        let region = null;
        let city = null;
        if (ip) {
            try {
                const geoInfo = await (0, geoip_util_1.getGeoIPWithCache)(ip);
                country = geoInfo.country || null;
                region = geoInfo.region || null;
                city = geoInfo.city || null;
                if (!country) {
                    country = 'CN';
                }
                if (!region) {
                    region = '北京市';
                }
                if (!city) {
                    city = '北京市';
                }
            }
            catch (error) {
            }
        }
        const sessionId = id
            ? (0, uuid_util_1.uuid)(sourceId, id)
            : (0, uuid_util_1.uuid)(sourceId, ip, userAgent, sessionSalt);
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
        }
        else {
            if ((!existingSession.country || existingSession.country === '未知') &&
                country) {
                await this.sessionRepository.update({ id: sessionId, websiteId: sourceId }, {
                    country: country || existingSession.country,
                    region: region || existingSession.region,
                    city: city || existingSession.city,
                });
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
            const rawEventId = eventId ?? payload.event_id;
            const rawDurationId = durationId ??
                currentDurationId ??
                payload.duration_id ??
                payload.current_duration_id;
            const rawPreDurationId = preDurationId ?? payload.pre_duration_id;
            const rawExtraInfos = extraInfos ?? payload.extra_infos;
            const normalizedEventId = this.normalizeId(rawEventId) || (0, uuid_util_1.uuid)();
            const normalizedDurationId = this.normalizeId(rawDurationId) || normalizedEventId;
            const normalizedPreDurationId = this.normalizeId(rawPreDurationId);
            const previousDurationId = normalizedPreDurationId;
            const durationValue = this.normalizeDurationValue(duration ?? payload.duration);
            const extraInfosValue = this.normalizeExtraInfos(rawExtraInfos);
            const isSameDurationId = previousDurationId && previousDurationId === normalizedDurationId;
            const currentDuration = durationValue && (!previousDurationId || isSameDurationId)
                ? durationValue
                : null;
            const websiteEventId = normalizedEventId;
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
                duration: currentDuration?.substring(0, 12),
                durationId: normalizedDurationId?.substring(0, 36),
                preDurationId: normalizedPreDurationId?.substring(0, 36),
                extraInfos: extraInfosValue?.substring(0, 500),
                tag,
                hostname: hostname || urlDomain,
                createdAt,
            });
            await this.websiteEventRepository.save(websiteEvent);
            if (eventType === EventTypes_1.EVENT_TYPE.PAGE_VIEW &&
                durationValue &&
                previousDurationId &&
                !isSameDurationId) {
                await this.websiteEventRepository.update({ websiteId: sourceId, durationId: previousDurationId }, { duration: durationValue?.substring(0, 12) });
            }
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
        config_1.ConfigService,
        redis_cache_service_1.RedisCacheService])
], SendService);
//# sourceMappingURL=send.service.js.map