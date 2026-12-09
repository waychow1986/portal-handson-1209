# 测试报告：首页底部版权说明（第 9 步独立核验，第 2 轮）

- 测试环境：https://cand-7644f857a7f8.eastus2.cloudapp.azure.com（服务 `web`，候选 77eac9d75d49，health = healthy）
- 范围：`recheck.round = 2`，`basis = failed`，`items` = 意图 AC1、AC2、AC3、AC4、AC5。只重验这 5 条，结果按意图编号 AC1～AC5 填写。上一轮平台记录这 5 条“独立核验没有给出结论”：上一轮的结论写在规格编号 AC-001～AC-005 下，和意图编号对不上，所以平台没有收到。本轮按意图编号重新亲手验证，判定口径同时对照规格中对应的 AC-001～AC-005 及其覆盖的 FR。规格 AC-006 与 LF-001～LF-005 不在本轮 `items` 中，不写进结果，由平台沿用上一轮的结论（报告中引用的观感对照只作为对应 AC 的佐证）。
- 方法：在 Pod 内用 Playwright + Chromium 亲手操作，不读应用源代码。复现步骤见 `evidence/r2/steps.md`，测量数据见 `evidence/r2/measurements.json`、`evidence/r2/prototype-compare.json`。本轮证据全部在 `evidence/r2/` 下；`evidence/` 根目录下是第 1 轮（候选 e13691dde25f）的证据，本轮不引用。
- 风险分级：都是界面展示，没有金额、数据和权限，按中风险覆盖。AC1 的逐字一致是核心要求，按高风险覆盖：逐个核对码点、换浏览器语言、改时钟。
- 原型：已批准原型第 2 轮 `prototype/home.html`（首页）、`long.html`（超过一屏的示意）。

## 进度

- 已验：AC1、AC2、AC3、AC4、AC5（本轮范围全部）
- 剩余：无
- 下一步：无，提交结果信封。

## 待判定条目与预期

| 编号 | 考什么 | 预期结果 |
|---|---|---|
| AC1（规格 AC-001） | 文字逐字一致、纯文字 | 码点依次为 U+00A9 U+0020 “2026” U+0020 “功能走查”，共 11 个字符；没有 `a` 元素和 link 角色，点击后不跳转；换成 en-US 语言、把时钟调到 2031 年后文字不变 |
| AC2（规格 AC-002） | 不满一屏时贴底，超过一屏时随内容滚动 | 不满一屏：盒子下边缘 = 窗口高度，padding 上下各 16px，后面没有其他元素；改窗口高度后仍如此。超过一屏：position 为 static，在全部内容之后；未滚动时在视口外，滚到末尾才出现；滚动时相对视口的位置随之变化 |
| AC3（规格 AC-003） | 水平居中 | 各宽度下文字左间距 = 右间距（±1px），没有横向滚动 |
| AC4（规格 AC-004） | 字号 | body 计算字号 16px，版权说明 14px |
| AC5（规格 AC-005） | 没有其他内容，不改其他页面 | body 内只有这一个元素，innerText 只有这一行；首页以外的路径都不返回新页面 |

## 逐条结论

### AC1 文字逐字一致，纯文字 — 达标（met）

- 看到：1440 和 390 下 `footer` 恰好 1 个，`contentinfo` 角色 1 个。文字码点为 `U+00A9 U+0020 U+0032 U+0030 U+0032 U+0036 U+0020 U+529F U+80FD U+8D70 U+67E5`，即“© 2026 功能走查”，与预期逐字一致。`a` 元素、link 角色、button 角色都是 0；点击版权说明后地址不变。截图上是一行纯文字，没有下划线。
- 浏览器语言换成 en-US 后，文字仍为“© 2026 功能走查”（FR-004）。浏览器时钟设为 2031-06-01 时，仍显示“2026”（FR-003）。
- 证据：`evidence/r2/desktop-1440-home.png`、`evidence/r2/mobile-390-home.png`、`evidence/r2/en-US-home.png`、`evidence/r2/clock-2031-home.png`、`evidence/r2/measurements.json`（`desktop-1440.footerCodepoints`、`enUS`、`clock2031`）、`evidence/r2/response-root.html`

### AC2 位置：不满一屏时贴底，超过一屏时随内容滚动 — 达标（met）

- 不满一屏：1440×900 下盒子在 850→900，390×844 下在 794→844，下边缘等于窗口高度；padding 上下 16px/16px，盒子高 50px，body 内只有这一个元素。不刷新页面，把窗口依次改为 1440×500、1440×1300、800×900、390×844、1920×1080，下边缘始终等于窗口高度，`scrollHeight` 也等于窗口高度（不产生滚动）。截图上这一行在窗口最底部，与底边之间留有一小段空白。
- 超过一屏（插入 3000px 占位块，按编码计划第 5 节可测性约定）：position 为 `static`。1440 下未滚动时，版权说明顶边在 3032，大于窗口高 900，看不到；占位块底边在 3016，小于 3032，说明版权说明在全部内容之后。滚到 1500 时顶边移到 1532，随页面移动；滚到末尾时顶边 850、下边缘 900，等于窗口高度。390 下结果相同（3032 → 1532 → 794/844）。中段截图上没有悬浮在窗口上的版权说明。窗口压到 390×40（小于这一行的 50px）时，页面可滚动 10px，滚到末尾才能完整看到，position 仍为 static。
- 证据：`evidence/r2/desktop-1440-footer-closeup.png`、`evidence/r2/mobile-390-footer-closeup.png`、`evidence/r2/resize-1440x500.png`、`evidence/r2/resize-1440x1300.png`、`evidence/r2/resize-1920x1080.png`、`evidence/r2/long-desktop-1440-top.png`、`evidence/r2/long-desktop-1440-middle.png`、`evidence/r2/long-desktop-1440-end.png`、`evidence/r2/long-mobile-390-top.png`、`evidence/r2/long-mobile-390-middle.png`、`evidence/r2/long-mobile-390-end.png`、`evidence/r2/measurements.json`（`resize`、`tinyHeight`、`long-*`）

