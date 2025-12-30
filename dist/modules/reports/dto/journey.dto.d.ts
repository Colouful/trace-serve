export declare class JourneyParametersDto {
    startDate: Date;
    endDate: Date;
    steps: number;
    startStep?: string;
    endStep?: string;
}
export declare class JourneyRequestDto {
    websiteId: string;
    parameters: JourneyParametersDto;
    filters?: Record<string, any>;
}
