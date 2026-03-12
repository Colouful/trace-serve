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
exports.AdminQueryController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const public_decorator_1 = require("../../common/public.decorator");
const adhoc_query_dto_1 = require("./dto/adhoc-query.dto");
const admin_query_service_1 = require("./admin-query.service");
const adhoc_query_key_guard_1 = require("./guards/adhoc-query-key.guard");
let AdminQueryController = class AdminQueryController {
    constructor(adminQueryService) {
        this.adminQueryService = adminQueryService;
    }
    async execute(dto) {
        return this.adminQueryService.executeQuery(dto.query, dto.pageNum, dto.pageSize);
    }
};
exports.AdminQueryController = AdminQueryController;
__decorate([
    (0, swagger_1.ApiOperation)({ summary: '执行即席查询（仅 SELECT，密钥鉴权，脱离登录）' }),
    (0, swagger_1.ApiHeader)({
        name: 'X-Adhoc-Query-Key',
        description: '即席查询密钥，与环境变量 ADHOC_QUERY_SECRET 一致',
        required: true,
    }),
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [adhoc_query_dto_1.AdhocQueryDto]),
    __metadata("design:returntype", Promise)
], AdminQueryController.prototype, "execute", null);
exports.AdminQueryController = AdminQueryController = __decorate([
    (0, swagger_1.ApiTags)('即席查询'),
    (0, common_1.Controller)('admin/query'),
    (0, public_decorator_1.Public)(),
    (0, common_1.UseGuards)(adhoc_query_key_guard_1.AdhocQueryKeyGuard),
    __metadata("design:paramtypes", [admin_query_service_1.AdminQueryService])
], AdminQueryController);
//# sourceMappingURL=admin-query.controller.js.map