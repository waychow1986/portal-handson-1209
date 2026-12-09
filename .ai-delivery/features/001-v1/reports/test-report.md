# 测试报告：首页底部版权说明（第 9 步独立核验，第 1 轮）

- 测试环境：https://cand-7644f857a7f8.eastus2.cloudapp.azure.com（服务 `web`，候选 e13691dde25f，health = healthy）
- 范围：`recheck.round = 1`，无 `items`/`basis`，全量核验规格 AC-001～AC-006（覆盖意图 AC1–AC5）与观感检查点 LF-001～LF-005。
- 方法：Pod 内 Playwright + Chromium 亲手操作，不读应用源代码；复现步骤见 `evidence/steps.md`，测量数据见 `evidence/measurements.json`、`evidence/prototype-compare.json`。
- 风险分级：全部为中风险（界面展示，无金额、无数据、无权限）；AC-001 逐字一致属核心要求，按高风险覆盖（码点逐个核对、换语言、改时钟）。
- 原型：已批准原型第 2 轮 `prototype/home.html`（首页）、`long.html`（超过一屏示意）。

## 进度

- 已验：AC-001、AC-002、AC-003、AC-004、AC-005、AC-006、LF-001、LF-002、LF-003、LF-004、LF-005（全部）
- 剩余：无
- 下一步：无，提交结果信封。

## 待判定条目与预期

| 编号 | 考什么 | 预期结果 |
|---|---|---|
| AC-001 | 文字逐字一致、纯文字 | 版权说明码点依次为 U+00A9 U+0020 “2026” U+0020 “功能走查”，共 11 个字符；无 `a` 元素、无 link 角色，点击不跳转；换 en-US 语言、时钟到 2031 年文字不变 |
| AC-002 | 不满一屏贴底 / 超过一屏随内容滚动 | 不满一屏：版权说明盒子下边缘 = 窗口高度，下留白 16px，其后无元素；改窗口高度后仍如此。超过一屏：position 为 static，位于全部内容之后，未滚动时在视口外，滚到末尾才出现，滚动时相对视口位置变化 |
| AC-003 | 水平居中 | 文字左间距 = 右间距（±1px），各宽度下都成立；无横向滚动 |
| AC-004 | 字号 | body 16px，版权说明 14px |
| AC-005 | 无其他内容、不改其他页面 | body 内只有一个元素且 innerText 仅为该行；除首页外其他路径都不返回新页面 |
| AC-006 | 标题、颜色、字体 | title = “功能走查”；背景 rgb(255,255,255)；body 与版权说明颜色 rgb(51,51,51)；font-family 为系统字体栈；无字体请求、无 @font-face |
| LF-001～LF-005 | 见规格“观感检查点” | 与原型 `home.html`（去掉标注层）、`long.html` 画面一致 |

## 逐条结论

### AC-001 文字逐字一致，纯文字 — 达标（met）

- 看到：1440 与 390 下 `footer` 恰 1 个、`contentinfo` 角色 1 个；文字码点 `U+00A9 U+0020 U+0032 U+0030 U+0032 U+0036 U+0020 U+529F U+80FD U+8D70 U+67E5`，即“© 2026 功能走查”，与预期逐字一致。`a` 元素 0、link 角色 0、button 角色 0；点击版权说明后地址不变；`cursor: auto`、无下划线。
- en-US 语言下文字仍为“© 2026 功能走查”（FR-004）；浏览器时钟设为 2031-06-01 时仍显示“2026”（FR-003）。
- 证据：`evidence/desktop-1440-home.png`、`evidence/mobile-390-home.png`、`evidence/en-US-home.png`、`evidence/clock-2031-home.png`、`evidence/measurements.json`（`desktop-1440.footerCodepoints`、`enUS`、`clock2031`）、`evidence/response-root.html`

### AC-002 位置：不满一屏贴底，超过一屏随内容滚动 — 达标（met）

