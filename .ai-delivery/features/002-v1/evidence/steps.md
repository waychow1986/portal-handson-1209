# 复现步骤（第 9 步独立核验，第 1 轮）

测试环境：`AIDH_SERVICE_WEB_URL` = https://cand-b60da69bd221.eastus2.cloudapp.azure.com（候选提交 3b304e66c22d），2026-12-09 执行。
驱动：仓库外临时 Playwright 脚本（Chromium，未关闭 TLS 校验），用完已删除。无需登录、无测试身份、无造数。

1. 依次以视口 1440×900（桌面）、390×844（手机竖屏，isMobile）、320×568（窄屏）新开独立浏览器上下文，打开站点根地址 `/`，等待网络空闲。
   - 记录响应状态、`document.title`、`body.innerText`、每个可见文本节点的计算样式（字号、颜色、字重、字体、对齐）与行包围盒、`a/img/nav/button/svg/video/iframe/input/picture/canvas` 与 `[role=navigation|link|img|button]` 的数量、背景图与伪元素内容、页面滚动宽高、控制台消息与页面发起的请求 → `measurements.json` 中 `desktop-1440`、`mobile-390`、`mobile-320`。
   - 整页截图 → `home-desktop-1440.png`、`home-mobile-390.png`、`home-mobile-320.png`。
2. 同一视口用 `file://` 打开已批准原型 `prototype/home.html`，同样测量与截图 → `measurements.json` 中 `proto-*`、`prototype-*.png`；用 `cmp` 与 `sha256sum` 比较实现与原型截图 → `prototype-compare.txt`。
3. 以 1440 视口依次访问 `/?from=test`、`/index.html`、`/about`、`/home`、`/welcome`、`/admin`、`/login`、`/public/index.html`、`/robots.txt`、`/favicon.ico`、`/.env`、`/package.json`、`/src/server.js`、`/%2e%2e/package.json`，记录状态码、类型、正文开头、正文是否含“欢迎体验功能走查” → `measurements.json` 中 `paths`；`/about` 截图 → `path-about-1440.png`。
4. `curl -D` 取 `/` 的原始响应头与正文 → `home-response-headers.txt`、`home-response-body.html`（检查页面拿到的数据中无多余/不该出现的信息）。
5. 额外把视口缩到 180×568，强制正文换行，看换行后是否仍居中、是否有横向滚动 → `home-wrap-180.png`、`home-wrap-180.json`。
