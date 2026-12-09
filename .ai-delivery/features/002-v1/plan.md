# 核验编号走查：首页加一行欢迎语 编码计划

依据：已确认意图（版本 2）、规格 `spec.md`（FR-001～FR-013、AC1～AC11、LF-001～LF-004）、已批准原型 `prototype/home.html`（提交 28f6198）。项目还没有 `.ai-delivery/system-current.md`，仓库现状只有 `README.md` 与交付平台文件，因此没有可沿用的约定，本计划中的约定都是新建的。

## 1. 总体做法与理由

- **一个对外服务 `web`**：Node.js（只用标准库 `node:http`、`node:fs`，没有任何 npm 运行时依赖），启动时把 `public/index.html` 读入内存，对 `GET`/`HEAD /` 返回该页面。理由：规格只要一页固定文字（FR-001～FR-011），平台要求以容器部署、有端口与健康检查；Agent Pod 与镜像构建都现成有 Node，这是满足需求的最简单可部署形态（宪章“优先选择最简单架构”）。不引入前端框架、模板引擎或构建工具，因为没有任何需求要它们。
- **页面内容按已批准原型 `home.html` 原样落地**：正文 `<main>`、欢迎语与版权说明在 `<footer>`；样式全部内联在页面 `<style>` 中，不请求任何外部资源（字体、脚本、图片都没有），保证 AC1“只有三项内容”。
- **只有首页一个页面**（FR-012、AC7）：除 `/` 以外的路径一律返回 `404`、正文为纯文本 `Not Found`（不是页面，不带任何 HTML，不含欢迎语）。
- **没有外部依赖**：不读写数据、不调用外部服务（规格“依赖：无外部依赖”），`docs/dependencies.json` 声明空的依赖列表。

## 2. 改哪些文件与顺序

全部为新建文件；`README.md`、`.github/**` 与其他平台文件不改。按下列顺序实现（遵循 tdd 技能：每一步先写会失败的测试再实现）：

| 顺序 | 文件 | 内容 | 指回 |
|---|---|---|---|
| 1 | `.gitignore` | 忽略 `node_modules/`、`test-results/`、`*.log` | 仓库卫生 |
| 2 | `package.json` | `name: portal-handson-home`、`private: true`、`engines.node: ">=22"`、无 `dependencies`/`devDependencies`；只有 `scripts`（见 §6） | 开发者命令 |
| 3 | `tests/unit/server.test.js` | 单元测试（见 §5.1），先写，先失败 | AC1～AC3、AC7、FR-001 |
| 4 | `src/server.js` | 导出 `loadPage()`、`createServer(page)`；`require.main === module` 时监听 `PORT`（缺省 8080）；日志写法见 §4.3 | FR-001、FR-012 |
| 5 | `public/index.html` | 首页，内容与结构见 §3.1 | FR-002～FR-011 |
| 6 | `tests/e2e/home.e2e.test.js`、`scripts/run-browser-tests.sh` | 浏览器用例（见 §5.2）与其运行脚本（见 §6），用例先写，先失败 | AC1～AC11、LF-001～LF-004 |
| 7 | `Dockerfile`、`.dockerignore` | 镜像（见 §4.1） | 部署 |
| 8 | `docs/deployment.json`、`docs/dependencies.json`、`.ai-delivery/features/002-v1/runtime/deployment.json` | 本计划已写出，实现中不改（改动属于实质变化，需回到编码计划） | 部署与依赖声明 |
| 9 | `.ai-delivery/features/002-v1/reports/implementation.md` | 实现报告（进度、实现中自定的事项、冒烟用例更新：本次无老功能改动，写“无”） | 平台要求 |

建议的本地提交按验收标准拆分：①服务骨架 + `/` 与 404（FR-001、AC7）；②首页三项内容与文字（AC1～AC3、AC8）；③布局与样式（AC4～AC6、AC9～AC11、LF-001～LF-004）；④镜像与部署文件。

## 3. 接口契约与数据模型

### 3.1 对外 HTTP 契约（服务 `web`，端口 8080）

| 方法与路径 | 响应 | 说明 |
|---|---|---|
| `GET /`（允许任意查询串） | `200`，`Content-Type: text/html; charset=utf-8`，正文为 `public/index.html` 全文 | 首页（FR-001）；同时作为健康检查路径 |
| `HEAD /` | `200`，同上头部，无正文 | |
| 其他任何路径或方法 | `404`，`Content-Type: text/plain; charset=utf-8`，正文 `Not Found` | 不存在第二个页面（FR-012、AC7） |

