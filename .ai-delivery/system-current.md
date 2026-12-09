# 系统现状

本文只记录仓库代码中已有的事实，每条注明出处（仓库相对路径与行号）。更新依据：交付 DLV-20261209-7644F857A7F8 V1（首页底部版权说明）发布后的代码。

## 1. 概况

- 项目：portal-handson-1209，Portal 动手走查用的测试项目（2026-12-09），用完可清理。（出处：`README.md:1-2`）
- 系统只有一个对外服务 `web`：静态站点，只提供首页 `web/public/index.html` 一个页面。（出处：`docs/deployment.json:3-17`；`web/public/` 目录下只有 `index.html`，由 `tests/unit/home.test.cjs:19-21` 断言）
- 没有后端业务代码、没有 API、没有数据库，也没有服务之间的调用。（出处：仓库文件清单只有 `web/`、`tests/`、`docs/`、`README.md` 与平台文件；`docs/dependencies.json:3`）

## 2. 模块与目录

| 路径 | 作用 | 出处 |
|---|---|---|
| `web/public/index.html` | 首页，纯静态 HTML，样式内联在 `<style>` 中，不含 JavaScript | `web/public/index.html:1-22` |
| `web/nginx/default.conf` | nginx 站点配置 | `web/nginx/default.conf:1-11` |
| `web/Dockerfile` | `web` 服务镜像构建文件（构建上下文 `web/`） | `web/Dockerfile:1-5`；`docs/deployment.json:7-10` |
| `tests/support/static-server.cjs` | 测试用本地静态文件服务，只读 `web/public/`，不进入镜像 | `tests/support/static-server.cjs:2,7` |
| `tests/support/home-checks.cjs` | 首页验收检查 C1–C10 的共享实现（Playwright + Chromium），开发者测试与端到端用例共用 | `tests/support/home-checks.cjs:2-6,22,91,252` |
| `tests/unit/home.test.cjs` | 开发者测试：本地静态服务 + C1–C10 + U1 | `tests/unit/home.test.cjs:2,18-30` |
| `tests/e2e/home.e2e.test.cjs` | 端到端用例：对着部署后的首页跑 E1 + C1–C10 | `tests/e2e/home.e2e.test.cjs:2,15-25` |
| `docs/deployment.json` | 部署声明（服务、端口、健康检查、错误日志规则） | `docs/deployment.json:1-32` |
| `docs/dependencies.json` | 依赖声明（目前为空） | `docs/dependencies.json:1-5` |

## 3. 技术栈与版本

- 页面：HTML + 内联 CSS，无框架、无构建步骤、无 JavaScript。（出处：`web/public/index.html:1-22`）
- 托管：基础镜像 `nginxinc/nginx-unprivileged:1.27-alpine`，以 UID 101（非 root）运行，暴露 8080。（出处：`web/Dockerfile:1,4-5`）
- 测试：Node.js 内置 `node:test` 与 `node:assert/strict`，CommonJS（`.cjs` + `require`）；浏览器自动化用 `playwright` 的 `chromium`。（出处：`tests/support/home-checks.cjs:4-6`；`tests/unit/home.test.cjs:3-4`）
- `playwright` 不在仓库中声明安装（仓库没有 `package.json`），使用运行镜像中全局安装的版本，靠 `NODE_PATH=/usr/lib/node_modules` 解析。（出处：`tests/support/home-checks.cjs:3`；仓库文件清单）

## 4. 首页（`GET /`）

### 4.1 页面结构

- `<html lang="zh-CN">`，`<meta charset="utf-8">`，`<meta name="viewport" content="width=device-width, initial-scale=1">`。（出处：`web/public/index.html:2,4-5`）
- 标签页标题为“功能走查”。（出处：`web/public/index.html:6`）
- `<body>` 内只有一个元素：`<footer>© 2026 功能走查</footer>`（版权说明，纯文字、不是链接；年份固定写在 HTML 中，不随年份更新；只有中文一份，不做多语言）。（出处：`web/public/index.html:19-21`）
- 页面不引用任何外部资源：没有 `<a>`、`<script>`、`<link>`、`<img>`、`@font-face`、`@import`、`url(`。（出处：`web/public/index.html:1-22`；由 `tests/unit/home.test.cjs:22-27` 断言）

