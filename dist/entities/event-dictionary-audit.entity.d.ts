export declare enum EventDictionaryAuditAction {
    CreateEvent = "create_event",
    UpdateEvent = "update_event",
    UpdateStatus = "update_status",
    ArchiveEvent = "archive_event",
    CreateParam = "create_param"
}
export declare class EventDictionaryAudit {
    id: string;
    websiteId: string;
    eventKey?: string | null;
    action: EventDictionaryAuditAction;
    operatorId?: string | null;
    payload?: string | null;
    createdAt?: Date;
}
