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
exports.UpdateSegmentDto = void 0;
const swagger_1 = require("@nestjs/swagger");
const class_validator_1 = require("class-validator");
const create_segment_dto_1 = require("./create-segment.dto");
class UpdateSegmentDto extends (0, swagger_1.PartialType)(create_segment_dto_1.CreateSegmentDto) {
}
exports.UpdateSegmentDto = UpdateSegmentDto;
__decorate([
    (0, swagger_1.ApiProperty)({ description: '分段类型', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], UpdateSegmentDto.prototype, "type", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '分段名称', maxLength: 200, required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(200),
    __metadata("design:type", String)
], UpdateSegmentDto.prototype, "name", void 0);
__decorate([
    (0, swagger_1.ApiProperty)({ description: '分段参数', type: 'object', required: false }),
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsObject)(),
    __metadata("design:type", Object)
], UpdateSegmentDto.prototype, "parameters", void 0);
//# sourceMappingURL=update-segment.dto.js.map