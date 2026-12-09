# 编码计划：首页底部版权说明

## 0. 依据与现状

- 依据：已接受的意图（v3，AC1–AC5）、规格 `spec.md`（FR-001～FR-013、AC-001～AC-006、LF-001～LF-005）、已批准原型第 2 轮（`prototype/home.html`、`prototype/long.html`）。
- 现状：仓库只有 `README.md` 与平台文件，没有页面代码、没有系统现状文档（`.ai-delivery/system-current.md` 不存在）、没有持续集成或部署脚本，也没有已有测试。本次全部是新增，不改任何已有文件。
- 本次只做一件事：新建一个静态首页（根路径 `/`），页面上只有底部一行“© 2026 功能走查”，并把它作为一个对外服务部署出去。

## 1. 技术做法（最简）

| 决定 | 做法 | 理由（指回） |
|---|---|---|
| 页面形态 | 一个纯静态 HTML 文件 `web/public/index.html`，样式内联在 `<style>` 中，不含 JavaScript，不引用任何外部资源（字体、图片、脚本、样式表） | FR-001、FR-008（只有一行文字），FR-012（不加载额外字体）；没有数据、没有交互，不需要框架或构建 |
| 托管 | 官方非 root 版 nginx 镜像 `nginxinc/nginx-unprivileged:1.27-alpine`，监听 8080，以 UID 101 运行，只提供 `web/public/` 下的静态文件 | 平台要求每个服务有镜像、非 root 的数值 UID；静态文件服务不需要自写服务端代码 |
| 健康检查 | `healthPath` 用首页本身 `/` | 平台要求有端口时必须写 `healthPath`；不为健康另加端点 |
| 贴底布局 | `body` 为纵向 flex，`min-height:100vh; min-height:100dvh;`，`footer` 用 `margin-top:auto` 推到底部；内容超过一屏时 footer 按正常文档流排在内容之后（不用 `position:fixed/sticky`） | FR-005、AC-002。`100dvh` 让手机浏览器地址栏伸缩时仍贴可见窗口底部（只用 `100vh` 在 iOS Safari 上会把 footer 推到可见区域以下，削弱“贴窗口最底部”的体验）；`100vh` 是不支持 `dvh` 的浏览器的后备 |
| 居中 | `footer{text-align:center}`，footer 占满整行宽度 | FR-006、AC-003 |
| 字号/颜色/字体/留白 | `body{font-size:16px;color:#333;background:#fff;font-family:system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif}`；`footer{font-size:14px;padding:16px 0;margin-top:auto}`，颜色继承 body | FR-007、FR-009、FR-011、FR-012；与原型 `home.html` 一致 |
| 页面结构 | `<body>` 内只有 `<footer>© 2026 功能走查</footer>`（不放空的 `<main>`，避免读屏读到一个空的主体地标） | FR-008；原型的空 `<main>` 只起把 footer 推到底部的作用，这里由 `margin-top:auto` 代替，画面一致 |
| 404 日志 | nginx 配置 `log_not_found off;` | 浏览器会自动请求 `/favicon.ico`，否则每次访问都会在错误日志里写一条 `[error] open() ... failed`，触发下文的错误日志规则，制造误报。不加 favicon（规格没有要求） |

不做：其他页面、自定义错误页（规格“范围外边界”：沿用托管默认行为）、多语言、年份自动更新、JavaScript。

## 2. 改哪些文件与顺序

全部新增，按下列顺序实现（每条验收标准实现后在本地 `git commit`）：

1. `tests/support/static-server.cjs`：测试用的本地静态文件服务（Node 内置 `http`，只读 `web/public/`，未知路径返回 404），供开发者测试使用；不进入镜像。
2. `tests/support/home-checks.cjs`：首页验收检查的共享实现（Playwright + Chromium），入参为首页地址；开发者测试与端到端用例共用同一份检查，见第 5 节。
3. `tests/unit/home.test.cjs`：开发者测试。先写，确认在 `index.html` 不存在时失败（测试先行）。
4. `web/public/index.html`：首页（见下方骨架）。
5. `web/nginx/default.conf`：nginx 站点配置。
6. `web/Dockerfile`：镜像构建文件。
7. `tests/e2e/home.e2e.test.cjs`：端到端用例，对着 `AIDH_SERVICE_WEB_URL` 运行。
8. `.ai-delivery/features/001-v1/reports/implementation.md`：实现报告。

本计划会话已写出（属于编码计划，实现中改动它们属于实质变化，需 `replan`）：`docs/dependencies.json`、`docs/deployment.json`、`.ai-delivery/features/001-v1/runtime/deployment.json`。

