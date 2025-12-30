export declare class BreakdownParametersDto {
    startDate?: Date;
    endDate?: Date;
    fields: string[];
}
export declare class BreakdownRequestDto {
    websiteId: string;
    parameters: BreakdownParametersDto;
    filters?: Record<string, any>;
}
