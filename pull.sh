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

# 如果没有冲突，执行 git push
echo "执行 git push origin dev_main:main"
git push origin dev_main:main
if [ $? -ne 0 ]; then
  echo "错误: git push 失败"
  exit 1
fi

echo "完成！"
