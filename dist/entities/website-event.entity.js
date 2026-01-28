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
Object.defineProperty(exports, "__esModule", { value: true });
exports.WebsiteEvent = void 0;
const typeorm_1 = require("typeorm");
const session_entity_1 = require("./session.entity");
const event_data_entity_1 = require("./event-data.entity");
let WebsiteEvent = class WebsiteEvent {
};
exports.WebsiteEvent = WebsiteEvent;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'event_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'visit_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "visitId", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], WebsiteEvent.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'url_path', type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "urlPath", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'url_query', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "urlQuery", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'utm_source', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "utmSource", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'utm_medium', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "utmMedium", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'utm_campaign',
        type: 'varchar',
        length: 255,
        nullable: true,
    }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "utmCampaign", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'utm_content', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "utmContent", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'utm_term', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "utmTerm", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'referrer_path',
        type: 'varchar',
        length: 500,
        nullable: true,
    }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "referrerPath", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'referrer_query',
        type: 'varchar',
        length: 500,
        nullable: true,
    }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "referrerQuery", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'referrer_domain',
        type: 'varchar',
        length: 500,
        nullable: true,
    }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "referrerDomain", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'page_title', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "pageTitle", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "gclid", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "fbclid", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "msclkid", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "ttclid", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'li_fat_id', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "lifatid", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "twclid", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_type', type: 'int', unsigned: true, default: 1 }),
    __metadata("design:type", Number)
], WebsiteEvent.prototype, "eventType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_name', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "eventName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'duration', type: 'varchar', length: 12, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "duration", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'duration_id', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "durationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'pre_duration_id', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "preDurationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'extra_infos', type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "extraInfos", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "tag", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100, nullable: true }),
    __metadata("design:type", String)
], WebsiteEvent.prototype, "hostname", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => session_entity_1.Session, (session) => session.websiteEvents),
    (0, typeorm_1.JoinColumn)({ name: 'session_id' }),
    __metadata("design:type", session_entity_1.Session)
], WebsiteEvent.prototype, "session", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => event_data_entity_1.EventData, (eventData) => eventData.websiteEvent),
    __metadata("design:type", Array)
], WebsiteEvent.prototype, "eventData", void 0);
exports.WebsiteEvent = WebsiteEvent = __decorate([
    (0, typeorm_1.Entity)('website_event'),
    (0, typeorm_1.Index)(['createdAt']),
    (0, typeorm_1.Index)(['sessionId']),
    (0, typeorm_1.Index)(['visitId']),
    (0, typeorm_1.Index)(['websiteId']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt'])
], WebsiteEvent);
//# sourceMappingURL=website-event.entity.js.map