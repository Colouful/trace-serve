import { DataSource } from 'typeorm';
export type AdminQueryResult = {
    data: any[];
} | {
    data: any[];
    total: number;
    pageNum: number;
    pageSize: number;
};
export declare class AdminQueryService {
    private readonly dataSource;
    constructor(dataSource: DataSource);
    private isReadOnlySql;
    executeQuery(query: string, pageNum?: number, pageSize?: number): Promise<AdminQueryResult>;
}
