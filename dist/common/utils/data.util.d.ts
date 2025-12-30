export declare enum DATA_TYPE {
    string = 1,
    number = 2,
    boolean = 3,
    date = 4,
    array = 5
}
export declare function isValidDateValue(value: string): boolean;
export declare function getDataType(value: any): string;
export declare function getStringValue(value: string, dataType: number): string;
export declare function flattenJSON(eventData: Record<string, any>, keyValues?: {
    key: string;
    value: any;
    dataType: number;
}[], parentKey?: string): {
    key: string;
    value: any;
    dataType: number;
}[];