- 不满一屏：1440×900 下盒子 850→900，390×844 下 794→844，下边缘 = 窗口高度；上下 padding 16px/16px，盒子高 50px（文字 17px 行盒在 866–883，文字下方到窗口底边约 17px，即 16px 留白）；body 内只有这一个元素。不刷新改窗口为 1440×500、1440×1300、800×900、390×844、1920×1080，下边缘始终等于窗口高度，`scrollHeight` 等于窗口高度（不产生滚动）。
- 超过一屏（插入 3000px 占位块，按编码计划第 5 节可测性约定）：position `static`；1440 下未滚动时版权说明顶边 3032 > 窗口高 900（看不到），占位块底边 3016 < 3032（在全部内容之后）；滚到 1500 时顶边 1532（随页面移动）；滚到末尾时顶边 850、下边缘 900 = 窗口高度。390 下同样（3032 → 1532 → 794/844）。窗口压到 390×40（小于这一行的 50px）时页面可滚动 10px，滚到末尾才完整看到，position 仍为 static。
- 证据：`evidence/desktop-1440-footer-closeup.png`、`evidence/mobile-390-footer-closeup.png`、`evidence/resize-1440x500.png`、`evidence/resize-1440x1300.png`、`evidence/resize-1920x1080.png`、`evidence/long-desktop-1440-top.png`、`evidence/long-desktop-1440-middle.png`、`evidence/long-desktop-1440-end.png`、`evidence/long-mobile-390-top.png`、`evidence/long-mobile-390-end.png`、`evidence/measurements.json`（`resize`、`tinyHeight`、`long-*`）

### AC-003 水平居中 — 达标（met）

- 文字左/右间距：1440 → 665.69/665.70；800 → 345.69/345.70；390 → 140.69/140.70；1920 → 905.69/905.70，差值均 < 0.02px。超过一屏滚到末尾时同样居中。各宽度 `scrollWidth = clientWidth`，无横向滚动。
- 证据：`evidence/desktop-1440-home.png`、`evidence/mobile-390-home.png`、`evidence/resize-800x900.png`、`evidence/resize-1920x1080.png`、`evidence/measurements.json`（`resize`）

### AC-004 字号 16px / 14px — 达标（met）

- body 计算字号 `16px`，版权说明 `14px`（1440 与 390 都一样）。
- 证据：`evidence/measurements.json`（`desktop-1440.bodyStyle`、`footerStyle`）、`evidence/lf003-16px-sample-vs-footer.png`

### AC-005 无其他内容、不新增/改动其他页面 — 达标（met）

- body 内全部元素只有 `FOOTER`，`body.innerText` = “© 2026 功能走查”；无图片、按钮、输入框、iframe。
- `/index.html` 返回同一首页；`/about`、`/about.html`、`/home.html`、`/long.html`、`/proto.css`、`/login`、`/admin`、`/page2.html`、`/footer.html`、`/404.html`、`/favicon.ico`、`/robots.txt`、`/sitemap.xml`、`/README.md`、`/.git/HEAD`、`/prototype/home.html`、`/nonexistent-xyz` 均为 nginx 默认 404（规格“错误路径”：沿用托管默认行为）。
- 证据：`evidence/desktop-1440-home.png`、`evidence/measurements.json`（`allElementsInBody`、`paths`）、`evidence/path-about-404.png`
- 依赖假设：从公开入口无法枚举站点上的所有文件，以“首页之外的常见路径与原型文件名都不返回页面”作为“没有新增其他页面”的判据；仓库此前没有其他页面（规格“受影响的已有功能：无”），因此不存在“改动其他页面”的对象。

### AC-006 标题、白底、#333、系统字体 — 达标（met）

- `document.title` = “功能走查”；body 背景 `rgb(255, 255, 255)`；body 与版权说明颜色均 `rgb(51, 51, 51)`（#333）；font-family `system-ui, -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif`；`document.fonts.size = 0`，无外部样式表；打开首页期间只有首页文档 1 个请求，没有字体请求。
- 证据：`evidence/measurements.json`（`title`、`bodyStyle`、`footerStyle`、`fontFaces`、`requests`）、`evidence/headers-root.txt`、`evidence/desktop-1440-home.png`

### LF-001 整屏白底，只有底部一行 — 达标（met）

- 1440 与 390 截图：整屏白色，只在底部有一行“© 2026 功能走查”，无导航、标题、图片或其他文字。与原型 `home.html`（去掉原型标注层）截图逐像素一致（md5 相同）。
- 证据：`evidence/desktop-1440-home.png`、`evidence/mobile-390-home.png`、`evidence/prototype-home-1440-annotation-removed.png`、`evidence/prototype-home-390-annotation-removed.png`、`evidence/steps.md`（S10）

