# 核验编号走查：首页加一行欢迎语 独立测试报告（第 9 步，第 1 轮）

- 测试环境：`AIDH_SERVICE_WEB_URL` = https://cand-b60da69bd221.eastus2.cloudapp.azure.com（服务 `web`，健康；候选提交 3b304e66c22d）
- 时间：2026-12-09
- 依据：意图（版本 2，已确认）AC1～AC7；规格 `spec.md` 补充的 AC8～AC11 与观感检查点 LF-001～LF-004；已批准原型 `prototype/home.html`（提交 28f6198）。
- 范围：`recheck` 第 1 轮，`items`、`basis` 都为空，所以验全部条目。
- 方法：用仓库外的临时 Playwright 脚本驱动 Chromium，亲手打开测试环境首页（未关闭 TLS 校验），截图后逐张打开查看；另用 curl 取原始响应。复现步骤见 `evidence/steps.md`。首页无需登录，`testIdentities` 为空，不需要机密，也不需要造数。
- 风险分级：页面只显示固定文字，不涉及金额、数据或权限，主体按中风险验证（正常路径 + 窄屏边界）。“不该出现的信息”和“只有首页”两项另外做了路径探测与原始响应检查。

## 要判定的条目与预期

| 编号 | 考什么 | 预期结果（出处） |
|---|---|---|
| AC1 | 首页可见内容只有三项 | 可见文字只有“这是核验编号走查项目的首页。”、“欢迎体验功能走查”、“© 2026 核验编号走查”；链接、图片、导航、按钮的数量为 0（意图 AC1；FR-002、FR-003） |
| AC2 | 版权说明逐字一致 | 文字为“© 2026 核验编号走查”（AC2、FR-004） |
| AC3 | 欢迎语逐字一致 | 版权说明上方一行为“欢迎体验功能走查”（AC3、FR-005） |
| AC4 | 欢迎语在版权说明正上方 | 欢迎语单独占一行，下一个可见元素就是版权说明，中间没有其他内容（AC4、FR-006） |
| AC5 | 欢迎语水平居中 | 文字左右留白相等，误差 ≤ 1px（AC5、FR-007） |
| AC6 | 欢迎语字号与正文相同 | 两者计算字号相等（AC6、FR-009） |
| AC7 | 只有首页 | 除 `/` 外，其他路径都没有页面；欢迎语只出现在首页（AC7、FR-012） |
| AC8 | 标签页标题 | `document.title` 为“核验编号走查”（FR-011） |
| AC9 | 正文居中 | 正文一行左右留白相等，误差 ≤ 1px（FR-008） |
| AC10 | 页脚在底部 | 正文在上方主体区；欢迎语和版权说明在可视区域底部；页面没有纵向滚动（FR-010） |
| AC11 | 字号 16px | 正文和欢迎语的计算字号都是 16px（FR-009） |
| LF-001 | 画面上只有三项 | 同 AC1，以截图为准（原型 `home.html`） |
| LF-002 | 正文在上居中；底部两行紧挨、居中 | 与原型 `home.html` 一致 |
| LF-003 | 欢迎语与正文样式相同 | 字号、颜色、字重相同 |
| LF-004 | 手机宽度下顺序和居中不变，换行时不截断 | 390 与 320 宽度下顺序、居中不变；没有横向滚动；需要换行时换行后仍居中 |

数值预推：1440 宽、16px 的中文字约 16px 一个字。欢迎语 8 个字，宽约 128px，居中时左边距 ≈ (1440−128)/2 = 656。正文 14 个字，宽约 224px，左边距 ≈ 608。390 宽时，欢迎语左边距 ≈ 131，正文左边距 ≈ 83。

## 逐条结论

证据路径都相对于 `.ai-delivery/features/002-v1/`。`measurements.json` 中，`desktop-1440`、`mobile-390`、`mobile-320` 是测试环境上的实测值，`proto-*` 是原型实测值，`paths` 是路径探测结果。

