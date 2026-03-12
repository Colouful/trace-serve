import { Injectable, BadRequestException } from '@nestjs/common';
import { DataSource } from 'typeorm';

const READ_ONLY_PREFIXES = ['SELECT', 'SHOW', 'DESCRIBE', 'DESC', 'EXPLAIN'];
const MAX_ROWS = 5000;
const DEFAULT_PAGE_NUM = 1;
const DEFAULT_PAGE_SIZE = 20;

export type AdminQueryResult =
  | { data: any[] }
  | {
      data: any[];
      total: number;
      pageNum: number;
      pageSize: number;
    };

@Injectable()
export class AdminQueryService {
  constructor(private readonly dataSource: DataSource) {}

  /**
   * 校验 SQL 是否为只读（仅允许 SELECT / SHOW / DESCRIBE / EXPLAIN）
   */
  private isReadOnlySql(sql: string): boolean {
    const trimmed = sql
      .replace(/\/\*[\s\S]*?\*\//g, '') // 去掉块注释
      .replace(/(--|#).*$/gm, '') // 去掉行注释
      .trim();
    const firstWord = trimmed.split(/\s+/)[0]?.toUpperCase();
    return firstWord ? READ_ONLY_PREFIXES.includes(firstWord) : false;
  }

  async executeQuery(
    query: string,
    pageNum?: number,
    pageSize?: number,
  ): Promise<AdminQueryResult> {
    if (!this.isReadOnlySql(query)) {
      throw new BadRequestException(
        '仅支持只读语句：SELECT、SHOW、DESCRIBE、EXPLAIN',
      );
    }

    let rows: any[];
    try {
      rows = await this.dataSource.query(query);
    } catch (err: any) {
      throw new BadRequestException(
        err?.message || '查询执行失败',
      );
    }

    const data = Array.isArray(rows) ? rows.slice(0, MAX_ROWS) : [];

    // 未传任一分页参数时保持原有行为：仅返回 data
    if (pageNum === undefined && pageSize === undefined) {
      return { data };
    }

    const effectivePageNum = pageNum ?? DEFAULT_PAGE_NUM;
    const effectivePageSize = pageSize ?? DEFAULT_PAGE_SIZE;
    const total = data.length;
    const offset = (effectivePageNum - 1) * effectivePageSize;
    const pagedData = data.slice(offset, offset + effectivePageSize);

    return {
      data: pagedData,
      total,
      pageNum: effectivePageNum,
      pageSize: effectivePageSize,
    };
  }
}
