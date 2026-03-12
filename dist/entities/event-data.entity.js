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
exports.EventData = void 0;
const typeorm_1 = require("typeorm");
const website_entity_1 = require("./website.entity");
const website_event_entity_1 = require("./website-event.entity");
let EventData = class EventData {
};
exports.EventData = EventData;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ name: 'event_data_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EventData.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EventData.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_event_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EventData.prototype, "websiteEventId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'data_key', type: 'varchar', length: 500 }),
    __metadata("design:type", String)
], EventData.prototype, "dataKey", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'string_value',
        type: 'varchar',
        length: 2000,
        nullable: true,
    }),
    __metadata("design:type", String)
], EventData.prototype, "stringValue", void 0);
__decorate([
    (0, typeorm_1.Column)({
        name: 'number_value',
        type: 'decimal',
        precision: 19,
        scale: 4,
        nullable: true,
    }),
    __metadata("design:type", Number)
], EventData.prototype, "numberValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'date_value', type: 'timestamp', nullable: true }),
    __metadata("design:type", Date)
], EventData.prototype, "dateValue", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'data_type', type: 'int', unsigned: true }),
    __metadata("design:type", Number)
], EventData.prototype, "dataType", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], EventData.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => website_entity_1.Website, (website) => website.eventData),
    (0, typeorm_1.JoinColumn)({ name: 'website_id' }),
    __metadata("design:type", website_entity_1.Website)
], EventData.prototype, "website", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => website_event_entity_1.WebsiteEvent, (websiteEvent) => websiteEvent.eventData),
    (0, typeorm_1.JoinColumn)({ name: 'website_event_id' }),
    __metadata("design:type", website_event_entity_1.WebsiteEvent)
], EventData.prototype, "websiteEvent", void 0);
exports.EventData = EventData = __decorate([
    (0, typeorm_1.Entity)('event_data'),
    (0, typeorm_1.Index)(['createdAt']),
    (0, typeorm_1.Index)(['websiteId']),
    (0, typeorm_1.Index)(['websiteEventId']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt']),
    (0, typeorm_1.Index)(['websiteId', 'createdAt', 'dataKey'])
], EventData);
//# sourceMappingURL=event-data.entity.js.map