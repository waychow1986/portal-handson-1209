# 系统现状

本文只记录仓库代码中已有的事实，每条注明出处（仓库相对路径与行号）。最近一次更新：交付 DLV-20261209-B60DA69BD221 V1（Feature 目录 `.ai-delivery/features/002-v1`），本次新建首页及其服务、测试和部署文件；在此之前仓库只有 `README.md` 与交付平台文件，没有页面代码。

## 1. 概览

- 项目：`portal-handson-1209`，Portal 动手走查用的测试项目（2026-12-09），用完可清理（`README.md:1-2`）。
- 包名 `portal-handson-home`，版本 `1.0.0`，`private: true`，说明“核验编号走查项目首页”（`package.json:2-5`）。
- 系统只有一个对外服务 `web`：一个静态首页，由 Node 标准库 HTTP 服务在 `/` 提供（`docs/deployment.json:4-11`，`src/server.js:18-37`）。
- 没有数据存储、没有外部依赖、没有凭据（`docs/dependencies.json:3-4`；`src/server.js` 只引用 `node:http`、`node:fs`、`node:path`，`src/server.js:2-4`）。

## 2. 模块

| 模块 | 路径 | 职责 | 出处 |
|---|---|---|---|
| HTTP 服务 | `src/server.js` | 启动时把首页读入内存；`GET`/`HEAD /` 返回首页，其余返回 404；写 JSON 行日志 | `src/server.js:6-56` |
| 首页 | `public/index.html` | 唯一页面，内联样式，不引用任何外部资源 | `public/index.html:1-30` |
| 单元测试 | `tests/unit/server.test.js` | 进程内起服务，核对 HTTP 契约与页面文件 | `tests/unit/server.test.js:1-83` |
| 浏览器用例 | `tests/e2e/home.e2e.test.js` | 用 Playwright Chromium 在三种视口核对首页内容与布局 | `tests/e2e/home.e2e.test.js:1-169` |
| 浏览器用例运行脚本 | `scripts/run-browser-tests.sh` | 设置 Playwright 路径并执行 `node --test tests/e2e/` | `scripts/run-browser-tests.sh:1-15` |
| 镜像 | `Dockerfile`、`.dockerignore` | 构建 `web` 服务镜像 | `Dockerfile:1-8`，`.dockerignore:1-5` |

`public/` 目录只有 `index.html` 一个文件（单元测试断言，`tests/unit/server.test.js:63-64`）。

## 3. 技术栈与版本

- 运行时：Node.js，`engines.node` 为 `>=22`（`package.json:6`）；镜像基础 `node:22-alpine`（`Dockerfile:1`）。
- 只用 Node 标准库（`node:http`、`node:fs`、`node:path`）；`package.json` 没有 `dependencies`/`devDependencies`（`package.json:1-14`）。
- 测试：Node 内置测试运行器 `node --test`（`package.json:10`，`scripts/run-browser-tests.sh:15`）；浏览器用例用 `playwright` 的 `chromium`（`tests/e2e/home.e2e.test.js:8`），该库不在 `package.json` 中，取自全局安装目录（`NODE_PATH="$(npm root -g)"`），浏览器取自 `PLAYWRIGHT_BROWSERS_PATH`，缺省 `/ms-playwright`（`scripts/run-browser-tests.sh:12-13`）。
- 前端：纯 HTML + 内联 CSS，无脚本、无框架、无构建工具（`public/index.html:1-30`）。

## 4. 命令

`package.json` 中的脚本（`package.json:7-13`）：

| 脚本 | 命令 | 说明 |
|---|---|---|
| `lint` | `node --check src/server.js && node --check tests/unit/server.test.js && node --check tests/e2e/home.e2e.test.js` | 语法检查 |
| `build` | `node -e "require('./src/server.js').loadPage()"` | 加载服务模块并读取首页文件；没有编译步骤 |
| `test:unit` | `node --test tests/unit/` | 单元测试 |
| `test:integration` | `env -u AIDH_SERVICE_WEB_URL bash scripts/run-browser-tests.sh` | 浏览器用例，进程内起本地服务 |
| `test:e2e` | `bash scripts/run-browser-tests.sh --require-url` | 浏览器用例，对着 `AIDH_SERVICE_WEB_URL` 指向的已部署环境；未设置该变量时立即以非零码退出（`scripts/run-browser-tests.sh:7-10`） |