### AC1 首页可见内容只有三项：达标
- 实测：三种视口下，`body.innerText` 都是“这是核验编号走查项目的首页。\n\n欢迎体验功能走查\n\n© 2026 核验编号走查”。可见文本节点只有这 3 个。`a/img/nav/button/svg/video/iframe/input/picture/canvas` 与 `[role=navigation|link|img|button]` 的数量都是 0；没有背景图，也没有伪元素文字。原始响应 `<body>` 中只有这三个 `<p>`。截图中也只看到这三行。
- 证据：`evidence/home-desktop-1440.png`、`evidence/home-mobile-390.png`、`evidence/measurements.json`、`evidence/home-response-body.html`、`evidence/steps.md`

### AC2 版权说明逐字一致：达标
- 实测：第 3 个可见文本是“© 2026 核验编号走查”，与要求逐字一致；原始 HTML 中的这一行也相同。
- 证据：`evidence/measurements.json`、`evidence/home-response-body.html`、`evidence/home-desktop-1440.png`

### AC3 欢迎语逐字一致：达标
- 实测：版权说明上方一行是“欢迎体验功能走查”，逐字一致。
- 证据：`evidence/measurements.json`、`evidence/home-response-body.html`、`evidence/home-desktop-1440.png`

### AC4 欢迎语紧挨在版权说明正上方，单独占一行：达标
- 实测：在 1440 宽度下，欢迎语只占一行（行框 y 829.6～846.6），版权说明从 y 857.2 开始；两者之间没有其他可见元素，DOM 中两个 `<p>` 也相邻。390 和 320 宽度下同样如此。
- 证据：`evidence/measurements.json`、`evidence/home-desktop-1440.png`、`evidence/home-mobile-390.png`

### AC5 欢迎语水平居中：达标
- 实测：1440 宽度下，文字 x 范围为 656～784，左右留白都是 656；390 宽度下为 131～259，左右都是 131；320 宽度下为 96～224，左右都是 96。实测值与预推一致，误差为 0。
- 证据：`evidence/measurements.json`、`evidence/home-desktop-1440.png`、`evidence/home-mobile-390.png`

### AC6 欢迎语字号与正文相同：达标
- 实测：三种视口下，欢迎语和正文的计算字号都是 16px，行高也相同（17px 的字形框）。
- 证据：`evidence/measurements.json`、`evidence/home-desktop-1440.png`

### AC7 只新建首页，欢迎语只出现在首页：达标
- 实测：`/` 和 `/?from=test` 返回 200 首页。其他 13 个路径都返回 404 纯文本“Not Found”，正文中都不含欢迎语，包括 `/index.html`、`/about`、`/home`、`/welcome`、`/admin`、`/login`、`/public/index.html`、`/robots.txt`、`/favicon.ico`、`/.env`、`/package.json`、`/src/server.js` 和路径穿越 `/%2e%2e/package.json`。首页加载时只发起了 `GET /` 一个请求。
- 说明：意图写明本仓库原来没有任何页面，所以从公开入口看，“不改动其他页面”就等于“除首页外没有其他页面”。规格中提到的“核对本次改动清单”需要读代码，按规则不在本步做；本条结论只依据公开入口上能观察到的行为。
- 证据：`evidence/measurements.json`（`paths`）、`evidence/path-about-1440.png`、`evidence/steps.md`

### AC8 标签页标题为“核验编号走查”：达标
- 实测：三种视口下，`document.title` 都是“核验编号走查”；原始 HTML 中是 `<title>核验编号走查</title>`。
- 证据：`evidence/measurements.json`、`evidence/home-response-body.html`

### AC9 正文这一行水平居中：达标
- 实测：1440 宽度下 x 范围为 608～832（左右各 608）；390 宽度下为 83～307（左右各 83）；320 宽度下为 48～272（左右各 48）。180 宽度下正文换成两行，第 1 行左右各留白 18，第 2 行为 50～130（左右各 50）。
- 证据：`evidence/measurements.json`、`evidence/home-wrap-180.json`、`evidence/home-desktop-1440.png`

