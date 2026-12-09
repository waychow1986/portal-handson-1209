#!/usr/bin/env bash
# 运行首页浏览器用例。使用镜像预装的全局 playwright 库与 /ms-playwright 浏览器，不访问 npm 仓库。
# --require-url：必须对着 AIDH_SERVICE_WEB_URL 指向的已部署环境测试，未设置时立即失败。
set -euo pipefail
cd "$(dirname "$0")/.."

if [[ "${1:-}" == "--require-url" && -z "${AIDH_SERVICE_WEB_URL:-}" ]]; then
  echo "AIDH_SERVICE_WEB_URL 未设置：端到端用例必须对着测试环境地址运行" >&2
  exit 1
fi

export NODE_PATH="$(npm root -g)${NODE_PATH:+:$NODE_PATH}"
export PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/ms-playwright}"

exec node --test tests/e2e/
