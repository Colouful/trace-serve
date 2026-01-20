"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getGeoIP = getGeoIP;
exports.getGeoIPWithCache = getGeoIPWithCache;
const axios_1 = __importDefault(require("axios"));
const geoip_maxmind_util_1 = require("./geoip-maxmind.util");
async function getGeoIPFromIpip(ip) {
    try {
        const config = {
            method: 'GET',
            url: `https://freeapi.ipip.net/${ip}`,
            headers: {
                'User-Agent': 'Mozilla/5.0',
            },
            timeout: 3000,
        };
        const response = await (0, axios_1.default)(config);
        const data = response.data;
        if (Array.isArray(data) && data.length >= 3) {
            return {
                country: data[0] || undefined,
                region: data[1] || undefined,
                city: data[2] || undefined,
            };
        }
        return {};
    }
    catch (error) {
        return {};
    }
}
async function getGeoIPFromIpApi(ip) {
    try {
        const config = {
            method: 'GET',
            url: `http://ip-api.com/json/${ip}?lang=zh-CN`,
            headers: {
                'User-Agent': 'Mozilla/5.0',
            },
            timeout: 3000,
        };
        const response = await (0, axios_1.default)(config);
        const data = response.data;
        if (data.status === 'success') {
            return {
                country: data.country || undefined,
                region: data.regionName || data.region || undefined,
                city: data.city || undefined,
            };
        }
        return {};
    }
    catch (error) {
        return {};
    }
}
async function getGeoIPFromIpSb(ip) {
    try {
        const config = {
            method: 'GET',
            url: `https://api.ip.sb/geoip/${ip}`,
            headers: {
                'User-Agent': 'Mozilla/5.0',
                Accept: 'application/json',
            },
            timeout: 3000,
        };
        const response = await (0, axios_1.default)(config);
        const data = response.data;
        return {
            country: data.country || undefined,
            region: data.region || data.regionName || undefined,
            city: data.city || undefined,
        };
    }
    catch (error) {
        return {};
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
async function getGeoIP(ip) {
    if (isPrivateIP(ip)) {
        return {};
    }
    let result = await (0, geoip_maxmind_util_1.getGeoIPFromMaxMind)(ip);
    if (result.country) {
        return result;
    }
    result = await getGeoIPFromIpApi(ip);
    if (result.country) {
        return result;
    }
    result = await getGeoIPFromIpSb(ip);
    if (result.country) {
        return result;
    }
    result = await getGeoIPFromIpip(ip);
    if (result.country) {
        return result;
    }
    return {};
}
const geoIPCache = new Map();
const CACHE_TTL = 24 * 60 * 60 * 1000;
async function getGeoIPWithCache(ip) {
    const cached = geoIPCache.get(ip);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
        return cached.result;
    }
    const result = await getGeoIP(ip);
    if (result.country) {
        geoIPCache.set(ip, { result, timestamp: Date.now() });
    }
    if (geoIPCache.size > 10000) {
        const firstKey = geoIPCache.keys().next().value;
        geoIPCache.delete(firstKey);
    }
    return result;
}
//# sourceMappingURL=geoip.util.js.map