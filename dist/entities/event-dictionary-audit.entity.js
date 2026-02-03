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
exports.EventDictionaryAudit = exports.EventDictionaryAuditAction = void 0;
const typeorm_1 = require("typeorm");
var EventDictionaryAuditAction;
(function (EventDictionaryAuditAction) {
    EventDictionaryAuditAction["CreateEvent"] = "create_event";
    EventDictionaryAuditAction["UpdateEvent"] = "update_event";
    EventDictionaryAuditAction["UpdateStatus"] = "update_status";
    EventDictionaryAuditAction["ArchiveEvent"] = "archive_event";
    EventDictionaryAuditAction["CreateParam"] = "create_param";
})(EventDictionaryAuditAction || (exports.EventDictionaryAuditAction = EventDictionaryAuditAction = {}));
let EventDictionaryAudit = class EventDictionaryAudit {
};
exports.EventDictionaryAudit = EventDictionaryAudit;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)({ name: 'id', type: 'bigint' }),
    __metadata("design:type", String)
], EventDictionaryAudit.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'website_id', type: 'varchar', length: 36 }),
    __metadata("design:type", String)
], EventDictionaryAudit.prototype, "websiteId", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'event_key', type: 'varchar', length: 128, nullable: true }),
    __metadata("design:type", String)
], EventDictionaryAudit.prototype, "eventKey", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 50 }),
    __metadata("design:type", String)
], EventDictionaryAudit.prototype, "action", void 0);
__decorate([
    (0, typeorm_1.Column)({ name: 'operator_id', type: 'varchar', length: 36, nullable: true }),
    __metadata("design:type", String)
], EventDictionaryAudit.prototype, "operatorId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: true }),
    __metadata("design:type", String)
], EventDictionaryAudit.prototype, "payload", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)({ name: 'created_at', type: 'timestamp' }),
    __metadata("design:type", Date)
], EventDictionaryAudit.prototype, "createdAt", void 0);
exports.EventDictionaryAudit = EventDictionaryAudit = __decorate([
    (0, typeorm_1.Entity)('event_dictionary_audit'),
    (0, typeorm_1.Index)(['websiteId']),
    (0, typeorm_1.Index)(['eventKey']),
    (0, typeorm_1.Index)(['action']),
    (0, typeorm_1.Index)(['createdAt'])
], EventDictionaryAudit);
//# sourceMappingURL=event-dictionary-audit.entity.js.map