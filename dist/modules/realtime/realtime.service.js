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
exports.RealtimeService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const website_event_entity_1 = require("../../entities/website-event.entity");
const session_entity_1 = require("../../entities/session.entity");
const date_fns_util_1 = require("../../common/utils/date-fns.util");
const Constants_1 = require("../../constant/Constants");
let RealtimeService = class RealtimeService {
    constructor(websiteEventRepository, sessionRepository) {
        this.websiteEventRepository = websiteEventRepository;
        this.sessionRepository = sessionRepository;
    }
    async getRealtimeData(websiteId, startDate, endDate) {
        const start = startDate || (0, date_fns_util_1.subMinutes)((0, date_fns_util_1.startOfMinute)(new Date()), Constants_1.REALTIME_RANGE);
        const end = endDate || new Date();
        const activity = await this.websiteEventRepository
            .createQueryBuilder('event')
            .select([
            'event.session_id as sessionId',
            'event.event_name as eventName',
            'event.created_at as createdAt',
            'event.url_path as urlPath',
            'event.referrer_domain as referrerDomain',
        ])
            .leftJoin('session', 'session', 'session.session_id = event.session_id AND session.website_id = event.website_id')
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
        const uniques = new Set();
        const countries = {};
        const urls = {};
        const referrers = {};
        const events = [];
        activity.reverse().forEach((event) => {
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
                views: pageviews.map((p) => ({ x: p.x, y: Number(p.y) })),
                visitors: sessions.map((s) => ({ x: s.x, y: Number(s.y) })),
            },
            totals: {
                views: pageviews.reduce((sum, p) => sum + Number(p.y), 0),
                visitors: sessions.reduce((sum, s) => sum + Number(s.y), 0),
                events: activity.filter((e) => e.eventName).length,
                countries: Object.keys(countries).length,
            },
            timestamp: Date.now(),
        };
    }
};
exports.RealtimeService = RealtimeService;
exports.RealtimeService = RealtimeService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(website_event_entity_1.WebsiteEvent)),
    __param(1, (0, typeorm_1.InjectRepository)(session_entity_1.Session)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository])
], RealtimeService);
//# sourceMappingURL=realtime.service.js.map