### 4.2 样式

| 选择器 | 样式 | 出处 |
|---|---|---|
| `html, body` | `margin: 0` | `web/public/index.html:8` |
| `body` | 纵向 flex（`display:flex; flex-direction:column`）；`min-height:100vh; min-height:100dvh`（`100vh` 为不支持 `dvh` 时的后备）；正文字号 `16px`；字体栈 `system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`；文字颜色 `#333`；背景 `#fff` | `web/public/index.html:9-15` |
| `footer` | `margin-top:auto`（推到底部）；`padding:16px 0`；`text-align:center`；字号 `14px`；颜色继承 body | `web/public/index.html:16` |

- 布局效果：内容不满一屏时版权说明贴浏览器窗口底部；内容超过一屏时按正常文档流排在内容之后、随页面滚动（未使用 `position:fixed/sticky`）。（出处：`web/public/index.html:10-11,16`；由 `tests/support/home-checks.cjs:129-178` 的 C4、C5 检查）

## 5. 接口契约

- 服务 `web`：对外（`exposed: true`），端口 8080，HTTP。（出处：`docs/deployment.json:4-15`；`web/nginx/default.conf:2`）
- `GET /`（等价 `GET /index.html`）：`200`，`Content-Type: text/html; charset=utf-8`，响应体为首页。（出处：`web/nginx/default.conf:4-6,8-10`；由 `tests/e2e/home.e2e.test.cjs:15-23` 的 E1 断言）
- 其他任何路径：`404`，nginx 默认 404 页，没有自定义错误页。（出处：`web/nginx/default.conf:8-10`）
- 健康检查路径为首页本身 `/`，没有单独的健康端点。（出处：`docs/deployment.json:14`）
- 没有 API、请求参数与认证；首页公开访问。（出处：`web/nginx/default.conf:1-11`；`web/public/index.html:1-22`）

## 6. 数据模型

- 无。系统不读写任何数据，没有数据库与业务状态。（出处：`docs/dependencies.json:3`；`web/public/index.html:1-22` 无脚本）

## 7. 依赖与配置

- 外部依赖：无；应用机密：无。（出处：`docs/dependencies.json:3-4`）
- 部署声明：服务 `web`，`build.context = "web"`，`build.file = "web/Dockerfile"`，`port = 8080`，`healthPath = "/"`，`exposed = true`；未声明 `testIdentities`。（出处：`docs/deployment.json:3-17`）
- 镜像内容：`web/nginx/default.conf` 复制到 `/etc/nginx/conf.d/default.conf`，`web/public/` 复制到 `/usr/share/nginx/html/`。（出处：`web/Dockerfile:2-3`）
- nginx 配置：`listen 8080`；`root /usr/share/nginx/html`；`index index.html`；`charset utf-8`；`log_not_found off`（浏览器自动请求的 `/favicon.ico` 等不存在的文件不写入错误日志）；`location /` 用 `try_files $uri $uri/ =404`。（出处：`web/nginx/default.conf:1-11`）
- 错误日志识别规则（`operations.errorLogRules`）：
  - `nginx-error-log`（`pattern`，severity `high`）：匹配 nginx 错误日志中级别为 `error`、`crit`、`alert`、`emerg` 的行。（出处：`docs/deployment.json:20-25`）
  - `nginx-5xx-response`（`pattern`，severity `medium`）：匹配访问日志中状态码为 5xx 的请求行。（出处：`docs/deployment.json:26-31`）
- 仓库中没有持续集成或部署脚本；镜像构建与部署由平台根据 `docs/deployment.json` 执行。（出处：仓库文件清单）

## 8. 命令

开发者命令声明在 `.ai-delivery/features/001-v1/runtime/deployment.json`（出处：该文件 `:2-17`）：