没有 JSON 接口、没有错误码体系、没有服务之间的调用。

首页结构（页面即对外契约，端到端用例与独立核验按此定位）：

```html
<html lang="zh-CN">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>核验编号走查</title><style>…与原型 home.html 相同…</style></head>
<body>
  <main><p class="body-line">这是核验编号走查项目的首页。</p></main>
  <footer>
    <p class="welcome">欢迎体验功能走查</p>
    <p class="copyright">© 2026 核验编号走查</p>
  </footer>
</body></html>
```

样式取值（来自原型，均为规格已批准的规则）：`body` 字号 16px、行高 1.6、颜色 `#1f2329`、`display:flex; flex-direction:column; min-height:100%`（`html, body { height:100% }`）；`main { flex:1 }`；`.body-line`、`.welcome` `text-align:center`；`.welcome` 字号 16px、颜色与字重继承正文（FR-009、LF-003）；`.copyright` 13px、`#8f959e`、居中（FR-013、规格假设 A-2）。不设置 `white-space: nowrap`，窄屏自动换行（LF-004）。

### 3.2 数据模型

无。首页不读取、不保存任何数据（规格“业务状态、业务数据规则与不变量”）。

## 4. 依赖与部署声明

### 4.1 镜像

`Dockerfile`（构建上下文为仓库根目录）：

```dockerfile
FROM node:22-alpine
WORKDIR /app
COPY src ./src
COPY public ./public
ENV NODE_ENV=production PORT=8080
USER 10001
EXPOSE 8080
CMD ["node", "src/server.js"]
```

`.dockerignore` 排除 `.git`、`.ai-delivery`、`tests`、`docs`、`node_modules`。镜像以数值 UID 10001 运行（非 root），没有 `npm install` 步骤（无运行时依赖）。

### 4.2 已写出的声明文件

- `docs/deployment.json`：`schemaVersion: 2`；服务 `web`（`build.context: "."`、`build.file: "Dockerfile"`、`port: 8080`、`healthPath: "/"`、`exposed: true`）；`fullEndToEndCommands: ["npm run test:e2e"]`（项目全量端到端用例，目前即本次的首页用例）；`testIdentities: []`（首页无需登录、无造数，不需要测试身份）；`operations.errorLogRules` 见 §4.3。
  - 健康检查直接用 `/`，不另加健康端点（不为测试或运维另加专用端点）。
- `docs/dependencies.json`：`schemaVersion: 3`，`dependencies: []`，`secrets: []`。没有依赖，所以没有探测脚本。
- `.ai-delivery/features/002-v1/runtime/deployment.json`：开发者命令（见 §6）。

### 4.3 日志与错误日志识别规则

`src/server.js` 只写 JSON 行日志到标准输出/标准错误，字段固定为 `level`、`msg`（可选 `port`）：

- 启动成功：`{"level":"info","msg":"listening","port":8080}`。
- 监听失败（例如端口被占用）或未捕获异常：`{"level":"error","msg":"<错误名与简短说明>"}`，随后以非零码退出。
- 不记录请求日志（没有需求；也避免记录客户内容，宪章“安全与隐私”）。日志中不出现任何凭据（本服务也没有凭据）。

对应 `operations.errorLogRules`：一条 `structured` 规则 `server-error`，`field: "level"`、`values: ["error"]`、`messageField: "msg"`、`severity: "high"`。

## 5. 怎么证明做对（可测性约定）

- **接口契约的位置**：本计划 §3.1（项目尚无系统现状；第 12 步由平台把它沉淀进 `.ai-delivery/system-current.md`）。
- **关键元素的无障碍角色与可见名称**（用例与核验按此定位，不用 CSS 类名做断言依据）：
  - 正文区：角色 `main`（`<main>` 地标），内含文字“这是核验编号走查项目的首页。”
  - 页脚：角色 `contentinfo`（`<footer>` 作为 `body` 直接子元素），内含两行段落：“欢迎体验功能走查”、“© 2026 核验编号走查”。
  - 文档标题：“核验编号走查”。
  - 页面上没有 `link`、`img`、`navigation`、`button` 角色的元素（AC1）。