### AC3 水平居中 — 达标（met）

- 文字左/右间距：1440 下 665.69/665.70，800 下 345.69/345.70，390 下 140.69/140.70，1920 下 905.69/905.70，差值都小于 0.02px。超过一屏、滚到末尾时同样居中。各宽度下 `scrollWidth = clientWidth`，没有横向滚动。与原型 `home.html`（去掉标注层）的截图逐像素一致。
- 证据：`evidence/r2/desktop-1440-home.png`、`evidence/r2/mobile-390-home.png`、`evidence/r2/resize-800x900.png`、`evidence/r2/resize-1920x1080.png`、`evidence/r2/measurements.json`（`resize`）、`evidence/r2/prototype-home-1440-annotation-removed.png`

### AC4 字号 16px / 14px — 达标（met）

- body 计算字号为 `16px`，版权说明为 `14px`，1440 和 390 下都一样。在测试浏览器里临时插入一行继承 body 的样例并排对比：样例 16px（行高 20px），版权说明 14px（行高 17px），截图上能明显看出版权说明小一号。
- 证据：`evidence/r2/measurements.json`（`desktop-1440.bodyStyle`、`footerStyle`，`mobile-390` 同）、`evidence/r2/prototype-compare.json`（`lf003`）、`evidence/r2/lf003-16px-sample-vs-footer.png`

### AC5 没有其他内容，不新增、不改动其他页面 — 达标（met）

- body 内的全部元素只有 `FOOTER`，`body.innerText` 为“© 2026 功能走查”；没有图片、按钮、输入框或 iframe。截图上整屏只有底部这一行。
- `/index.html` 返回同一首页。以下路径都返回 nginx 默认 404（规格“错误路径”写明沿用托管环境的默认行为）：`/about`、`/about.html`、`/home.html`、`/long.html`、`/proto.css`、`/login`、`/admin`、`/page2.html`、`/footer.html`、`/404.html`、`/favicon.ico`、`/robots.txt`、`/sitemap.xml`、`/README.md`、`/.git/HEAD`、`/prototype/home.html`、`/nonexistent-xyz`。
- 证据：`evidence/r2/desktop-1440-home.png`、`evidence/r2/measurements.json`（`allElementsInBody`、`paths`）、`evidence/r2/path-about-404.png`
- 依赖假设：从公开入口无法列出站点上的全部文件，因此以“首页之外的常见路径和原型文件名都不返回页面”作为“没有新增其他页面”的判据。仓库此前没有其他页面（规格“受影响的已有功能：无”），所以不存在可被“改动”的其他页面。

## 桌面与手机视口检查

- 1440×900 与 390×844 都截图看过：内容完整可读，没有横向滚动（`scrollWidth = clientWidth`），没有报错或调试信息，也没有需要点击的按钮。
- 不该让访客看到的信息：首页响应和页面数据里只有固定文字和内联样式，没有凭据、内部地址或调试信息（`evidence/r2/response-root.html`、`evidence/r2/headers-root.txt`）。

## 未申报的自定事项

- 无。看到的行为在意图、规格或编码计划中都有出处（404 沿用托管环境默认页，出自规格“错误路径”）。

## 观察（不判达标与否）

- 404 页和响应头显示 nginx 版本号“nginx/1.27.5”（`evidence/r2/path-about-404.png`、`evidence/r2/headers-root.txt`）。规格写明 404 沿用托管环境的默认行为，所以不构成不达标；如需隐藏版本号，可由技术负责人另行决定。

## 冒烟的挑选与确认

- 项目冒烟集 `.ai-delivery/smoke/` 目前不存在（项目首次交付）。
- 候选：本次端到端用例 `functionalTests[0]`“首页底部版权说明端到端检查（E1 + C1–C10）”，命令 `node --test 'tests/e2e/*.test.cjs'`。它覆盖本次唯一的主路径（打开首页并检查版权说明），实现报告记录单独运行约 1 秒。
- 冒烟用例更新：实现报告没有“冒烟用例更新”，不需要确认；也没有要去掉的用例。

## 汇总

| 编号 | 结论 |
|---|---|
| AC1 | 达标 |
| AC2 | 达标 |
| AC3 | 达标 |
| AC4 | 达标 |
| AC5 | 达标（依赖假设：用常见路径探测判断“没有新增其他页面”） |

本轮重验 5 条：5 条达标，0 条不达标，0 条无法验证。
