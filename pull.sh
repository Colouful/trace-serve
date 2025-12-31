#!/bin/bash

# 检查是否提供了 commit message
if [ -z "$1" ]; then
  echo "错误: 请提供 commit message"
  echo "用法: ./pull.sh 'commit message'"
  exit 1
fi

COMMIT_MSG="$1"

# 执行 git add .
echo "执行 git add ."
git add .
if [ $? -ne 0 ]; then
  echo "错误: git add 失败"
  exit 1
fi

# 执行 git commit
echo "执行 git commit -m \"feat: $COMMIT_MSG\""
git commit -m "feat: $COMMIT_MSG"
if [ $? -ne 0 ]; then
  echo "错误: git commit 失败"
  exit 1
fi

# 执行 git fetch
echo "执行 git fetch"
git fetch
if [ $? -ne 0 ]; then
  echo "错误: git fetch 失败"
  exit 1
fi

# 执行 git rebase origin/main
echo "执行 git rebase origin/main"
git rebase origin/main

# 检查 rebase 是否成功
if [ $? -ne 0 ]; then
  echo "错误: git rebase 有冲突或失败，请手动解决后继续"
  exit 1
fi

# 如果没有冲突，先推送到 dev_main 分支
echo "执行 git push origin dev_main"
git push origin dev_main
if [ $? -ne 0 ]; then
  echo "错误: git push dev_main 失败"
  exit 1
fi

# 尝试推送到 main 分支（如果 main 分支受保护，这一步会失败但不影响整体流程）
echo ""
echo "尝试推送到 main 分支..."
git push origin dev_main:main 2>&1
PUSH_RESULT=$?
if [ $PUSH_RESULT -ne 0 ]; then
  echo ""
  echo "⚠️  无法推送到 main 分支（main 分支受保护）"
  echo "✅ dev_main 分支已成功推送"
  echo "📝 请通过 GitLab 创建 Merge Request 将 dev_main 合并到 main"
  echo ""
  echo "脚本执行完成（dev_main 已推送）"
  exit 0
fi

echo ""
echo "✅ 完成！dev_main 和 main 分支都已成功推送"
