/**
 * 测试IP解析完整流程
 */

const { getGeoIPWithCache } = require('./dist/common/utils/geoip.util');

async function testIPParsing() {
  console.log('开始测试IP解析...\n');

  // 测试IP列表
  const testIPs = [
    '114.114.114.114',   // 中国DNS
    '180.76.76.76',      // 百度DNS
    '8.8.8.8',           // Google DNS
    '127.0.0.1',         // 本地IP
    '192.168.1.1',       // 内网IP
    '10.0.0.1',          // 内网IP
    '172.16.0.1',        // 内网IP
    '172.32.0.1',        // 公网IP（不是内网）
  ];

  for (const ip of testIPs) {
    console.log(`\n测试IP: ${ip}`);
    try {
      const result = await getGeoIPWithCache(ip);
      console.log(`  结果:`, JSON.stringify(result, null, 2));
      
      if (!result.country) {
        console.log(`  ⚠️  未解析到国家信息`);
      } else {
        console.log(`  ✅ 解析成功: ${result.country} ${result.region || ''} ${result.city || ''}`);
      }
    } catch (error) {
      console.log(`  ❌ 错误:`, error.message);
    }
  }
}

testIPParsing().catch(console.error);

