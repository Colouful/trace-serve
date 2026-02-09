export declare class FunnelStepDto {
    type: 'path' | 'event';
    value: string;
}
export declare class FunnelParametersDto {
    startDate: Date;
    endDate: Date;
    window: number;
    steps: FunnelStepDto[];
}
export declare class FunnelRequestDto {
    websiteId: string;
    parameters: FunnelParametersDto;
    filters?: Record<string, any>;
}
