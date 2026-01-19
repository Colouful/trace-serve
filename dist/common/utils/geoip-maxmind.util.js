"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGeoIPFromMaxMind = getGeoIPFromMaxMind;
const maxmind = __importStar(require("maxmind"));
const path = __importStar(require("path"));
const fs = __importStar(require("fs"));
let cityLookup = null;
let dbPath = null;
function initMaxMindDB() {
    if (dbPath && fs.existsSync(dbPath)) {
        return dbPath;
    }
    const speedEnv = process.env.SPEED_ENV || 'dev';
    const isProduction = speedEnv === 'prod' || speedEnv === 'pre';
    const isDevelopment = speedEnv === 'dev' || speedEnv === 'local';
    const possiblePaths = [];
    if (process.env.GEOIP_DB_PATH) {
        possiblePaths.push(process.env.GEOIP_DB_PATH);
    }
    if (isProduction) {
        possiblePaths.push(path.join(process.cwd(), 'dist', 'data', 'GeoLite2-City.mmdb'), path.join(__dirname, '../../data/GeoLite2-City.mmdb'));
    }
    else if (isDevelopment) {
        possiblePaths.push(path.join(process.cwd(), 'data', 'GeoLite2-City.mmdb'), path.join(process.cwd(), 'GeoLite2-City.mmdb'));
    }
    possiblePaths.push(path.join(process.cwd(), 'dist', 'data', 'GeoLite2-City.mmdb'), path.join(process.cwd(), 'data', 'GeoLite2-City.mmdb'), path.join(process.cwd(), 'GeoLite2-City.mmdb'), path.join(__dirname, '../../data/GeoLite2-City.mmdb'), path.join(__dirname, '../../../data/GeoLite2-City.mmdb'), path.join(__dirname, '../../../GeoLite2-City.mmdb'));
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
async function loadMaxMindDB() {
    if (cityLookup) {
        console.log('[GeoIP-MaxMind] 数据库已加载，使用缓存');
        return cityLookup;
    }
    console.log('[GeoIP-MaxMind] 开始加载数据库...');
    const foundDbPath = initMaxMindDB();
    if (!foundDbPath) {
        console.warn('[GeoIP-MaxMind] ❌ GeoLite2-City.mmdb 数据库文件未找到。请下载数据库文件到以下位置之一：');
        console.warn('  - data/GeoLite2-City.mmdb');
        console.warn('  - GeoLite2-City.mmdb (项目根目录)');
        console.warn('  - 或设置环境变量 GEOIP_DB_PATH 指定数据库文件路径');
        console.warn('下载地址: https://www.maxmind.com/en/accounts/current/geoip/downloads');
        return null;
    }
    console.log(`[GeoIP-MaxMind] 找到数据库文件: ${foundDbPath}`);
    try {
        console.log('[GeoIP-MaxMind] 正在打开数据库文件...');
        cityLookup = await maxmind.open(foundDbPath);
        console.log(`[GeoIP-MaxMind] ✅ 数据库加载成功: ${foundDbPath}`);
        return cityLookup;
    }
    catch (error) {
        console.error('[GeoIP-MaxMind] ❌ 加载数据库失败:', error?.message || error);
        console.error('[GeoIP-MaxMind] 错误堆栈:', error?.stack);
        return null;
    }
}
function isPrivateIP(ip) {
    if (!ip || ip === '127.0.0.1' || ip === 'localhost') {
        return true;
    }
    if (ip.startsWith('192.168.')) {
        return true;
    }
    if (ip.startsWith('10.')) {
        return true;
    }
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
async function getGeoIPFromMaxMind(ip) {
    console.log(`[GeoIP-MaxMind] 开始解析IP: ${ip}`);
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
        const countryNames = result.country?.names;
        const country = (countryNames && (countryNames['zh-CN'] || countryNames.en)) ||
            result.country?.iso_code ||
            undefined;
        const subdivisionNames = result.subdivisions?.[0]?.names;
        const region = (subdivisionNames && (subdivisionNames['zh-CN'] || subdivisionNames.en)) ||
            result.subdivisions?.[0]?.iso_code ||
            undefined;
        const cityNames = result.city?.names;
        const city = (cityNames && (cityNames['zh-CN'] || cityNames.en)) ||
            undefined;
        const finalResult = {
            country,
            region,
            city,
        };
        console.log(`[GeoIP-MaxMind] 解析结果:`, finalResult);
        return finalResult;
    }
    catch (error) {
        console.error(`[GeoIP-MaxMind] ❌ 解析IP ${ip} 失败:`, error?.message || error);
        console.error(`[GeoIP-MaxMind] 错误堆栈:`, error?.stack);
        return {};
    }
}
//# sourceMappingURL=geoip-maxmind.util.js.map