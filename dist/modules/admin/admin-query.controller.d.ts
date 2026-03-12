import { AdhocQueryDto } from './dto/adhoc-query.dto';
import { AdminQueryService } from './admin-query.service';
export declare class AdminQueryController {
    private readonly adminQueryService;
    constructor(adminQueryService: AdminQueryService);
    execute(dto: AdhocQueryDto): Promise<import("./admin-query.service").AdminQueryResult>;
}
