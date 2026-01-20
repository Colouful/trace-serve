/**
 * @file IP地理位置解析工具
 * 优先使用MaxMind GeoLite2离线数据库，备用在线API服务
 */

import axios, { AxiosRequestConfig } from 'axios';
import { getGeoIPFromMaxMind } from './geoip-maxmind.util';

interface GeoIPResult {
  country?: string;
  region?: string;
  city?: string;
}

/**
 * 使用ipip.net API解析IP地址（支持中国IP）
 * @param ip IP地址
 * @returns 地理位置信息
 */
async function getGeoIPFromIpip(ip: string): Promise<GeoIPResult> {
  try {
    // ipip.net 免费API（支持中国IP，但在中国可能无法访问）
    const config: AxiosRequestConfig = {
      method: 'GET',
      url: `https://freeapi.ipip.net/${ip}`,
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
      timeout: 3000,
    };

    const response = await axios(config);
    const data = response.data;
    
    // ipip.net返回格式: ["中国", "北京", "北京市", "朝阳区", "联通", ""]
    if (Array.isArray(data) && data.length >= 3) {
      return {
        country: data[0] || undefined,
        region: data[1] || undefined,
        city: data[2] || undefined,
      };
    }

    return {};
  } catch (error: any) {
    // 静默失败，尝试其他方式
    // 如果是在中国，ipip.net可能无法访问，这是正常的
    return {};
  }
}

/**
 * 使用ip-api.com解析IP地址（免费，但对中国IP支持有限）
 * @param ip IP地址
 * @returns 地理位置信息
 */
async function getGeoIPFromIpApi(ip: string): Promise<GeoIPResult> {
  try {
    const config: AxiosRequestConfig = {
      method: 'GET',
      url: `http://ip-api.com/json/${ip}?lang=zh-CN`,
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
      timeout: 3000,
    };

    const response = await axios(config);
    const data = response.data;
    
    if (data.status === 'success') {
      return {
        country: data.country || undefined,
        region: data.regionName || data.region || undefined,
        city: data.city || undefined,
      };
    }

    return {};
  } catch (error) {
    return {};
  }
}

/**
 * 使用ip.sb API解析IP地址（支持中国IP，免费）
 * @param ip IP地址
 * @returns 地理位置信息
 */
async function getGeoIPFromIpSb(ip: string): Promise<GeoIPResult> {
  try {
    const config: AxiosRequestConfig = {
      method: 'GET',
      url: `https://api.ip.sb/geoip/${ip}`,
      headers: {
        'User-Agent': 'Mozilla/5.0',
        Accept: 'application/json',
      },
      timeout: 3000,
    };

    const response = await axios(config);
    const data = response.data;
    
    return {
      country: data.country || undefined,
      region: data.region || data.regionName || undefined,
      city: data.city || undefined,
    };
  } catch (error) {
    return {};
  }
}

/**
 * 解析IP地址获取地理位置信息
 * 优先使用MaxMind GeoLite2离线数据库，备用在线API服务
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

export async function getGeoIP(ip: string): Promise<GeoIPResult> {
  if (isPrivateIP(ip)) {
    return {};
  }

  // 优先使用MaxMind GeoLite2离线数据库（最准确，支持中国IP）
  let result = await getGeoIPFromMaxMind(ip);
  if (result.country) {
    return result;
  }

  // 备用方案1: ip-api.com（在线API，在中国可访问，支持中文）
  result = await getGeoIPFromIpApi(ip);
  if (result.country) {
    return result;
  }

  // 备用方案2: ip.sb（在线API，在中国可访问）
  result = await getGeoIPFromIpSb(ip);
  if (result.country) {
    return result;
  }

  // 备用方案3: ipip.net（在线API，如果在中国可能无法访问，但支持中国IP最好）
  result = await getGeoIPFromIpip(ip);
  if (result.country) {
    return result;
  }
  
  return {};
}

/**
 * 批量解析IP地址（带缓存，避免重复请求）
 */
const geoIPCache = new Map<string, { result: GeoIPResult; timestamp: number }>();
const CACHE_TTL = 24 * 60 * 60 * 1000; // 24小时缓存

export async function getGeoIPWithCache(ip: string): Promise<GeoIPResult> {
  const cached = geoIPCache.get(ip);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.result;
  }

  const result = await getGeoIP(ip);
  
  // 只有成功解析到国家信息才缓存，避免缓存空结果
  if (result.country) {
    geoIPCache.set(ip, { result, timestamp: Date.now() });
  }

  // 限制缓存大小，避免内存泄漏
  if (geoIPCache.size > 10000) {
    const firstKey = geoIPCache.keys().next().value;
    geoIPCache.delete(firstKey);
  }

  return result;
}