### AC10 欢迎语和版权说明作为页脚贴在页面底部：达标
- 实测：正文在 y=52 处。1440×900 时，版权说明底边在 y=872.2，下方还有 24px 页脚内边距，紧贴可视区域底部；`scrollHeight` = 900，等于视口高度，没有滚动。390×844 时，版权说明底边在 816.2；320×568 时在 540.2，也都贴着底部、没有滚动。截图中可以看到页脚位于底部。
- 证据：`evidence/home-desktop-1440.png`、`evidence/home-mobile-390.png`、`evidence/home-mobile-320.png`、`evidence/measurements.json`

### AC11 正文和欢迎语字号都是 16px：达标
- 实测：正文和欢迎语的计算 `font-size` 都是 16px，三种视口下相同。
- 证据：`evidence/measurements.json`

### LF-001 画面上只有三项内容：达标
- 截图中，桌面和手机宽度下都只有正文、欢迎语、版权说明三行文字，没有导航、图片或链接。与原型 `home.html` 在同一视口下的截图逐字节相同，sha256 一致。
- 证据：`evidence/home-desktop-1440.png`、`evidence/prototype-desktop-1440.png`、`evidence/home-mobile-390.png`、`evidence/prototype-mobile-390.png`、`evidence/prototype-compare.txt`

### LF-002 正文在上居中；页面底部依次为欢迎语、版权说明，两行紧挨、都居中：达标
- 截图中，正文在页面上方居中，底部依次是欢迎语和版权说明，两行紧挨且都居中。在 1440、390、320 三种宽度下，实现与原型的截图都逐字节相同。
- 证据：`evidence/home-desktop-1440.png`、`evidence/home-mobile-390.png`、`evidence/prototype-compare.txt`、`evidence/measurements.json`

### LF-003 欢迎语与正文样式相同：达标
- 实测：两者都是 16px、颜色 rgb(31,35,41)、字重 400、字体栈相同；截图中看起来也是同一种文字样式。版权说明是 13px 灰色，这是规格 A-2 允许的通行做法，与原型一致。
- 证据：`evidence/measurements.json`、`evidence/home-desktop-1440.png`

### LF-004 手机宽度下顺序和居中都不变，换行时不截断：达标
- 实测：390×844 和 320×568 下，三项内容的顺序和居中都不变；`scrollWidth` 等于视口宽度，没有横向滚动，也没有内容被截掉。这两个宽度下文字都放得进一行。为了看到换行时的表现，另外把宽度缩到 180：正文换成两行，两行都居中、内容完整，仍然没有横向滚动。
- 证据：`evidence/home-mobile-390.png`、`evidence/home-mobile-320.png`、`evidence/home-wrap-180.png`、`evidence/home-wrap-180.json`、`evidence/prototype-compare.txt`

## 不该出现的信息

首页的原始响应头只有 `content-type`、`content-length` 和 `date`，没有暴露服务端版本。正文只有静态的 HTML 和 CSS，没有脚本、注释中的调试信息或凭据。控制台没有消息，也没有报错。404 响应只返回“Not Found”，探测 `/.env`、`/package.json`、`/src/server.js` 和路径穿越都没有泄露内容。证据：`evidence/home-response-headers.txt`、`evidence/home-response-body.html`、`evidence/measurements.json`。

## 未申报的自定事项

无。实测到的行为都在意图或规格中，或者已经列在实现报告的“实现中自定的事项”里。其他路径返回 404 已写在编码计划和实现报告中。

## 观察

- 无影响使用的问题。1440 和 390 宽度下都没有横向滚动、截断、报错或调试信息。

## 冒烟的挑选与确认

- 候选：本次的端到端用例只有 `npm run test:e2e`（覆盖首页主路径，计划估计约 20 秒），挑它作为冒烟候选。
- 冒烟用例更新：实现报告写“无”，项目还没有冒烟集（`.ai-delivery/smoke/` 不存在）。没有需要确认的更新，也没有要去掉的用例。

## 汇总

| 编号 | 结论 |
|---|---|
| AC1～AC11 | 全部达标 |
| LF-001～LF-004 | 全部达标 |

共 15 条：达标 15 条，不达标 0 条，无法验证 0 条。

## 进度

- 已验：AC1～AC11、LF-001～LF-004，全部 15 条。
- 剩余：无。
- 下一步：无，已提交结果信封。
