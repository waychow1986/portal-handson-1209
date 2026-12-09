# 复现步骤（第 9 步独立核验，第 2 轮重验，2026-12-09）

测试环境：`AIDH_SERVICE_WEB_URL` = https://cand-7644f857a7f8.eastus2.cloudapp.azure.com（服务 `web`，候选 77eac9d75d49，health = healthy）。
驱动：Pod 内 Playwright + Chromium（不关闭 TLS 校验），临时脚本放在仓库外的 `/tmp/vt2/`（用完即删），副本见本目录 `drive-run.cjs.txt`、`drive-proto.cjs.txt`。
运行：`NODE_PATH=/usr/lib/node_modules node run.cjs <本目录>`；`NODE_PATH=/usr/lib/node_modules node proto.cjs <本目录> <prototype 目录>`。
不需要测试账号，不造数；“内容超过一屏”按编码计划第 5 节可测性约定，只在测试浏览器里往 `<body>` 开头临时插入 3000px 占位块，不改服务端。

| # | 操作 | 产出 |
|---|---|---|
| S1 | `curl -D headers-root.txt -o response-root.html $URL/` | `headers-root.txt`、`response-root.html`（首页原始响应，与第 1 轮响应逐字节相同） |
| S2 | 1440×900 桌面上下文打开首页，截图，量文字、码点、盒子位置、计算样式、请求列表、无障碍角色；点击版权说明看地址是否变化 | `desktop-1440-home.png`、`desktop-1440-footer-closeup.png`、`measurements.json` → `desktop-1440` |
| S3 | 390×844 手机竖屏（isMobile、touch、2x）同 S2 | `mobile-390-home.png`、`mobile-390-footer-closeup.png`、`measurements.json` → `mobile-390` |
| S4 | 同一页面不刷新，依次把窗口改为 1440×900 → 1440×500 → 1440×1300 → 800×900 → 390×844 → 1920×1080，每次量版权说明下边缘与左右间距并截图 | `resize-*.png`、`measurements.json` → `resize` |
| S5 | 窗口压到 390×40（小于这一行连同留白的 50px），看 position 与滚到末尾时的位置 | `measurements.json` → `tinyHeight` |
| S6 | 1440 与 390 下插入 3000px 占位块，在顶部、滚到 1500、滚到末尾各截图并量位置 | `long-*-top/middle/end.png`、`measurements.json` → `long-*` |
| S7 | 用 `Accept-Language: en-US`、locale en-US 打开首页 | `en-US-home.png`、`measurements.json` → `enUS` |
| S8 | 把浏览器时钟设到 2031-06-01 后打开首页 | `clock-2031-home.png`、`measurements.json` → `clock2031` |
| S9 | 访问 /index.html 和其他 17 个常见路径（含原型文件名、/.git/HEAD） | `measurements.json` → `paths`、`path-about-404.png` |
| S10 | 本地打开原型 `prototype/home.html`，去掉原型标注层，在 1440 与 390 下截图，与 S2/S4 截图比对 md5 | `prototype-home-*-annotation-removed.png`、`prototype-compare.json`；md5：1440 两图均为 06158ee52c82…，390 两图均为 2b39ee1149e8…（逐像素一致） |
| S11 | 在测试浏览器里临时插入一行继承 body 的样例文字，与版权说明并排截图（2x） | `lf003-16px-sample-vs-footer.png`、`prototype-compare.json` → `lf003` |
