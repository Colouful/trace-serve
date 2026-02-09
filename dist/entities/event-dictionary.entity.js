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
exports.EventDictionary = exports.EventDictionaryStatus = exports.EventDictionaryPriority = exports.EventDictionaryType = void 0;
const typeorm_1 = require("typeorm");
var EventDictionaryType;
(function (EventDictionaryType) {
    EventDictionaryType["Click"] = "click";
    EventDictionaryType["Input"] = "input";
    EventDictionaryType["View"] = "view";
    EventDictionaryType["Event"] = "event";
})(EventDictionaryType || (exports.EventDictionaryType = EventDictionaryType = {}));
var EventDictionaryPriority;
(function (EventDictionaryPriority) {
    EventDictionaryPriority["P0"] = "P0";
    EventDictionaryPriority["P1"] = "P1";
    EventDictionaryPriority["P2"] = "P2";
})(EventDictionaryPriority || (exports.EventDictionaryPriority = EventDictionaryPriority = {}));
var EventDictionaryStatus;
(function (EventDictionaryStatus) {
    EventDictionaryStatus["Draft"] = "draft";
    EventDictionaryStatus["Active"] = "active";
    EventDictionaryStatus["Deprecated"] = "deprecated";
    EventDictionaryStatus["Archived"] = "archived";
})(EventDictionaryStatus || (exports.EventDictionaryStatus = EventDictionaryStatus = {}));
let EventDictionary = class EventDictionary {
};
exports.EventDictionary = EventDictionary;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ name: 'id', type: 'bigint' }),
    __metadata("design:type", String)
], EventDictionary.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EventDictionary.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_key', type: 'varchar', length: 128 }),
    __metadata("design:type", String)
], EventDictionary.prototype, "eventKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'zh_name', type: 'varchar', length: 255 }),
    __metadata("design:type", String)
], EventDictionary.prototype, "zhName", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'en_name', type: 'varchar', length: 255, nullable: true }),
    __metadata("design:type", String)
], EventDictionary.prototype, "enName", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], EventDictionary.prototype, "description", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'page_code', type: 'varchar', length: 128, nullable: true }),
    __metadata("design:type", String)
], EventDictionary.prototype, "pageCode", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'module_code', type: 'varchar', length: 128, nullable: true }),
    __metadata("design:type", String)
], EventDictionary.prototype, "moduleCode", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'event_type',
        type: 'enum',
        enum: EventDictionaryType,
    }),
    __metadata("design:type", String)
], EventDictionary.prototype, "eventType", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: EventDictionaryPriority,
        default: EventDictionaryPriority.P1,
    }),
    __metadata("design:type", String)
], EventDictionary.prototype, "priority", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 128, nullable: true }),
    __metadata("design:type", String)
], EventDictionary.prototype, "owner", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 32,
        default: 'v1',
    }),
    __metadata("design:type", String)
], EventDictionary.prototype, "version", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'enum',
        enum: EventDictionaryStatus,
        default: EventDictionaryStatus.Draft,
    }),
    __metadata("design:type", String)
], EventDictionary.prototype, "status", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], EventDictionary.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)({ name: 'updated_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], EventDictionary.prototype, "updatedAt", void 0);
exports.EventDictionary = EventDictionary = __decorate([
    (0, typeorm_1.Entity)('event_dictionary'),
    (0, typeorm_1.Index)(['websiteId']),
    (0, typeorm_1.Index)(['eventKey']),
    (0, typeorm_1.Index)(['status']),
    (0, typeorm_1.Index)(['eventType']),
    (0, typeorm_1.Index)(['websiteId', 'status']),
    (0, typeorm_1.Index)(['websiteId', 'eventType', 'status']),
    (0, typeorm_1.Index)(['websiteId', 'updatedAt']),
    (0, typeorm_1.Index)(['websiteId', 'eventKey'], { unique: true })
], EventDictionary);
//# sourceMappingURL=event-dictionary.entity.js.map