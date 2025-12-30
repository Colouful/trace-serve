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
exports.Team = void 0;
const typeorm_1 = require("typeorm");
const website_entity_1 = require("./website.entity");
const team_user_entity_1 = require("./team-user.entity");
const link_entity_1 = require("./link.entity");
const pixel_entity_1 = require("./pixel.entity");
let Team = class Team {
};
exports.Team = Team;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'team_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], Team.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], Team.prototype, "name", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'access_code',
        type: 'varchar',
        length: 50,
        unique: true,
        nullable: true,
    }),
    __metadata("design:type", String)
], Team.prototype, "accessCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'logo_url', type: 'varchar', length: 2183, nullable: true }),
    __metadata("design:type", String)
], Team.prototype, "logoUrl", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], Team.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], Team.prototype, "updatedAt", void 0);
__decorate([
    (0, typeorm_1.DeleteDateColumn)({ name: 'deleted_at', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], Team.prototype, "deletedAt", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => website_entity_1.Website, (website) => website.team),
    __metadata("design:type", Array)
], Team.prototype, "websites", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => team_user_entity_1.TeamUser, (teamUser) => teamUser.team),
    __metadata("design:type", Array)
], Team.prototype, "members", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => link_entity_1.Link, (link) => link.team),
    __metadata("design:type", Array)
], Team.prototype, "links", void 0);
__decorate([
    (0, typeorm_1.OneToMany)(() => pixel_entity_1.Pixel, (pixel) => pixel.team),
    __metadata("design:type", Array)
], Team.prototype, "pixels", void 0);
exports.Team = Team = __decorate([
    (0, typeorm_1.Entity)('team'),
    (0, typeorm_1.Index)(['accessCode'])
], Team);
//# sourceMappingURL=team.entity.js.map