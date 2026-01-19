/**
 * @file 使用MaxMind GeoLite2离线数据库解析IP地址
 * 需要下载GeoLite2-City.mmdb文件到项目根目录的data目录
 */

import * as maxmind from 'maxmind';
import * as path from 'path';
import * as fs from 'fs';

interface GeoIPResult {
  country?: string;
  region?: string;
  city?: string;
}

let cityLookup: maxmind.Reader<maxmind.CityResponse> | null = null;
let dbPath: string | null = null;

/**
 * 初始化MaxMind数据库
 * 数据库文件路径优先级：
 * 1. 环境变量 GEOIP_DB_PATH
 * 2. 项目根目录下的 data/GeoLite2-City.mmdb
 * 3. 项目根目录下的 GeoLite2-City.mmdb
 * 4. dist目录下的 data/GeoLite2-City.mmdb（生产环境）
 * 5. 编译后的相对路径
 */
function initMaxMindDB(): string | null {
  // 如果已经初始化过，直接返回
  if (dbPath && fs.existsSync(dbPath)) {
    return dbPath;
  }

  // 根据环境变量判断运行环境
  const speedEnv = process.env.SPEED_ENV || 'dev';
  const isProduction = speedEnv === 'prod' || speedEnv === 'pre';
  const isDevelopment = speedEnv === 'dev' || speedEnv === 'local';

  // 根据环境设置不同的路径优先级
  // 生产/预发环境：优先查找 dist/data/
  // 开发环境：优先查找 data/
  const possiblePaths: string[] = [];

  // 1. 环境变量指定的路径（最高优先级）
  if (process.env.GEOIP_DB_PATH) {
    possiblePaths.push(process.env.GEOIP_DB_PATH);
  }

  if (isProduction) {
    // 生产/预发环境：优先查找 dist/data/
    possiblePaths.push(
      path.join(process.cwd(), 'dist', 'data', 'GeoLite2-City.mmdb'),
      path.join(__dirname, '../../data/GeoLite2-City.mmdb'), // 从 dist/common/utils 到 dist/data
    );
  } else if (isDevelopment) {
    // 开发环境：优先查找 data/
    possiblePaths.push(
      path.join(process.cwd(), 'data', 'GeoLite2-City.mmdb'),
      path.join(process.cwd(), 'GeoLite2-City.mmdb'),
    );
  }

  // 通用路径（作为备用）
  possiblePaths.push(
    path.join(process.cwd(), 'dist', 'data', 'GeoLite2-City.mmdb'),
    path.join(process.cwd(), 'data', 'GeoLite2-City.mmdb'),
    path.join(process.cwd(), 'GeoLite2-City.mmdb'),
    path.join(__dirname, '../../data/GeoLite2-City.mmdb'),
    path.join(__dirname, '../../../data/GeoLite2-City.mmdb'),
    path.join(__dirname, '../../../GeoLite2-City.mmdb'),
  );

  // 去重并过滤掉undefined/null
  const uniquePaths = Array.from(new Set(possiblePaths.filter(Boolean)));

  console.log(`[GeoIP-MaxMind] 环境: ${speedEnv} (${isProduction ? '生产/预发' : '开发'})`);
  console.log('[GeoIP-MaxMind] 查找数据库文件，尝试路径:');
  for (const dbPathOption of uniquePaths) {
    console.log(`  - ${dbPathOption}`);
    if (dbPathOption && fs.existsSync(dbPathOption)) {
      dbPath = dbPathOption;
      console.log(`[GeoIP-MaxMind] ✅ 找到数据库文件: ${dbPath}`);
      return dbPath;
    }
  }

  return null;
}

/**
 * 加载MaxMind数据库
 */
