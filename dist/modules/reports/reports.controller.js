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
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const reports_service_1 = require("./reports.service");
const create_report_dto_1 = require("./dto/create-report.dto");
const update_report_dto_1 = require("./dto/update-report.dto");
const breakdown_dto_1 = require("./dto/breakdown.dto");
const goal_dto_1 = require("./dto/goal.dto");
const funnel_dto_1 = require("./dto/funnel.dto");
const journey_dto_1 = require("./dto/journey.dto");
const jwt_guard_1 = require("../../core/guard/jwt.guard");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
const websites_service_1 = require("../websites/websites.service");
let ReportsController = class ReportsController {
    constructor(reportsService, websitesService) {
        this.reportsService = reportsService;
        this.websitesService = websitesService;
    }
    async findAll(websiteId, type, page, pageSize, search, user) {
        if (!(await this.websitesService.canViewWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.findAll(websiteId, type, page ? Number(page) : 1, pageSize ? Number(pageSize) : 20, search);
    }
    async create(createReportDto, user) {
        if (!(await this.websitesService.canUpdateWebsite(user, createReportDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.create(createReportDto, user.userId);
    }
    async getBreakdown(breakdownDto, user) {
        if (!(await this.websitesService.canViewWebsite(user, breakdownDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.getBreakdown(breakdownDto.websiteId, breakdownDto.parameters, breakdownDto.filters || {});
    }
    async getJourney(reportDto, user) {
        if (!(await this.websitesService.canViewWebsite(user, reportDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.getJourney(reportDto.websiteId, reportDto.parameters, reportDto.filters || {});
    }
    async getAttribution(reportDto, user) {
        if (!(await this.websitesService.canViewWebsite(user, reportDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.getAttribution(reportDto.websiteId, reportDto.parameters, reportDto.filters || {});
    }
    async getFunnel(reportDto, user) {
        if (!(await this.websitesService.canViewWebsite(user, reportDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.getFunnel(reportDto.websiteId, reportDto.parameters, reportDto.filters || {});
    }
    async getGoal(reportDto, user) {
        if (!(await this.websitesService.canViewWebsite(user, reportDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.getGoal(reportDto.websiteId, reportDto.parameters, reportDto.filters || {});
    }
    async getRevenue(reportDto, user) {
        if (!(await this.websitesService.canViewWebsite(user, reportDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.getRevenue(reportDto.websiteId, reportDto.parameters, reportDto.filters || {});
    }
    async getUtm(reportDto, user) {
        if (!(await this.websitesService.canViewWebsite(user, reportDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.getUtm(reportDto.websiteId, reportDto.parameters, reportDto.filters || {});
    }
    async getRetention(reportDto, user) {
        if (!(await this.websitesService.canViewWebsite(user, reportDto.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        const result = await this.reportsService.getRetention(reportDto.websiteId, reportDto.parameters, reportDto.filters || {});
        return result;
    }
    async findOne(reportId, user) {
        const report = await this.reportsService.findOne(reportId);
        if (!(await this.websitesService.canViewWebsite(user, report.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return report;
    }
    async update(reportId, updateReportDto, user) {
        const report = await this.reportsService.findOne(reportId);
        if (!(await this.websitesService.canUpdateWebsite(user, report.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.update(reportId, updateReportDto);
    }
    async updateByPost(reportId, updateReportDto, user) {
        const report = await this.reportsService.findOne(reportId);
        if (!report) {
            throw new common_1.ForbiddenException('报告不存在');
        }
        const websiteId = updateReportDto.websiteId || report.websiteId;
        if (!(await this.websitesService.canUpdateWebsite(user, websiteId))) {
            throw new common_1.ForbiddenException();
        }
        return this.reportsService.update(reportId, updateReportDto);
    }
    async remove(reportId, user) {
        const report = await this.reportsService.findOne(reportId);
        if (!(await this.websitesService.canDeleteWebsite(user, report.websiteId))) {
            throw new common_1.ForbiddenException();
        }
        await this.reportsService.remove(reportId);
        return { success: true };
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取报告列表' }),
    (0, common_1.Get)(),
    (0, swagger_1.ApiQuery)({ name: 'websiteId', required: true, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'type', required: false, type: String }),
    (0, swagger_1.ApiQuery)({ name: 'page', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'pageSize', required: false, type: Number }),
    (0, swagger_1.ApiQuery)({ name: 'search', required: false, type: String }),
    __param(0, (0, common_1.Query)('websiteId')),
    __param(1, (0, common_1.Query)('type')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('pageSize')),
    __param(4, (0, common_1.Query)('search')),
    __param(5, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Number, Number, String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "findAll", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '创建报告' }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_report_dto_1.CreateReportDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "create", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取分解报告数据' }),
    (0, common_1.Post)('breakdown'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [breakdown_dto_1.BreakdownRequestDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getBreakdown", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取旅程报告数据' }),
    (0, common_1.Post)('journey'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [journey_dto_1.JourneyRequestDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getJourney", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取归因报告数据' }),
    (0, common_1.Post)('attribution'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [breakdown_dto_1.BreakdownRequestDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getAttribution", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取漏斗报告数据' }),
    (0, common_1.Post)('funnel'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [funnel_dto_1.FunnelRequestDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getFunnel", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取目标报告数据' }),
    (0, common_1.Post)('goal'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [goal_dto_1.GoalRequestDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getGoal", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取收入报告数据' }),
    (0, common_1.Post)('revenue'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [breakdown_dto_1.BreakdownRequestDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getRevenue", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取UTM报告数据' }),
    (0, common_1.Post)('utm'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [breakdown_dto_1.BreakdownRequestDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getUtm", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取留存报告数据' }),
    (0, common_1.Post)('retention'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [breakdown_dto_1.BreakdownRequestDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getRetention", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '获取单个报告' }),
    (0, common_1.Get)(':reportId'),
    __param(0, (0, common_1.Param)('reportId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "findOne", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新报告' }),
    (0, common_1.Put)(':reportId'),
    __param(0, (0, common_1.Param)('reportId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_report_dto_1.UpdateReportDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "update", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '更新报告（POST方法，兼容原项目）' }),
    (0, common_1.Post)(':reportId'),
    __param(0, (0, common_1.Param)('reportId')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_report_dto_1.UpdateReportDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "updateByPost", null);
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '删除报告' }),
    (0, common_1.Delete)(':reportId'),
    __param(0, (0, common_1.Param)('reportId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "remove", null);
exports.ReportsController = ReportsController = __decorate([
    (0, swagger_1.ApiTags)('报告管理'),
    (0, common_1.Controller)('reports'),
    (0, common_1.UseGuards)(jwt_guard_1.JwtAuthGuard),
    (0, swagger_1.ApiBearerAuth)(),
    __metadata("design:paramtypes", [reports_service_1.ReportsService,
        websites_service_1.WebsitesService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map