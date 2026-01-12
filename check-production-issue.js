#!/usr/bin/env node
/**
 * 诊断生产环境模块找不到的问题
 * 在生产环境运行此脚本来检查问题
 */

const fs = require('fs');
const path = require('path');

console.log('=== 生产环境诊断 ===\n');

// 1. 检查文件是否存在
const basePath = process.cwd();
const geoipPath = path.join(basePath, 'dist/common/utils/geoip.util.js');
const sendServicePath = path.join(basePath, 'dist/modules/send/send.service.js');

console.log('1. 文件存在性检查:');
console.log(`   工作目录: ${basePath}`);
console.log(`   geoip.util.js: ${fs.existsSync(geoipPath) ? '✅ 存在' : '❌ 不存在'} (${geoipPath})`);
console.log(`   send.service.js: ${fs.existsSync(sendServicePath) ? '✅ 存在' : '❌ 不存在'} (${sendServicePath})`);

// 2. 检查文件权限
if (fs.existsSync(geoipPath)) {
  try {
    fs.accessSync(geoipPath, fs.constants.R_OK);
    console.log('   geoip.util.js 权限: ✅ 可读');
  } catch (e) {
    console.log('   geoip.util.js 权限: ❌ 不可读');
  }
}

// 3. 检查相对路径解析
console.log('\n2. 路径解析测试:');
const sendDir = path.dirname(sendServicePath);
const relativePath = path.relative(sendDir, geoipPath);
console.log(`   从 send.service.js 到 geoip.util.js 的相对路径: ${relativePath}`);
console.log(`   期望的路径: ../../common/utils/geoip.util.js`);

// 4. 尝试加载模块
console.log('\n3. 模块加载测试:');
try {
  const geoip = require(geoipPath);
  console.log('   ✅ geoip.util.js 可以加载');
  console.log(`   导出: ${Object.keys(geoip).join(', ')}`);
} catch (e) {
  console.log(`   ❌ geoip.util.js 加载失败: ${e.message}`);
}

// 5. 检查 Node.js 版本
console.log('\n4. 环境信息:');
console.log(`   Node.js 版本: ${process.version}`);
console.log(`   平台: ${process.platform}`);

// 6. 列出 dist/common/utils 目录
console.log('\n5. dist/common/utils 目录内容:');
const utilsDir = path.join(basePath, 'dist/common/utils');
if (fs.existsSync(utilsDir)) {
  const files = fs.readdirSync(utilsDir).filter(f => f.endsWith('.js'));
  console.log(`   找到 ${files.length} 个 .js 文件:`);
  files.forEach(f => {
    const fullPath = path.join(utilsDir, f);
    const stats = fs.statSync(fullPath);
    console.log(`     ${f} (${stats.size} bytes)`);
  });
} else {
  console.log('   ❌ 目录不存在');
}

console.log('\n=== 诊断完成 ===');
