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
exports.BatchService = void 0;
const common_1 = require("@nestjs/common");
const send_service_1 = require("../send/send.service");
let BatchService = class BatchService {
    constructor(sendService) {
        this.sendService = sendService;
    }
    async processBatch(events, request) {
        const errors = [];
        let cache = null;
        for (let index = 0; index < events.length; index++) {
            try {
                const event = events[index];
                const result = await this.sendService.sendEvent(event, request);
                if (result && !cache) {
                    cache = result.cache;
                }
            }
            catch (error) {
                errors.push({
                    index,
                    response: {
                        message: error.message,
                        status: error.status || 500,
                    },
                });
            }
        }
        return {
            size: events.length,
            processed: events.length - errors.length,
            errors: errors.length,
            details: errors,
            cache,
        };
    }
};
exports.BatchService = BatchService;
exports.BatchService = BatchService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [send_service_1.SendService])
], BatchService);
//# sourceMappingURL=batch.service.js.map