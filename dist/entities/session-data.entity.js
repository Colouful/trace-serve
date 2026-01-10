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
exports.SessionData = void 0;
const typeorm_1 = require("typeorm");
const website_entity_1 = require("./website.entity");
const session_entity_1 = require("./session.entity");
let SessionData = class SessionData {
};
exports.SessionData = SessionData;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'session_data_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], SessionData.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], SessionData.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'session_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], SessionData.prototype, "sessionId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'data_key', type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], SessionData.prototype, "dataKey", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'string_value',
        type: 'varchar',
        length: 2000,
        nullable: true,
    }),
    __metadata("design:type", String)
], SessionData.prototype, "stringValue", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'number_value',
        type: 'decimal',
        precision: 19,
        scale: 4,
        nullable: true,
    }),
    __metadata("design:type", Number)
], SessionData.prototype, "numberValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'date_value', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], SessionData.prototype, "dateValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'data_type', type: 'int', unsigned: true }),
    __metadata("design:type", Number)
], SessionData.prototype, "dataType", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'distinct_id', type: 'varchar', length: 50, nullable: true }),
    __metadata("design:type", String)
], SessionData.prototype, "distinctId", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], SessionData.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => website_entity_1.Website, (website) => website.sessionData),
    (0, typeorm_1.JoinColumn)({ name: 'website_id' }),
    __metadata("design:type", website_entity_1.Website)
], SessionData.prototype, "website", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => session_entity_1.Session, (session) => session.sessionData),
    (0, typeorm_1.JoinColumn)({ name: 'session_id' }),
    __metadata("design:type", session_entity_1.Session)
], SessionData.prototype, "session", void 0);
exports.SessionData = SessionData = __decorate([
    (0, typeorm_1.Entity)('session_data'),
    (0, typeorm_1.Index)(['createdAt']),
    (0, typeorm_1.Index)(['websiteId']),
    (0, typeorm_1.Index)(['sessionId']),
    (0, typeorm_1.Index)(['sessionId', 'createdAt']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'dataKey'])
], SessionData);
//# sourceMappingURL=session-data.entity.js.map