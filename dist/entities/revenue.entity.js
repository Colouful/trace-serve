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
exports.Revenue = void 0;
const typeorm_1 = require("typeorm");
const website_entity_1 = require("./website.entity");
const session_entity_1 = require("./session.entity");
let Revenue = class Revenue {
};
exports.Revenue = Revenue;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'revenue_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], Revenue.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], Revenue.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], Revenue.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], Revenue.prototype, "eventId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_name', type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], Revenue.prototype, "eventName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 10 }),
    __metadata("design:type", String)
], Revenue.prototype, "currency", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'decimal', precision: 19, scale: 4, nullable: true }),
    __metadata("design:type", Number)
], Revenue.prototype, "revenue", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], Revenue.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => website_entity_1.Website, (website) => website.revenue),
    (0, typeorm_1.JoinColumn)({ name: 'website_id' }),
    __metadata("design:type", website_entity_1.Website)
], Revenue.prototype, "website", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => session_entity_1.Session, (session) => session.revenue),
    (0, typeorm_1.JoinColumn)({ name: 'session_id' }),
    __metadata("design:type", session_entity_1.Session)
], Revenue.prototype, "session", void 0);
exports.Revenue = Revenue = __decorate([
    (0, typeorm_1.Entity)('revenue'),
    (0, typeorm_1.Index)(['websiteId']),
    (0, typeorm_1.Index)(['sessionId']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt']),
    (0, typeorm_1.Index)(['websiteId', 'sessionId', 'createdAt'])
], Revenue);
//# sourceMappingURL=revenue.entity.js.map