### 2.1 `web/public/index.html` 骨架（字段级约定，实现按此写）

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>功能走查</title>
<style>
  html, body { margin: 0; }
  body {
    display: flex; flex-direction: column;
    min-height: 100vh; min-height: 100dvh;
    font-size: 16px;
    font-family: system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif;
    color: #333; background: #fff;
  }
  footer { margin-top: auto; padding: 16px 0; text-align: center; font-size: 14px; }
</style>
</head>
<body>
<footer>© 2026 功能走查</footer>
</body>
</html>
```

- 文件以 UTF-8 保存；“©”直接写字符（U+00A9），与“2026”、“功能走查”之间各一个普通空格（U+0020）。
- 不得出现 `<a>`、`<script>`、`<link>`、`<img>`、`@font-face`、`@import`、`url(`。

### 2.2 `web/nginx/default.conf`

```nginx
server {
    listen 8080;
    server_name _;
    root /usr/share/nginx/html;
    index index.html;
    charset utf-8;
    log_not_found off;
    location / {
        try_files $uri $uri/ =404;
    }
}
```

### 2.3 `web/Dockerfile`（构建上下文 `web/`）

```dockerfile
FROM nginxinc/nginx-unprivileged:1.27-alpine
COPY nginx/default.conf /etc/nginx/conf.d/default.conf
COPY public/ /usr/share/nginx/html/
USER 101
EXPOSE 8080
```

## 3. 接口契约与数据模型

- 服务 `web`（对外，端口 8080，HTTP；平台网关终止 TLS）。
- `GET /`（等价 `GET /index.html`）：`200`，`Content-Type: text/html; charset=utf-8`，响应体为 2.1 的首页。这是本次唯一的页面。
- 其他任何路径：`404`，nginx 默认 404 页（规格：页面无法打开时沿用托管环境默认行为，不另设错误页）。
- 没有 API、没有请求参数、没有服务之间的调用。
- 数据模型：无。首页不读写任何数据，没有数据库与业务状态。

## 4. 依赖与部署声明

- 外部依赖：无。`docs/dependencies.json` 为 `schemaVersion: 3`，`dependencies: []`、`secrets: []`，因此没有探测脚本、没有 IaC、没有应用机密。
- 部署声明 `docs/deployment.json`：一个服务 `web`，`build.context = "web"`，`build.file = "web/Dockerfile"`，`port = 8080`，`healthPath = "/"`，`exposed = true`。
- `testIdentities`：不需要。首页公开访问，不登录、不造数，端到端用例不需要任何测试账号或令牌，因此部署声明中不写该字段。
- `fullEndToEndCommands`：不写。项目目前只有本次的端到端用例，已经放在 `functionalTests` 中，同一组用例不在部署后重复执行两次；第 12 步登记冒烟时由平台挑选。
- 错误日志识别规则 `operations.errorLogRules`（按 nginx 实际的日志写法）：
  - `nginx-error-log`（`pattern`，severity `high`）：nginx 错误日志行，形如 `2026/12/09 11:00:00 [error] 29#29: *1 ...`，匹配级别 `error`、`crit`、`alert`、`emerg`；`notice`/`warn`/`info` 不报（启动信息属于这几级）。
  - `nginx-5xx-response`（`pattern`，severity `medium`）：访问日志（nginx 默认 `combined` 格式）中状态码为 5xx 的请求行，形如 `"GET / HTTP/1.1" 500 ...`。静态站正常不会出现 5xx。
  - 404 不当作错误（`log_not_found off;` 使其不进入错误日志；访问日志里的 404 不匹配上面的规则）。

## 5. 可测性约定（项目还没有系统现状，本次首次约定）

- **接口契约的位置**：本计划第 3 节；第 12 步由平台写入系统现状。
- **关键控件的无障碍角色与可见名称**：版权说明是 `<footer>` 元素，即 `contentinfo` 地标，用 `page.getByRole('contentinfo')` 定位，可见文字为 `© 2026 功能走查`。页面上没有 `link`、`button` 或其他可交互控件；`<html lang="zh-CN">`；标签页标题（`document.title`）为 `功能走查`。
- **造数与清理**：不需要。首页没有数据。“内容超过一屏”（FR-005 边界路径）在测试里由测试代码在浏览器中临时往 `<body>` 开头插入一个高 3000px 的占位块来模拟（与原型 `long.html` 的做法一致），只改测试浏览器里的那一份页面，不改服务端，不需要测试专用入口。
- **测试身份**：不需要，部署声明不写 `testIdentities`。
- **公开观察点**：没有。首页没有会变化的产品状态。
- **端到端用例怎么运行**：`node --test 'tests/e2e/*.test.cjs'`，从环境变量 `AIDH_SERVICE_WEB_URL` 读首页地址，缺少时直接失败（不跳过）。用镜像中已全局安装的 `playwright`（`NODE_PATH=/usr/lib/node_modules`）与 Chromium（`PLAYWRIGHT_BROWSERS_PATH=/ms-playwright`），不需要 `npm install`，在全新检出、`HOME` 为空目录时也能运行（已在本会话用临时目录实测：空 `HOME` 下 `require('playwright')` 启动 Chromium 通过，约 0.8 秒）。测试文件用 CommonJS（`.cjs` + `require`），因为 `NODE_PATH` 对 ESM `import` 不生效。不读写任何数据，可以重复执行、互相独立。

### 5.1 检查项（`tests/support/home-checks.cjs`，开发者测试与端到端用例共用）

每项在 Chromium 中打开首页地址执行。尺寸用像素比较，容差 ±1px（子像素取整）。

| 编号 | 检查 | 对应 |
|---|---|---|
| C1 | `getByRole('contentinfo')` 恰有 1 个，`textContent.trim()` 严格等于 `"© 2026 功能走查"`（逐字符比较，包括 U+00A9 与两个 U+0020） | AC-001、FR-002、FR-003 |
| C2 | 页面上 `getByRole('link')` 与 `a` 元素个数为 0；footer 计算样式 `cursor` 不是 `pointer`、`text-decoration-line` 为 `none` | AC-001（纯文字，不是链接）、LF-003 |
| C3 | 用 `Accept-Language: en-US` 再打开一次，C1 的文字不变 | FR-004 |
| C4 | 视口 1280×800、375×667 下：footer 盒子下边缘 = `window.innerHeight`；footer 计算样式 `padding-bottom` 与 `padding-top` 都是 `16px`；footer 下方没有其他元素（footer 是 `body` 的最后一个元素子节点）。再把视口改成 1280×500，不刷新页面，同样成立 | AC-002（不满一屏、窗口高度改变）、FR-005、FR-009、LF-002 |
| C5 | 插入 3000px 占位块后：footer 计算样式 `position` 为 `static`；footer 顶边 ≥ 占位块底边（在全部内容之后）；滚动前 footer 顶边 > `innerHeight`（看不到）；滚动到页面末尾后 footer 下边缘 = `innerHeight`，且 footer 相对视口的位置随滚动变化（不固定） | AC-002（超过一屏）、FR-005、LF-005 |
| C6 | 视口 1280×800 与 375×667 下，用 `Range` 取 footer 文字的矩形：左侧到 `documentElement.clientWidth` 左边缘的距离与右侧距离相差 ≤1px；改变窗口宽度后（1280→800）仍成立 | AC-003、FR-006 |
| C7 | `getComputedStyle(body).fontSize === "16px"`，`getComputedStyle(footer).fontSize === "14px"` | AC-004、FR-007、LF-003 |
| C8 | `document.body.innerText.trim()` 严格等于 `"© 2026 功能走查"`；页面中没有 `img`、`svg`、`video`、`canvas`、`iframe`、`button`、`input` 元素 | AC-005、FR-008、LF-001、LF-004 |
| C9 | `document.title === "功能走查"`；body 计算样式 `background-color` 为 `rgb(255, 255, 255)`，body 与 footer 的 `color` 都是 `rgb(51, 51, 51)` | AC-006、FR-010、FR-011 |
| C10 | body 计算样式 `font-family` 以 `system-ui` 开头并包含 `"PingFang SC"`、`"Microsoft YaHei"`；打开首页期间没有 `resourceType() === 'font'` 的请求，除首页文档本身外没有其他发往页面源的子资源请求（`favicon.ico` 由浏览器自行发出，不计入）；`document.fonts.size === 0`（没有 `@font-face`） | AC-006、FR-012 |

只在端到端用例中多做一项：

| 编号 | 检查 | 对应 |
|---|---|---|
| E1 | `GET {AIDH_SERVICE_WEB_URL}/` 返回 200，`content-type` 含 `text/html` 与 `charset=utf-8` | 第 3 节接口契约 |

只在开发者测试中多做一项：

| 编号 | 检查 | 对应 |
|---|---|---|
| U1 | `web/public/` 目录下只有 `index.html` 一个文件（不新增其他页面）；`index.html` 源码中不含 `<a`、`<script`、`<link`、`@font-face`、`@import`、`url(` | AC-005、FR-013、FR-012 |

AC-005 中“不改动其他页面”：仓库此前没有任何页面，U1 保证本次只有一个页面文件；代码评审对照本次提交的文件清单核对。

## 6. 开发者命令（`.ai-delivery/features/001-v1/runtime/deployment.json`）

| 类别 | 命令 | 说明 | 全量一次大致用时 |
|---|---|---|---|
| `staticAnalysis` | `node --check tests/support/static-server.cjs && node --check tests/support/home-checks.cjs && node --check tests/unit/home.test.cjs && node --check tests/e2e/home.e2e.test.cjs` | 测试代码语法检查 | 约 1 秒 |
| `staticAnalysis` | `python3 -m json.tool docs/deployment.json > /dev/null && python3 -m json.tool docs/dependencies.json > /dev/null` | 声明文件是合法 JSON | 约 1 秒 |
| `build` | `test -s web/public/index.html && test -s web/nginx/default.conf && test -s web/Dockerfile` | 静态站没有编译步骤；镜像由平台 ACR Tasks 构建，这里只检查镜像要复制的文件齐全 | 约 1 秒 |
| `developerTests` | `node --test 'tests/unit/*.test.cjs'` | 本地静态服务 + Chromium 跑 C1–C10 与 U1 | 约 5 秒 |
| `functionalTests` | `node --test 'tests/e2e/*.test.cjs'` | 部署后由平台对着测试环境执行，跑 C1–C10 与 E1 | 约 10 秒 |

- `integrationTests`：不设。本次没有外部依赖，也没有服务之间的调用，没有可做的集成测试；nginx 配置是否正确由第 8 步部署后的健康检查与 `functionalTests` 证明（见风险 R2）。
- `developerSetupCommands`：不需要（Playwright 与 Chromium 已在镜像中，不安装 npm 包）。

## 7. 风险与待验证假设

- **R1 基础镜像拉取**（待验证假设）：假设平台的 ACR Tasks 能从 Docker Hub 拉取 `nginxinc/nginx-unprivileged:1.27-alpine`。本会话无法验证（Pod 内没有 Docker，也不执行云命令）。验证在第 8 步镜像构建时进行。失败时的后备：改用镜像仓库可达的其他非 root 静态服务镜像（服务形态、端口 8080、`healthPath` 不变），这会改动 `web/Dockerfile`，按实质变化走 `replan`，不影响产品行为。
- **R2 nginx 配置只能在部署后验证**：Pod 内没有 nginx 与 Docker，`web/nginx/default.conf` 与 `web/Dockerfile` 无法在开发者命令中实际运行；开发者测试用 Node 本地静态服务代替托管层，只证明页面本身。托管层由第 8 步健康检查（`GET /`）与 `functionalTests`（E1 + C1–C10 对着测试环境）证明。配置只有 8 行，写法照 nginx 官方镜像惯例。
- **R3 “贴底”的量法**：规格 AC-002 说“下边缘贴近窗口最底部，其下方只有 16px 留白”。文字本身的字形下沿到窗口底边的距离会因行高（字体的行距）比 16px 略大几像素；本计划按“footer 盒子下边缘 = 窗口底边，footer 下内边距 = 16px”来判定（C4），与原型 `home.html` 的写法（`padding:16px 0`）一致。这是测量口径，不改变产品行为。
- **R4 手机浏览器视口单位**：`100dvh` 在较老的浏览器上不支持时回退到 `100vh`；回退时在 iOS Safari 地址栏展开的状态下 footer 可能位于可见区域下方，需要滚一点才能看到。主流浏览器（Chrome 108+、Safari 15.4+、Firefox 101+）都支持 `dvh`。
- **R5 字体随设备不同**：FR-012 要求使用系统默认中文字体，不同设备上字形与行高略有差异；所有尺寸检查都用计算样式与相对位置，不依赖具体字体度量。
- 规格本身：未发现与意图矛盾、缺少必须的规则或做不到的地方。

## 8. 需求追溯

| 规格条目 | 实现位置 | 证明 |
|---|---|---|
| FR-001 新建首页（根路径 `/`，假设 A-1） | `web/public/index.html`、`web/nginx/default.conf` | E1、C1 |
| FR-002 文字逐字一致、纯文字 | `index.html` 的 `<footer>` | C1、C2 |
| FR-003 年份固定 2026 | 静态文字，无脚本 | C1、U1（无 `<script`） |
| FR-004 不随语言切换 | 只有一份中文页面，nginx 不做语言协商 | C3 |
| FR-005 不满一屏贴底 / 超过一屏随内容滚动 | flex + `min-height:100dvh` + `margin-top:auto` | C4、C5 |
| FR-006 水平居中 | `text-align:center` | C6 |
| FR-007 16px / 14px | body / footer `font-size` | C7 |
| FR-008 无其他内容 | body 只有 footer | C8 |
| FR-009 上下各 16px | footer `padding:16px 0` | C4 |
| FR-010 标题“功能走查” | `<title>` | C9 |
| FR-011 白底、#333 | body `background`/`color`，footer 继承 | C9 |
| FR-012 系统字体、不加载字体 | `font-family` 系统字体栈，无 `@font-face` | C10、U1 |
| FR-013 不改其他页面 | 只新增 `web/public/index.html` 一个页面 | U1、代码评审 |
| LF-001～LF-005 观感检查点 | 同上 | C8、C4、C2/C7、C8、C5；第 9 步核验截图 |

## 9. 拆分建议

不需要拆分：本次只有一个静态页面、一个镜像构建文件与一份 nginx 配置，一次实现即可完成。
