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
exports.Session = void 0;
const typeorm_1 = require("typeorm");
const website_event_entity_1 = require("./website-event.entity");
const session_data_entity_1 = require("./session-data.entity");
const revenue_entity_1 = require("./revenue.entity");
let Session = class Session {
};
exports.Session = Session;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'session_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], Session.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], Session.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "browser", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "os", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "device", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 11, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "screen", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 35, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "language", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'char', length: 2, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "country", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 20, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "region", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "city", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'distinct_id', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", String)
], Session.prototype, "distinctId", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], Session.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => website_event_entity_1.WebsiteEvent, (websiteEvent) => websiteEvent.session),
    __metadata("design:type", Array)
], Session.prototype, "websiteEvents", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => session_data_entity_1.SessionData, (sessionData) => sessionData.session),
    __metadata("design:type", Array)
], Session.prototype, "sessionData", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => revenue_entity_1.Revenue, (revenue) => revenue.session),
    __metadata("design:type", Array)
], Session.prototype, "revenue", void 0);
exports.Session = Session = __decorate([
    (0, typeorm_1.Entity)('session'),
    (0, typeorm_1.Index)(['createdAt']),
    (0, typeorm_1.Index)(['websiteId']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'browser']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'os']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'device']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'screen']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'language']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'country']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'region']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'city'])
], Session);
//# sourceMappingURL=session.entity.js.map