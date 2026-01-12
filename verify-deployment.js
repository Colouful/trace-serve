#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const requiredFiles = [
  'dist/main.js',
  'dist/common/utils/geoip.util.js',
  'dist/common/utils/geoip-maxmind.util.js',
  'dist/modules/send/send.service.js',
];

console.log('=== 验证部署文件 ===');
let allExists = true;

requiredFiles.forEach(file => {
  const fullPath = path.resolve(file);
  const exists = fs.existsSync(fullPath);
  console.log(`${exists ? '✅' : '❌'} ${file}`);
  if (!exists) {
    allExists = false;
  }
});

if (allExists) {
  console.log('\n✅ 所有必需文件都存在');
  process.exit(0);
} else {
  console.log('\n❌ 缺少必需文件');
  process.exit(1);
}
