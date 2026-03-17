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
var AiDashscopeController_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiDashscopeController = exports.TextGenerationBodyDto = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const public_decorator_1 = require("../../common/public.decorator");
const ai_dashscope_service_1 = require("./ai-dashscope.service");
class TextGenerationBodyDto {
}
exports.TextGenerationBodyDto = TextGenerationBodyDto;
let AiDashscopeController = AiDashscopeController_1 = class AiDashscopeController {
    constructor(aiDashscopeService) {
        this.aiDashscopeService = aiDashscopeService;
        this.logger = new common_1.Logger(AiDashscopeController_1.name);
    }
    async textGeneration(body, res) {
        const apiKey = process.env.DASHSCOPE_API_KEY;
        if (!apiKey) {
            throw new common_1.HttpException('服务未配置 DASHSCOPE_API_KEY，无法调用千问接口', common_1.HttpStatus.SERVICE_UNAVAILABLE);
        }
        const bodyRecord = body;
        if (body.stream) {
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('X-Accel-Buffering', 'no');
            res.flushHeaders?.();
            try {
                const stream = this.aiDashscopeService.forwardGenerationStream(apiKey, bodyRecord);
                const resWithFlush = res;
                for await (const chunk of stream) {
                    res.write(`data: ${JSON.stringify(chunk)}\n\n`);
                    resWithFlush.flush?.();
                }
                res.write('data: [DONE]\n\n');
            }
            catch (err) {
                const message = err?.message ?? '千问流式请求失败';
                const code = err?.code;
                const cause = err?.cause?.message ?? (typeof err?.cause === 'string' ? err.cause : err?.cause != null ? String(err.cause) : undefined);
                this.logger.error(`千问流式请求失败: ${message} | code=${code ?? '—'} cause=${cause ?? '—'}`);
                console.error('[AiDashscope] 千问流式失败', { message, code, cause });
                res.write(`data: ${JSON.stringify({ error: { message, code, cause } })}\n\n`);
            }
            finally {
                res.end();
            }
            return;
        }
        return this.aiDashscopeService.forwardGeneration(apiKey, bodyRecord);
    }
};
exports.AiDashscopeController = AiDashscopeController;
__decorate([
    (0, public_decorator_1.Public)(),
    (0, swagger_1.ApiOperation)({ summary: '千问文本生成（代理，compatible-mode）' }),
    (0, common_1.Post)('text-generation'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [TextGenerationBodyDto, Object]),
    __metadata("design:returntype", Promise)
], AiDashscopeController.prototype, "textGeneration", null);
exports.AiDashscopeController = AiDashscopeController = AiDashscopeController_1 = __decorate([
    (0, swagger_1.ApiTags)('AI千问代理'),
    (0, common_1.Controller)('ai'),
    __metadata("design:paramtypes", [ai_dashscope_service_1.AiDashscopeService])
], AiDashscopeController);
//# sourceMappingURL=ai-dashscope.controller.js.map