/**
 * 测试 MaxMind GeoLite2 数据库是否能正常加载和解析IP
 * 运行: node test-geoip.js
 */

const maxmind = require('maxmind');
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, 'data', 'GeoLite2-City.mmdb');

async function testGeoIP() {
  console.log('开始测试 MaxMind GeoLite2 数据库...\n');

  // 检查文件是否存在
  if (!fs.existsSync(dbPath)) {
    console.error(`❌ 数据库文件不存在: ${dbPath}`);
    process.exit(1);
  }

  console.log(`✅ 数据库文件存在: ${dbPath}`);
  console.log(`   文件大小: ${(fs.statSync(dbPath).size / 1024 / 1024).toFixed(2)} MB\n`);

  try {
    // 加载数据库
    console.log('正在加载数据库...');
    const lookup = await maxmind.open(dbPath);
    console.log('✅ 数据库加载成功\n');

    // 测试IP地址
    const testIPs = [
      '8.8.8.8',           // Google DNS (美国)
      '114.114.114.114',   // 114 DNS (中国)
      '180.76.76.76',      // 百度DNS (中国)
      '127.0.0.1',         // 本地IP
    ];

    console.log('测试IP地址解析:');
    console.log('='.repeat(60));

    for (const ip of testIPs) {
      try {
        const result = lookup.get(ip);
        
        if (result) {
          const country = result.country?.names?.['zh-CN'] || result.country?.names?.en || result.country?.isoCode || '未知';
          const region = result.subdivisions?.[0]?.names?.['zh-CN'] || result.subdivisions?.[0]?.names?.en || result.subdivisions?.[0]?.isoCode || '未知';
          const city = result.city?.names?.['zh-CN'] || result.city?.names?.en || '未知';
          
          console.log(`\nIP: ${ip}`);
          console.log(`  国家: ${country}`);
          console.log(`  省份: ${region}`);
          console.log(`  城市: ${city}`);
        } else {
          console.log(`\nIP: ${ip}`);
          console.log(`  结果: 未找到地理位置信息（可能是内网IP）`);
        }
      } catch (error) {
        console.log(`\nIP: ${ip}`);
        console.log(`  错误: ${error.message}`);
      }
    }

    console.log('\n' + '='.repeat(60));
    console.log('\n✅ 测试完成！数据库工作正常。');
    console.log('\n现在可以重启应用，系统将自动使用离线数据库解析IP地址。');

  } catch (error) {
    console.error('\n❌ 加载数据库失败:', error.message);
    console.error(error);
    process.exit(1);
  }
}

testGeoIP().catch(console.error);

