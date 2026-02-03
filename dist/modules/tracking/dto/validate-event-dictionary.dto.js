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
exports.ValidateEventDictionaryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
class ValidateEventDictionaryDto {
}
exports.ValidateEventDictionaryDto = ValidateEventDictionaryDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '网站ID', format: 'uuid' }),
    (0, class_transformer_1.Expose)({ name: 'website_id' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => {
        const resolved = value ?? obj.websiteId ?? obj.website_id;
        return resolved === undefined || resolved === null
            ? resolved
            : String(resolved);
    }),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], ValidateEventDictionaryDto.prototype, "websiteId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '埋点Key列表', type: [String] }),
    (0, class_transformer_1.Expose)({ name: 'event_keys' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.eventKeys ?? obj.event_keys),
    (0, class_validator_1.IsArray)(),
    (0, class_validator_1.ArrayNotEmpty)(),
    (0, class_validator_1.IsString)({ each: true }),
    __metadata("design:type", Array)
], ValidateEventDictionaryDto.prototype, "eventKeys", void 0);
//# sourceMappingURL=validate-event-dictionary.dto.js.map