开发者验证命令的类别：`staticAnalysis` → `npm run lint`，`build` → `npm run build`，`developerTests` → `npm run test:unit`，`integrationTests` → `npm run test:integration`，`functionalTests` → `npm run test:e2e`（`.ai-delivery/features/002-v1/runtime/deployment.json:2-8`）。项目全量端到端命令为 `npm run test:e2e`（`docs/deployment.json:13`）。

启动服务：`node src/server.js`（`Dockerfile:8`）。

## 5. 依赖、配置与部署

- 依赖声明：`schemaVersion: 3`，`dependencies: []`，`secrets: []`（`docs/dependencies.json:1-5`）。
- 部署声明（`docs/deployment.json:1-27`）：
  - 服务 `web`：构建上下文 `.`、`Dockerfile`，端口 `8080`，健康检查路径 `/`，`exposed: true`（`docs/deployment.json:4-11`）。
  - `testIdentities: []`（`docs/deployment.json:14`）。
  - 错误日志规则 `server-error`：`structured`，字段 `level` 取值 `error`，消息字段 `msg`，严重度 `high`（`docs/deployment.json:16-25`）。
- 镜像：`WORKDIR /app`，只复制 `src` 与 `public`，`ENV NODE_ENV=production PORT=8080`，以数值用户 `10001` 运行，`EXPOSE 8080`（`Dockerfile:2-8`）；构建上下文排除 `.git`、`.ai-delivery`、`tests`、`docs`、`node_modules`（`.dockerignore:1-5`）；镜像中没有 `npm install` 步骤。
- 环境变量：
  - `PORT`：监听端口，缺省或非数字时为 `8080`（`src/server.js:44`）。
  - `NODE_ENV=production`：镜像中设置（`Dockerfile:5`），代码中未读取。
- `.gitignore` 忽略 `node_modules/`、`test-results/`、`*.log`（`.gitignore:1-3`）。

## 6. 接口

### 6.1 HTTP（服务 `web`）

| 请求 | 响应 | 出处 |
|---|---|---|
| `GET /`（路径按 `?` 之前部分匹配，允许任意查询串） | `200`，`Content-Type: text/html; charset=utf-8`，`Content-Length`，正文为 `public/index.html` 全文 | `src/server.js:21-28` |
| `HEAD /` | `200`，同上头部，无正文 | `src/server.js:22-27` |
| 其他任何路径或方法（如 `GET /other`、`GET /index.html`、`POST /`） | `404`，`Content-Type: text/plain; charset=utf-8`，正文 `Not Found`（`HEAD` 时无正文） | `src/server.js:30-35`，`tests/unit/server.test.js:52-61` |

首页在服务启动时读入内存一次，之后修改文件不会生效，需重启（`src/server.js:14-16`，`src/server.js:45`）。没有 JSON 接口、没有服务间调用。

### 6.2 模块导出

`src/server.js` 导出 `loadPage()`（同步读取 `public/index.html`，返回 Buffer）与 `createServer(page)`（返回未监听的 `http.Server`）；仅当作为主模块运行时才监听端口并注册信号处理（`src/server.js:13-19`，`src/server.js:39-56`）。

### 6.3 首页

结构（`public/index.html:21-28`）：

- `<html lang="zh-CN">`，标题 `核验编号走查`（`public/index.html:2`，`public/index.html:6`）。
- `<main>` 中一段正文 `<p class="body-line">这是核验编号走查项目的首页。</p>`。
- `<footer>` 中两段，自上而下：`<p class="welcome">欢迎体验功能走查</p>`、`<p class="copyright">© 2026 核验编号走查</p>`。
- 没有链接、图片、导航、脚本、外部样式等元素（`public/index.html:1-30`；单元测试断言，`tests/unit/server.test.js:63-69`）。欢迎语在 `src/`、`public/` 中只出现在 `public/index.html`（`tests/unit/server.test.js:71-83`）。