### LF-002 一行、窗口最底部居中、与底边有小段留白 — 达标（met）

- 截图上文字为单行，水平居中，在窗口底部，与底边之间有一小段留白（16px），不贴死底边；与原型盒子位置相同（1440：850–900；390：794–844）。
- 证据：`evidence/desktop-1440-footer-closeup.png`、`evidence/mobile-390-footer-closeup.png`、`evidence/prototype-compare.json`

### LF-003 字比正文基准小一号、同色深灰、非链接样式 — 达标（met）

- 首页本身没有正文段落，因此在测试浏览器里临时插入一行继承 body 的样例并排对比：样例 16px（行高 20px）、版权说明 14px（行高 17px），截图上版权说明明显小一号；两者颜色同为 rgb(51,51,51)；版权说明无下划线、不是链接色。
- 证据：`evidence/lf003-16px-sample-vs-footer.png`、`evidence/prototype-compare.json`（`lf003`）、`evidence/desktop-1440-footer-closeup.png`

### LF-004 不出现原型标注框、收起/展开按钮、原型链接 — 达标（met）

- 1440 与 390 截图上没有黄色标注框；button 角色 0、`a` 元素 0；首页原始响应里没有 `proto-note`、没有 `proto.css` 引用；`/proto.css`、`/index.html` 之外的原型文件名都是 404。
- 证据：`evidence/desktop-1440-home.png`、`evidence/mobile-390-home.png`、`evidence/response-root.html`、`evidence/measurements.json`（`buttonRoleCount`、`links`、`paths`）

### LF-005 超过一屏时在内容末尾、居中、不悬浮 — 达标（met）

- 插入占位块后，顶部截图看不到版权说明；滚到末尾截图上版权说明位于占位块之后、居中，下方留白与原型 `long.html` 一致；中段截图上没有悬浮的版权说明。
- 证据：`evidence/long-desktop-1440-top.png`、`evidence/long-desktop-1440-middle.png`、`evidence/long-desktop-1440-end.png`、`evidence/long-mobile-390-top.png`、`evidence/long-mobile-390-middle.png`、`evidence/long-mobile-390-end.png`

## 桌面与手机视口检查

- 1440×900 与 390×844 均已截图查看：内容完整可读，无横向滚动（`scrollWidth = clientWidth`），无报错或调试信息，没有按钮需要点击。
- 不该让访客看到的信息：首页响应与页面数据中只有固定文字与内联样式，没有凭据、内部地址或调试信息（`evidence/response-root.html`、`evidence/headers-root.txt`）。

## 未申报的自定事项

- 无。所见行为都在意图、规格或编码计划中有出处（404 沿用托管默认页属规格“错误路径”）。

## 观察（不判达标与否）

- 404 页和响应头显示 nginx 版本号“nginx/1.27.5”（`evidence/path-about-404.png`、`evidence/headers-root.txt`）。规格对 404 写明沿用托管默认行为，不构成不达标；如需隐藏版本号可由技术负责人另行决定。

## 冒烟的挑选与确认

- 项目冒烟集 `.ai-delivery/smoke/` 目前不存在（项目首次交付）。
- 候选：本次端到端用例 `functionalTests[0]`——“首页底部版权说明端到端检查（E1 + C1–C10）”，命令 `node --test 'tests/e2e/*.test.cjs'`。它覆盖本次唯一的主路径（打开首页并检查版权说明），实现报告记录单独运行约 1 秒。
- 冒烟用例更新：实现报告没有“冒烟用例更新”，无需确认；无去掉的用例。

## 汇总

| 编号 | 结论 |
|---|---|
| AC-001 | 达标 |
| AC-002 | 达标 |
| AC-003 | 达标 |
| AC-004 | 达标 |
| AC-005 | 达标（依赖假设：用常见路径探测判断“没有新增其他页面”） |
| AC-006 | 达标 |
| LF-001 | 达标 |
| LF-002 | 达标 |
| LF-003 | 达标 |
| LF-004 | 达标 |
| LF-005 | 达标 |

共 11 条，11 条达标，0 条不达标，0 条无法验证。
