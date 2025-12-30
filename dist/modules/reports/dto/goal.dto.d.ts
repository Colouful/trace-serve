export declare class GoalParametersDto {
    startDate: Date;
    endDate: Date;
    type: string;
    value: string;
    operator?: string;
    property?: string;
}
export declare class GoalRequestDto {
    websiteId: string;
    parameters: GoalParametersDto;
    filters?: Record<string, any>;
}