- **造数与清理**：无。首页只显示固定文字，没有数据、没有随机或罕见状态，不需要造数入口。
- **测试身份**：无（`testIdentities: []`）。
- **公开观察点**：本次没有产品有意改变行为的状态；首页本身就是唯一观察点。
- **访问地址**：端到端用例从 `AIDH_SERVICE_WEB_URL` 读取测试环境地址；不设置该变量时（`integrationTests`），用例在进程内以 `createServer` 起一个本地服务（随机端口）再测。

### 5.1 单元测试 `tests/unit/server.test.js`（`node --test`，不需浏览器）

| 用例 | 断言 | 指回 |
|---|---|---|
| `GET /` | 200、`text/html; charset=utf-8`、正文含三段文字且各恰好出现一次 | FR-001、AC2、AC3 |
| `GET /?a=1`、`HEAD /` | 200；`HEAD` 无正文 | FR-001 |
| `GET /other`、`GET /index.html`、`POST /` | 404、`text/plain`、正文 `Not Found`，不含“欢迎体验功能走查” | FR-012、AC7 |
| 页面文件 | `public/` 目录只有 `index.html` 一个文件；不含 `<a`、`<img`、`<nav`、`<script`、`<link`、`<iframe` | AC1、AC7 |
| 欢迎语只在首页 | 扫描 `src/`、`public/` 下的文件，“欢迎体验功能走查”只出现在 `public/index.html` | AC7 |

### 5.2 浏览器用例 `tests/e2e/home.e2e.test.js`（`node --test` + 镜像预装的 `playwright` 库驱动 Chromium）

在三种视口下各跑一遍：桌面 1280×800、手机 375×667、窄屏 320×568。

| 用例 | 断言方法 | 指回 |
|---|---|---|
| 只有三项内容 | `document.body.innerText` 按行拆分去空行后恰为 [正文, 欢迎语, 版权说明]（顺序也核对）；`a, img, nav, button, svg, video, iframe` 计数为 0 | AC1、FR-002、LF-001 |
| 版权说明逐字一致 | `contentinfo` 中第 2 段文本 === “© 2026 核验编号走查” | AC2、FR-004 |
| 欢迎语逐字一致 | `contentinfo` 中第 1 段文本 === “欢迎体验功能走查” | AC3、FR-005 |
| 紧挨在版权说明正上方 | 欢迎语段落的 `nextElementSibling` 就是版权说明段落；欢迎语 `bottom` ≤ 版权说明 `top`，二者间距 ≤ 8px；欢迎语是块级、独占一行（宽度等于页脚内容宽度） | AC4、FR-006、LF-002 |
| 欢迎语水平居中 | 用 `Range` 取文字本身的包围盒，左右留白差 ≤ 1px（相对视口）；计算样式 `text-align` 为 `center` | AC5、FR-007 |
| 字号与样式一致 | 欢迎语与正文的计算样式 `font-size` 都为 `16px`，`color`、`font-weight`、`font-family` 相同 | AC6、AC11、FR-009、LF-003 |
| 标签页标题 | `page.title()` === “核验编号走查” | AC8、FR-011 |
| 正文居中 | 同欢迎语的 `Range` 居中断言 | AC9、FR-008 |
| 页脚贴底 | 版权说明所在页脚的 `bottom` 与视口高度差 ≤ 1px（内容不足一屏）；正文 `bottom` < 欢迎语 `top` | AC10、FR-010、LF-002 |
| 窄屏不截断 | `document.documentElement.scrollWidth` ≤ `clientWidth`（无横向滚动）；三段文字的包围盒都在视口内 | LF-004 |
| 无其他页面 | 请求 `<地址>/other` 得 404 | AC7 |

每个视口截一张全页图写到 `TMPDIR`（不进仓库），供编码会话的视觉循环查看。AC7 的“本次改动只涉及首页”另由实现报告列出 `git diff --stat` 证明（规格已注明需要读代码证明）。

## 6. 开发者命令

`package.json` 中的脚本（全部只用 Node 标准库与镜像预装工具，不访问 npm 仓库，因此不需要 `developerSetupCommands`）：