| 类别 | 命令 | 出处 |
|---|---|---|
| `staticAnalysis` | `node --check tests/support/static-server.cjs && node --check tests/support/home-checks.cjs && node --check tests/unit/home.test.cjs && node --check tests/e2e/home.e2e.test.cjs` | `runtime/deployment.json:4` |
| `staticAnalysis` | `python3 -m json.tool docs/deployment.json > /dev/null && python3 -m json.tool docs/dependencies.json > /dev/null` | `runtime/deployment.json:5` |
| `build` | `test -s web/public/index.html && test -s web/nginx/default.conf && test -s web/Dockerfile`（静态站没有编译步骤，只检查镜像要复制的文件齐全） | `runtime/deployment.json:8` |
| `developerTests` | `node --test 'tests/unit/*.test.cjs'` | `runtime/deployment.json:11` |
| `functionalTests` | `node --test 'tests/e2e/*.test.cjs'`（部署后对着测试环境执行） | `runtime/deployment.json:14` |

- 未声明 `integrationTests` 与 `developerSetupCommands`；运行测试不需要 `npm install`。（出处：`runtime/deployment.json:1-17`；仓库没有 `package.json`）

## 9. 测试与约定

- 测试文件一律用 CommonJS（`.cjs` + `require`），依赖镜像中全局安装的 `playwright`（`NODE_PATH=/usr/lib/node_modules`）。（出处：`tests/support/home-checks.cjs:3,6`）
- 首页验收检查 C1–C10 写在一处（`registerHomeChecks(getUrl)`），开发者测试与端到端用例只传入不同的首页地址。（出处：`tests/support/home-checks.cjs:22,252`；`tests/unit/home.test.cjs:30`；`tests/e2e/home.e2e.test.cjs:25`）
- 检查项：C1 版权说明是唯一的 `contentinfo` 地标且文字逐字一致；C2 不是链接；C3 英文浏览器语言下文字不变；C4 不满一屏时贴底；C5 超过一屏时随内容滚动；C6 水平居中；C7 正文 16px、版权说明 14px；C8 无其他可见内容；C9 标题、白底、#333；C10 系统字体栈、不加载额外字体或子资源。尺寸比较容差 ±1px。（出处：`tests/support/home-checks.cjs:8-9,91-250`）
- 开发者测试额外检查 U1：`web/public/` 只有 `index.html`，源码不含链接、脚本、外链样式、图片与字体。（出处：`tests/unit/home.test.cjs:18-28`）
- 端到端用例额外检查 E1：`GET /` 返回 200 与 `text/html; charset=utf-8`。（出处：`tests/e2e/home.e2e.test.cjs:15-23`）
- 关键控件定位：版权说明用 `getByRole('contentinfo')` 定位；页面没有 `link`、`button` 等可交互控件。（出处：`web/public/index.html:20`；`tests/support/home-checks.cjs:92-118`）
- 测试不造数、不需要清理，可重复执行。（出处：`tests/e2e/home.e2e.test.cjs:3`）

## 10. 只供测试的入口与开关

- 产品代码中没有测试专用入口、端点或开关。（出处：`web/public/index.html:1-22`；`web/nginx/default.conf:1-11`）
- 测试本地静态服务 `startStaticServer()`：监听 `127.0.0.1` 随机端口，只读 `web/public/`，路径以 `/` 结尾时补 `index.html`，越界或不存在的路径返回 404，非法编码返回 400；只在开发者测试中使用，不进入镜像。（出处：`tests/support/static-server.cjs:7-45`；`web/Dockerfile:2-3`）
- 端到端用例从环境变量 `AIDH_SERVICE_WEB_URL` 读取首页地址，缺少时直接失败（不跳过）。（出处：`tests/e2e/home.e2e.test.cjs:6-13`）
- “内容超过一屏”由测试在浏览器中临时往 `<body>` 开头插入高 3000px 的占位块模拟，只改测试浏览器中的页面副本，不改服务端。（出处：`tests/support/home-checks.cjs:141-148`）
- 不需要测试身份（部署声明未写 `testIdentities`）。（出处：`docs/deployment.json:1-32`）
