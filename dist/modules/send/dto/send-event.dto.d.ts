export declare enum CollectionType {
    EVENT = "event",
    IDENTIFY = "identify"
}
export declare class SendEventDto {
    type: CollectionType;
    payload: {
        website?: string;
        link?: string;
        pixel?: string;
        data?: Record<string, any>;
        hostname?: string;
        language?: string;
        referrer?: string;
        screen?: string;
        title?: string;
        url?: string;
        name?: string;
        tag?: string;
        ip?: string;
        userAgent?: string;
        timestamp?: number;
        id?: string;
        browser?: string;
        os?: string;
        device?: string;
    };
    error?: string;
}
