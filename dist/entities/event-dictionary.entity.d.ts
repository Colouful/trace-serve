export declare enum EventDictionaryType {
    Click = "click",
    Input = "input",
    View = "view",
    Event = "event"
}
export declare enum EventDictionaryPriority {
    P0 = "P0",
    P1 = "P1",
    P2 = "P2"
}
export declare enum EventDictionaryStatus {
    Draft = "draft",
    Active = "active",
    Deprecated = "deprecated",
    Archived = "archived"
}
export declare class EventDictionary {
    id: string;
    websiteId: string;
    eventKey: string;
    zhName: string;
    enName?: string | null;
    description?: string | null;
    pageCode?: string | null;
    moduleCode?: string | null;
    eventType: EventDictionaryType;
    priority: EventDictionaryPriority;
    owner?: string | null;
    version: string;
    status: EventDictionaryStatus;
    createdAt?: Date;
    updatedAt?: Date;
}
