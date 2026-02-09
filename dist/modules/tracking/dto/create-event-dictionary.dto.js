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
exports.CreateEventDictionaryDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const class_transformer_1 = require("class-transformer");
const event_dictionary_entity_1 = require("../../../entities/event-dictionary.entity");
class CreateEventDictionaryDto {
}
exports.CreateEventDictionaryDto = CreateEventDictionaryDto;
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
], CreateEventDictionaryDto.prototype, "websiteId", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '埋点Key', maxLength: 128 }),
    (0, class_transformer_1.Expose)({ name: 'event_key' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => {
        const resolved = value ?? obj.eventKey ?? obj.event_key;
        return resolved === undefined || resolved === null
            ? resolved
            : String(resolved).trim();
    }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(128),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "eventKey", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '中文名称', maxLength: 255 }),
    (0, class_transformer_1.Expose)({ name: 'zh_name' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.zhName ?? obj.zh_name),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "zhName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '英文名称', required: false, maxLength: 255 }),
    (0, class_transformer_1.Expose)({ name: 'en_name' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.enName ?? obj.en_name),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "enName", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '事件描述', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "description", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '页面标识', required: false, maxLength: 128 }),
    (0, class_transformer_1.Expose)({ name: 'page_code' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.pageCode ?? obj.page_code),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(128),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "pageCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '模块标识', required: false, maxLength: 128 }),
    (0, class_transformer_1.Expose)({ name: 'module_code' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.moduleCode ?? obj.module_code),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(128),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "moduleCode", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '事件类型', enum: event_dictionary_entity_1.EventDictionaryType }),
    (0, class_transformer_1.Expose)({ name: 'event_type' }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.eventType ?? obj.event_type),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(Object.values(event_dictionary_entity_1.EventDictionaryType)),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "eventType", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '优先级', required: false, enum: event_dictionary_entity_1.EventDictionaryPriority }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.priority ?? obj.priority),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(Object.values(event_dictionary_entity_1.EventDictionaryPriority)),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "priority", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '负责人', required: false, maxLength: 128 }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.owner),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(128),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "owner", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '版本', required: false, maxLength: 32 }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.version),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(32),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "version", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '状态', required: false, enum: event_dictionary_entity_1.EventDictionaryStatus }),
    (0, class_transformer_1.Transform)(({ value, obj }) => value ?? obj.status),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsIn)(Object.values(event_dictionary_entity_1.EventDictionaryStatus)),
    __metadata("design:type", String)
], CreateEventDictionaryDto.prototype, "status", void 0);
//# sourceMappingURL=create-event-dictionary.dto.js.map