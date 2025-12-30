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
exports.Website = void 0;
const typeorm_1 = require("typeorm");
const user_entity_1 = require("./user.entity");
const team_entity_1 = require("./team.entity");
const event_data_entity_1 = require("./event-data.entity");
const report_entity_1 = require("./report.entity");
const revenue_entity_1 = require("./revenue.entity");
const segment_entity_1 = require("./segment.entity");
const session_data_entity_1 = require("./session-data.entity");
let Website = class Website {
};
exports.Website = Website;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], Website.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 100 }),
    __metadata("design:type", String)
], Website.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 500, nullable: true }),
    __metadata("design:type", String)
], Website.prototype, "domain", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'share_id',
        type: 'varchar',
        length: 50,
        unique: true,
        nullable: true,
    }),
    __metadata("design:type", String)
], Website.prototype, "shareId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'reset_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Website.prototype, "resetAt", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'user_id', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", String)
], Website.prototype, "userId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'team_id', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", String)
], Website.prototype, "teamId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'created_by', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", String)
], Website.prototype, "createdBy", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], Website.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], Website.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Website.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.websites),
    (0, typeorm_1.JoinColumn)({ name: 'user_id' }),
    __metadata("design:type", user_entity_1.User)
], Website.prototype, "user", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => user_entity_1.User, (user) => user.createdBy),
    (0, typeorm_1.JoinColumn)({ name: 'created_by' }),
    __metadata("design:type", user_entity_1.User)
], Website.prototype, "createUser", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => team_entity_1.Team, (team) => team.websites),
    (0, typeorm_1.JoinColumn)({ name: 'team_id' }),
    __metadata("design:type", team_entity_1.Team)
], Website.prototype, "team", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => event_data_entity_1.EventData, (eventData) => eventData.website),
    __metadata("design:type", Array)
], Website.prototype, "eventData", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => report_entity_1.Report, (report) => report.website),
    __metadata("design:type", Array)
], Website.prototype, "reports", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => revenue_entity_1.Revenue, (revenue) => revenue.website),
    __metadata("design:type", Array)
], Website.prototype, "revenue", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => segment_entity_1.Segment, (segment) => segment.website),
    __metadata("design:type", Array)
], Website.prototype, "segments", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => session_data_entity_1.SessionData, (sessionData) => sessionData.website),
    __metadata("design:type", Array)
], Website.prototype, "sessionData", void 0);
exports.Website = Website = __decorate([
    (0, typeorm_1.Entity)('website'),
    (0, typeorm_1.Index)(['userId']),
    (0, typeorm_1.Index)(['teamId']),
    (0, typeorm_1.Index)(['createdAt']),
    (0, typeorm_1.Index)(['shareId']),
    (0, typeorm_1.Index)(['createdBy'])
], Website);
//# sourceMappingURL=website.entity.js.map