#!/bin/bash
# 快速修复部署问题的脚本

echo "=== 检查构建文件 ==="
if [ ! -f "dist/common/utils/geoip.util.js" ]; then
    echo "❌ geoip.util.js 不存在，重新构建..."
    npm run build
fi

echo "=== 验证文件 ==="
node verify-deployment.js

echo "=== 列出需要部署的关键文件 ==="
echo "以下文件必须部署到生产环境:"
find dist/common/utils -name "geoip*.js" -o -name "geoip*.d.ts" | sort
