# 复现步骤（第 9 步独立核验，第 1 轮，2026-12-09）

测试环境：`AIDH_SERVICE_WEB_URL` = https://cand-7644f857a7f8.eastus2.cloudapp.azure.com（候选 e13691dde25f）。
驱动：Pod 内 Playwright + Chromium（不关闭 TLS 校验），临时脚本放在仓库外的 `/tmp/vt/`，副本见 `drive-run.cjs.txt`、`drive-proto.cjs.txt`。
运行：`NODE_PATH=/usr/lib/node_modules node run.cjs <evidence目录>`；`node proto.cjs <evidence目录> <prototype目录>`。
不需要测试账号，不造数；“内容超过一屏”按编码计划第 5 节可测性约定，只在测试浏览器里往 `<body>` 开头临时插入 3000px 占位块，不改服务端。

| # | 操作 | 产出 |
|---|---|---|
| S1 | `curl -D headers-root.txt -o response-root.html $URL/` | `headers-root.txt`、`response-root.html`（首页原始响应） |
| S2 | 1440×900 桌面上下文打开首页，截图，量取文字、码点、盒子位置、计算样式、请求列表、无障碍角色；点击版权说明看地址是否变化 | `desktop-1440-home.png`、`desktop-1440-footer-closeup.png`、`measurements.json` → `desktop-1440` |
| S3 | 390×844 手机竖屏（isMobile、touch、2x）同 S2 | `mobile-390-home.png`、`mobile-390-footer-closeup.png`、`measurements.json` → `mobile-390` |
| S4 | 同一页面不刷新，依次改窗口为 1440×900 → 1440×500 → 1440×1300 → 800×900 → 390×844 → 1920×1080，每次量版权说明下边缘与左右间距并截图 | `resize-*.png`、`measurements.json` → `resize` |
| S5 | 窗口压到 390×40（小于这一行连同留白的 50px），看 position 与滚动到末尾的位置 | `measurements.json` → `tinyHeight` |
| S6 | 1440 与 390 下插入 3000px 占位块，在顶部 / 滚到 1500 / 滚到末尾各截图并量位置 | `long-*-top/middle/end.png`、`measurements.json` → `long-*` |
| S7 | `Accept-Language: en-US`、locale en-US 打开首页 | `en-US-home.png`、`measurements.json` → `enUS` |
| S8 | 浏览器时钟设到 2031-06-01 打开首页 | `clock-2031-home.png`、`measurements.json` → `clock2031` |
| S9 | 访问 /index.html 与 17 个其他常见路径（含原型文件名、/.git/HEAD） | `measurements.json` → `paths`、`path-about-404.png` |
| S10 | 本地打开原型 `prototype/home.html`，去掉原型标注层，1440 与 390 截图，与 S2/S4 截图比对 md5，并比对版权说明盒子位置 | `prototype-home-1440-annotation-removed.png`、`prototype-home-390-annotation-removed.png`、`prototype-compare.json`；md5：1440 两图均为 06158ee5…，390 两图均为 2b39ee11…（逐像素一致） |
| S11 | 在测试浏览器中临时插入一行继承 body 的样例文字，与版权说明并排截图（2x） | `lf003-16px-sample-vs-footer.png`、`prototype-compare.json` → `lf003` |