样式（`public/index.html:7-19`）：

- `html, body` 高 100%、无外边距；`body` 字体栈 `-apple-system, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", sans-serif`，字号 `16px`，行高 `1.6`，颜色 `#1f2329`，白底，纵向 flex、`min-height: 100%`。
- `main { flex: 1; padding: 48px 16px; }`，使页脚在内容不足一屏时贴在视口底部。
- `.body-line`：无外边距，居中。
- `footer { padding: 16px 16px 24px; }`。
- `.welcome`：无外边距，居中，`font-size: 16px`，颜色与字重继承正文。
- `.copyright`：上外边距 `4px`，居中，`font-size: 13px`，颜色 `#8f959e`。

## 7. 数据模型

无。服务不读写任何数据（`src/server.js:1-56`）。

## 8. 约定

- 日志：只写 JSON 行，字段 `level`、`msg`（可选 `port`）；`error` 级写标准错误，其余写标准输出（`src/server.js:8-11`）。启动成功写 `{"level":"info","msg":"listening","port":<端口>}`（`src/server.js:50`）；监听失败写错误码或错误名加 `listen failed`，未捕获异常写 `<错误名>: <消息>`，随后以退出码 1 退出（`src/server.js:40-49`）。不记录请求日志。
- 收到 `SIGTERM`/`SIGINT` 时关闭监听后以 0 退出（`src/server.js:51-53`）。
- 页面元素按无障碍角色定位：正文区为 `main`，页脚为 `contentinfo`（`tests/e2e/home.e2e.test.js:71-76`）。
- 测试文件位置：单元测试在 `tests/unit/`，浏览器用例在 `tests/e2e/`，均用 `node --test` 运行（`package.json:10`，`scripts/run-browser-tests.sh:15`）。

## 9. 测试

- 单元测试 `tests/unit/server.test.js`：进程内以随机端口起服务，核对 `GET /`（三段文字各出现一次、标题）、`GET /?a=1`、`HEAD /`、三种 404、`public/` 只有 `index.html` 且无链接/图片等元素、欢迎语只在首页（`tests/unit/server.test.js:16-83`）。
- 浏览器用例 `tests/e2e/home.e2e.test.js`：视口 1280×800、375×667、320×568 各跑一遍（`tests/e2e/home.e2e.test.js:14-18`），核对只有三项内容及顺序、版权说明与欢迎语逐字一致、欢迎语紧挨版权说明上方并独占一行、欢迎语与正文居中、二者字号 16px 且颜色字重字体相同、标题、页脚贴底、无横向滚动（`tests/e2e/home.e2e.test.js:62-163`）；另核对 `/other` 返回 404（`tests/e2e/home.e2e.test.js:165-169`）。每个视口的全页截图写入系统临时目录，不进仓库（`tests/e2e/home.e2e.test.js:161`）。
- 用例只读页面，不造数、无需清理（`tests/e2e/home.e2e.test.js:3`）。

## 10. 只供测试的入口与开关

- `AIDH_SERVICE_WEB_URL`：浏览器用例的被测地址。设置时对着该地址测（去掉末尾 `/`）；未设置时用 `createServer(loadPage())` 在进程内以随机端口起本地服务（`tests/e2e/home.e2e.test.js:24-33`）。`test:integration` 会显式清除它，`test:e2e` 要求必须设置（`package.json:11-12`，`scripts/run-browser-tests.sh:7-10`）。
- `PLAYWRIGHT_BROWSERS_PATH`：浏览器所在目录，缺省 `/ms-playwright`（`scripts/run-browser-tests.sh:13`）。
- 产品代码中没有只供测试的端点、开关或造数入口（`src/server.js:1-56`）；测试身份为空（`docs/deployment.json:14`）。
