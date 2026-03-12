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
exports.EventDictionaryParam = void 0;
const typeorm_1 = require("typeorm");
let EventDictionaryParam = class EventDictionaryParam {
};
exports.EventDictionaryParam = EventDictionaryParam;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ name: 'id', type: 'bigint' }),
    __metadata("design:type", String)
], EventDictionaryParam.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EventDictionaryParam.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_key', type: 'varchar', length: 128 }),
    __metadata("design:type", String)
], EventDictionaryParam.prototype, "eventKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'param_key', type: 'varchar', length: 128 }),
    __metadata("design:type", String)
], EventDictionaryParam.prototype, "paramKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'zh_name', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], EventDictionaryParam.prototype, "zhName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'en_name', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], EventDictionaryParam.prototype, "enName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], EventDictionaryParam.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'param_type', type: 'varchar', length: 64 }),
    __metadata("design:type", String)
], EventDictionaryParam.prototype, "paramType", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'tinyint', width: 1, default: 0 }),
    __metadata("design:type", Boolean)
], EventDictionaryParam.prototype, "required", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], EventDictionaryParam.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], EventDictionaryParam.prototype, "updatedAt", void 0);
exports.EventDictionaryParam = EventDictionaryParam = __decorate([
    (0, typeorm_1.Entity)('event_dictionary_param'),
    (0, typeorm_1.Index)(['websiteId', 'eventKey']),
    (0, typeorm_1.Index)(['paramKey']),
    (0, typeorm_1.Index)(['websiteId', 'eventKey', 'paramKey'], { unique: true })
], EventDictionaryParam);
//# sourceMappingURL=event-dictionary-param.entity.js.map