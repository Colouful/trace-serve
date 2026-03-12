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
exports.AdminQueryService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("typeorm");
const READ_ONLY_PREFIXES = ['SELECT', 'SHOW', 'DESCRIBE', 'DESC', 'EXPLAIN'];
const MAX_ROWS = 5000;
const DEFAULT_PAGE_NUM = 1;
const DEFAULT_PAGE_SIZE = 20;
let AdminQueryService = class AdminQueryService {
    constructor(dataSource) {
        this.dataSource = dataSource;
    }
    isReadOnlySql(sql) {
        const trimmed = sql
            .replace(/\/\*[\s\S]*?\*\//g, '')
            .replace(/(--|#).*$/gm, '')
            .trim();
        const firstWord = trimmed.split(/\s+/)[0]?.toUpperCase();
        return firstWord ? READ_ONLY_PREFIXES.includes(firstWord) : false;
    }
    async executeQuery(query, pageNum, pageSize) {
        if (!this.isReadOnlySql(query)) {
            throw new common_1.BadRequestException('仅支持只读语句：SELECT、SHOW、DESCRIBE、EXPLAIN');
        }
        let rows;
        try {
            rows = await this.dataSource.query(query);
        }
        catch (err) {
            throw new common_1.BadRequestException(err?.message || '查询执行失败');
        }
        const data = Array.isArray(rows) ? rows.slice(0, MAX_ROWS) : [];
        if (pageNum === undefined && pageSize === undefined) {
            return { data };
        }
        const effectivePageNum = pageNum ?? DEFAULT_PAGE_NUM;
        const effectivePageSize = pageSize ?? DEFAULT_PAGE_SIZE;
        const total = data.length;
        const offset = (effectivePageNum - 1) * effectivePageSize;
        const pagedData = data.slice(offset, offset + effectivePageSize);
        return {
            data: pagedData,
            total,
            pageNum: effectivePageNum,
            pageSize: effectivePageSize,
        };
    }
};
exports.AdminQueryService = AdminQueryService;
exports.AdminQueryService = AdminQueryService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [typeorm_1.DataSource])
], AdminQueryService);
//# sourceMappingURL=admin-query.service.js.map