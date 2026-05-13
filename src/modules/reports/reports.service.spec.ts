import { ReportsService } from './reports.service';

describe('ReportsService filters', () => {
  const createService = (
    queryMock = jest.fn().mockResolvedValue([{ count: 0 }]),
  ) => {
    return new ReportsService(
      {} as any,
      {} as any,
      {} as any,
      { findOne: jest.fn() } as any,
      { query: queryMock } as any,
    );
  };

  it('漏斗来源筛选应解析 eq 操作符后再匹配 referrer_domain', async () => {
    const queryMock = jest.fn().mockResolvedValue([{ count: 1 }]);
    const service = createService(queryMock);

    await service.getFunnel(
      'website-1',
      {
        startDate: new Date('2026-05-13T00:00:00.000Z'),
        endDate: new Date('2026-05-13T23:59:59.999Z'),
        window: 30,
        steps: [{ type: 'path', value: '/login' }],
      } as any,
      { referrer: 'eq.uxq.yaoqitech.cn' },
    );

    expect(queryMock).toHaveBeenCalledTimes(1);
    expect(queryMock.mock.calls[0][0]).toContain('event.referrer_domain = ?');
    expect(queryMock.mock.calls[0][1]).toContain('uxq.yaoqitech.cn');
    expect(queryMock.mock.calls[0][1]).not.toContain('eq.uxq.yaoqitech.cn');
  });

  it('漏斗会话维度筛选应解析 eq 操作符后再匹配 session 字段', async () => {
    const queryMock = jest.fn().mockResolvedValue([{ count: 1 }]);
    const service = createService(queryMock);

    await service.getFunnel(
      'website-1',
      {
        startDate: new Date('2026-05-13T00:00:00.000Z'),
        endDate: new Date('2026-05-13T23:59:59.999Z'),
        window: 30,
        steps: [{ type: 'path', value: '/login' }],
      } as any,
      { country: 'eq.China', browser: 'eq.Chrome' },
    );

    expect(queryMock.mock.calls[0][0]).toContain('session.country = ?');
    expect(queryMock.mock.calls[0][0]).toContain('session.browser = ?');
    expect(queryMock.mock.calls[0][1]).toContain('China');
    expect(queryMock.mock.calls[0][1]).toContain('Chrome');
    expect(queryMock.mock.calls[0][1]).not.toContain('eq.China');
    expect(queryMock.mock.calls[0][1]).not.toContain('eq.Chrome');
  });
});
