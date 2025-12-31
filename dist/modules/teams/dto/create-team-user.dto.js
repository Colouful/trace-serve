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
exports.CreateTeamUserDto = exports.TeamRole = void 0;
const class_validator_1 = require("class-validator");
const swagger_1 = require("@nestjs/swagger");
var TeamRole;
(function (TeamRole) {
    TeamRole["TEAM_OWNER"] = "team-owner";
    TeamRole["TEAM_MANAGER"] = "team-manager";
    TeamRole["TEAM_MEMBER"] = "team-member";
    TeamRole["TEAM_VIEW_ONLY"] = "team-view-only";
})(TeamRole || (exports.TeamRole = TeamRole = {}));
class CreateTeamUserDto {
}
exports.CreateTeamUserDto = CreateTeamUserDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '用户ID' }),
    (0, class_validator_1.IsUUID)(),
    __metadata("design:type", String)
], CreateTeamUserDto.prototype, "userId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '角色', enum: TeamRole }),
    (0, class_validator_1.IsEnum)(TeamRole),
    __metadata("design:type", String)
], CreateTeamUserDto.prototype, "role", void 0);
//# sourceMappingURL=create-team-user.dto.js.map