async function loadMaxMindDB(): Promise<maxmind.Reader<maxmind.CityResponse> | null> {
  if (cityLookup) {
    console.log('[GeoIP-MaxMind] 数据库已加载，使用缓存');
    return cityLookup;
  }

  console.log('[GeoIP-MaxMind] 开始加载数据库...');
  const foundDbPath = initMaxMindDB();
  if (!foundDbPath) {
    console.warn(
      '[GeoIP-MaxMind] ❌ GeoLite2-City.mmdb 数据库文件未找到。请下载数据库文件到以下位置之一：',
    );
    console.warn('  - data/GeoLite2-City.mmdb');
    console.warn('  - GeoLite2-City.mmdb (项目根目录)');
    console.warn('  - 或设置环境变量 GEOIP_DB_PATH 指定数据库文件路径');
    console.warn(
      '下载地址: https://www.maxmind.com/en/accounts/current/geoip/downloads',
    );
    return null;
  }

  console.log(`[GeoIP-MaxMind] 找到数据库文件: ${foundDbPath}`);
  try {
    console.log('[GeoIP-MaxMind] 正在打开数据库文件...');
    cityLookup = await maxmind.open<maxmind.CityResponse>(foundDbPath);
    console.log(`[GeoIP-MaxMind] ✅ 数据库加载成功: ${foundDbPath}`);
    return cityLookup;
  } catch (error: any) {
    console.error('[GeoIP-MaxMind] ❌ 加载数据库失败:', error?.message || error);
    console.error('[GeoIP-MaxMind] 错误堆栈:', error?.stack);
    return null;
  }
}

/**
 * 使用MaxMind数据库解析IP地址
 * @param ip IP地址
 * @returns 地理位置信息
 */
/**
 * 检查是否为内网IP
 */
function isPrivateIP(ip: string): boolean {
  if (!ip || ip === '127.0.0.1' || ip === 'localhost') {
    return true;
  }
  
  // 192.168.0.0/16
  if (ip.startsWith('192.168.')) {
    return true;
  }
  
  // 10.0.0.0/8
  if (ip.startsWith('10.')) {
    return true;
  }
  
  // 172.16.0.0/12 (172.16.0.0 - 172.31.255.255)
  if (ip.startsWith('172.')) {
    const parts = ip.split('.');
    if (parts.length >= 2) {
      const secondOctet = parseInt(parts[1], 10);
      if (secondOctet >= 16 && secondOctet <= 31) {
        return true;
      }
    }
  }
  
  return false;
}

export async function getGeoIPFromMaxMind(
  ip: string,
): Promise<GeoIPResult> {
  console.log(`[GeoIP-MaxMind] 开始解析IP: ${ip}`);
  
  // 检查是否为内网IP
  if (isPrivateIP(ip)) {
    console.log(`[GeoIP-MaxMind] IP ${ip} 是内网IP，跳过解析`);
    return {};
  }

  try {
    const lookup = await loadMaxMindDB();
    if (!lookup) {
      console.warn(`[GeoIP-MaxMind] 数据库未加载，无法解析IP: ${ip}`);
      return {};
    }

    console.log(`[GeoIP-MaxMind] 查询数据库中的IP: ${ip}`);
    const result = lookup.get(ip);

    if (!result) {
      console.log(`[GeoIP-MaxMind] 数据库未找到IP ${ip} 的地理位置信息`);
      return {};
    }

    console.log(`[GeoIP-MaxMind] 数据库查询成功，原始数据:`, {
      country: result.country?.names,
      region: result.subdivisions?.[0]?.names,
      city: result.city?.names,
    });

    // 获取中文名称，如果没有则使用英文名称
    const countryNames = result.country?.names;
    const country =
      (countryNames && (countryNames['zh-CN'] || countryNames.en)) ||
      result.country?.iso_code ||
      undefined;

    const subdivisionNames = result.subdivisions?.[0]?.names;
    const region =
      (subdivisionNames && (subdivisionNames['zh-CN'] || subdivisionNames.en)) ||
      result.subdivisions?.[0]?.iso_code ||
      undefined;

    const cityNames = result.city?.names;
    const city =
      (cityNames && (cityNames['zh-CN'] || cityNames.en)) ||
      undefined;

    const finalResult = {
      country,
      region,
      city,
    };
    
    console.log(`[GeoIP-MaxMind] 解析结果:`, finalResult);
    return finalResult;
  } catch (error: any) {
    console.error(`[GeoIP-MaxMind] ❌ 解析IP ${ip} 失败:`, error?.message || error);
    console.error(`[GeoIP-MaxMind] 错误堆栈:`, error?.stack);
    return {};
  }
}

