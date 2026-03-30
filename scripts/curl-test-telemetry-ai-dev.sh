#!/usr/bin/env bash
# AI 开发可观测 POST /api/telemetry/ai-dev/events — curl 自动化验收
# 用法：先启动服务，再执行：
#   TELEMETRY_TEST_BASE_URL=http://127.0.0.1:3007 bash scripts/curl-test-telemetry-ai-dev.sh
# 未设置 TELEMETRY_TEST_BASE_URL 时默认 http://127.0.0.1:80

set -euo pipefail

BASE_URL="${TELEMETRY_TEST_BASE_URL:-http://127.0.0.1:80}"
API="${BASE_URL%/}/api/telemetry/ai-dev/events"

echo "Target: $API"
echo "---"

fail() {
  echo "FAIL: $*" >&2
  exit 1
}

pass() {
  echo "PASS: $*"
}

# $1 name  $2 min HTTP  $3 max HTTP  $4 node assertion ( receives j )  $5+ curl extra args e.g. -d '...' or -H ... -d '...'
http_json_assert() {
  local name="$1"
  local minc="$2"
  local maxc="$3"
  local assert_js="$4"
  shift 4
  local body_file
  body_file="$(mktemp)"
  local code
  code=$(curl -sS -o "$body_file" -w "%{http_code}" -X POST "$API" \
    -H "Content-Type: application/json" \
    "$@")
  if [[ "$code" -lt "$minc" || "$code" -gt "$maxc" ]]; then
    cat "$body_file" >&2
    rm -f "$body_file"
    fail "$name: HTTP $code (expected $minc..$maxc)"
  fi
  node -e "
    const fs = require('fs');
    const j = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));
    const fn = new Function('j', process.argv[2]);
    fn(j);
  " "$body_file" "$assert_js" || {
    cat "$body_file" >&2
    rm -f "$body_file"
    fail "$name: body assertion"
  }
  rm -f "$body_file"
  pass "$name"
}

http_json_assert "1_single_valid" 200 201 \
  "if (j.code !== 0) throw new Error('code'); if (j.data.accepted !== 1 || j.data.rejected !== 0) throw new Error('counts'); const r=j.data.results[0]; if (r.status !== 'ok' || !r.id) throw new Error('result');" \
  -d '{"events":[{"eventName":"install_started","installationId":"curl-test-install","toolName":"curl-script","toolVersion":"0.0.1","properties":{"level":"full"}}]}'

http_json_assert "2_batch_header_key" 200 201 \
  "if (j.code !== 0) throw new Error('code'); if (j.data.accepted !== 2 || j.data.rejected !== 0) throw new Error('counts');" \
  -H "X-Telemetry-Ingest-Key: curl-test-secret-key" \
  -d '{"events":[{"eventName":"flow_triggered","sessionId":"sess-curl-1","durationMs":100,"properties":{"flowId":"onboarding"}},{"eventName":"verification_passed","success":1}]}'

http_json_assert "3_partial_success" 200 201 \
  "if (j.code !== 0) throw new Error('code'); if (j.data.accepted !== 1 || j.data.rejected !== 1) throw new Error('counts'); const bad=j.data.results.find(r=>r.index===0); const good=j.data.results.find(r=>r.index===1); if (!bad || bad.status !== 'error') throw new Error('bad'); if (!good || good.status !== 'ok') throw new Error('good');" \
  -d '{"events":[{"eventName":"not_a_real_event"},{"eventName":"expert_skipped","properties":{"reason":"user_declined"}}]}'

http_json_assert "4_snake_case" 200 201 \
  "if (j.code !== 0) throw new Error('code'); if (j.data.accepted !== 1) throw new Error('accepted');" \
  -d '{"events":[{"event_name":"usage_summary_generated","other_json":{"experiment":"A"},"properties":{"code_adoption_rate":0.42}}]}'

http_json_assert "5_blacklist_stripped" 200 201 \
  "if (j.code !== 0) throw new Error('code'); if (j.data.accepted !== 1) throw new Error('accepted');" \
  -d '{"events":[{"eventName":"install_completed","properties":{"email":"x@y.com","safeKey":"ok"}}]}'

# 校验失败时全局 HttpExceptionFilter 对 400 仍返回 HTTP 200 + code:-1（与登录等接口一致）
expect_validation_error() {
  local name="$1"
  shift
  local body_file
  body_file="$(mktemp)"
  local code
  code=$(curl -sS -o "$body_file" -w "%{http_code}" -X POST "$API" \
    -H "Content-Type: application/json" \
    "$@")
  node -e "
    const fs = require('fs');
    const j = JSON.parse(fs.readFileSync(process.argv[1], 'utf8'));
    const http = process.argv[2];
    const name = process.argv[3];
    const ok =
      (http === '400') ||
      (http === '200' && j.code === -1 && String(j.message || '').length > 0);
    if (!ok) {
      console.error(name, 'http=', http, 'body=', j);
      process.exit(1);
    }
  " "$body_file" "$code" "$name" || {
    cat "$body_file" >&2
    rm -f "$body_file"
    fail "$name"
  }
  rm -f "$body_file"
  pass "$name"
}

expect_validation_error "6_empty_events" -d '{"events":[]}'
expect_validation_error "7_missing_events" -d '{}'

echo "---"
echo "All curl tests passed."