| 脚本 | 命令 |
|---|---|
| `lint` | `node --check src/server.js && node --check tests/unit/server.test.js && node --check tests/e2e/home.e2e.test.js` |
| `build` | `node -e "require('./src/server.js').loadPage()"`（加载服务模块并读取页面，镜像要复制的运行产物缺失或无法加载即失败；本项目没有编译步骤，真正的镜像构建由平台的 ACR Tasks 完成） |
| `test:unit` | `node --test tests/unit/` |
| `test:integration` | `env -u AIDH_SERVICE_WEB_URL bash scripts/run-browser-tests.sh` |
| `test:e2e` | `bash scripts/run-browser-tests.sh --require-url` |

`scripts/run-browser-tests.sh`（§2 顺序 6 新建）：设置 `NODE_PATH="$(npm root -g)"` 以使用镜像预装的 `playwright` 库，设置 `PLAYWRIGHT_BROWSERS_PATH="${PLAYWRIGHT_BROWSERS_PATH:-/ms-playwright}"`（测试环境执行时 `HOME` 为空目录，不能依赖缺省的浏览器缓存位置）；带 `--require-url` 时若 `AIDH_SERVICE_WEB_URL` 为空立即失败，防止误测本地；最后执行 `node --test tests/e2e/`。

`.ai-delivery/features/002-v1/runtime/deployment.json` 中的类别与大致用时（全量运行一次）：

| 类别 | 命令 | 大致用时 |
|---|---|---|
| `staticAnalysis` | `npm run lint` | < 2 秒 |
| `build` | `npm run build` | < 2 秒 |
| `developerTests`（单元） | `npm run test:unit` | 约 2 秒 |
| `integrationTests`（本地起服务 + Chromium） | `npm run test:integration` | 约 15 秒 |
| `functionalTests`（端到端，对着测试环境） | `npm run test:e2e` | 约 20 秒 |

端到端用例的运行方式：平台在测试环境部署健康后，于全新检出中执行 `npm run test:e2e`（同一命令也作为 `fullEndToEndCommands`），从 `AIDH_SERVICE_WEB_URL` 取 HTTPS 地址；用例只读页面，不造数也无需清理，可重复、互不依赖。本地手动运行：`npm run test:integration`；对任意已部署地址：`AIDH_SERVICE_WEB_URL=<地址> npm run test:e2e`。

## 7. 风险与待验证假设

| 编号 | 风险或假设 | 影响 | 处理 / 后备做法 |
|---|---|---|---|
| R-1 | 待验证假设：测试环境的端到端执行环境与 Agent Pod 同一镜像，预装 `playwright` 1.65.1 全局包（`npm root -g` 下）与 `/ms-playwright` 浏览器（本会话已在 Pod 中确认二者存在；平台文档写明“与 Agent Pod 相同的镜像”）。 | 若不成立，`functionalTests` 找不到 `playwright` | 后备：在 `package.json` 加 `devDependencies: {"playwright": "1.65.1"}` 与锁文件，命令改为 `npm ci && …`（本会话确认 Pod 可访问 npm 仓库）。这只改命令与包清单，不改产品行为。选择不先这么做，是为了不让测试依赖测试环境到 npm 仓库的出站网络（该网络是否放行未知）。 |
| R-2 | 镜像基础 `node:22-alpine` 由 ACR Tasks 从公共仓库拉取，可能受拉取频率限制或网络策略影响。 | 镜像构建失败 | 后备：换用同版本的其他公共镜像源（只改 `Dockerfile` 的 `FROM`，不改部署声明）。若平台全面不可拉取公共镜像，属于平台问题，交技术负责人。 |
| R-3 | 页面不指定网页字体，各访客按系统中文字体显示；不同字体下文字宽度不同。 | 无产品影响：居中、字号、顺序、贴底的断言都与字体无关 | 无需处理。 |
| R-4 | 规格本身：未发现与意图矛盾或做不到的地方。 | — | — |

## 8. 不在本次范围

- 不改 `README.md`、不加持续集成或其他基础设施定义（需求没有要求）。
- 不加安全响应头、缓存策略、访问日志、国际化、深色模式等没有需求出处的能力。
- 原型的 `home-stacked.html`、`index.html` 不部署。

## 9. 拆分建议

不需要拆分：改动为约 10 个小文件，一次实现可完成。

## 10. 需要决定的事项

无。所有技术取舍不改变已确认的产品行为，理由见 §1、§6、§7。
