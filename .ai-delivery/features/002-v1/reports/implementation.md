# 核验编号走查：首页加一行欢迎语 实现报告

依据：已批准编码计划 `plan.md`、规格 `spec.md`、已批准原型 `prototype/home.html`（提交 28f6198）。

## 进度

- **已完成**：
  - 服务骨架 `src/server.js`：`GET`/`HEAD /`（允许查询串）返回首页，其余路径与方法返回 `404` 纯文本 `Not Found`（FR-001、FR-012、AC7）；JSON 行日志（`level`、`msg`、`port`），不记录请求。
  - 首页 `public/index.html`：结构与样式按原型 `home.html` 原样落地（AC1～AC6、AC8～AC11、LF-001～LF-004）。
  - 单元测试 `tests/unit/server.test.js`（8 项）与浏览器用例 `tests/e2e/home.e2e.test.js`（三种视口 × 10 项 + 404，共 34 项），运行脚本 `scripts/run-browser-tests.sh`。
  - `Dockerfile`（`node:22-alpine`，`USER 10001`）、`.dockerignore`、`.gitignore`、`package.json`。
  - 观感检查：截图并与原型逐屏对照。
- **正在做**：无。
- **剩余**：无（测试环境部署与端到端执行由平台在后续步骤完成）。
- **关键决定**：
  - 先写测试：单元测试在 `src/server.js` 不存在时失败（模块加载失败），实现后 8/8 通过；浏览器用例在运行脚本缺失时失败，补上后 34/34 通过。
  - 变异核对：把欢迎语临时改为左对齐、14px、下边距 20px，浏览器用例 12 项失败（AC4、AC5、AC6/AC11 在三种视口下），恢复后全部通过，说明用例能发现回归。
  - `npm run test:e2e` 在未设置 `AIDH_SERVICE_WEB_URL` 时以非零码退出；设置为本机启动的服务地址（`http://localhost:18080/`）时 34/34 通过。
- **下一步**：无；交给测试环境部署步骤。

## 观感检查（localhost）

| 检查点 | 截图 | 视口 | 结论 |
|---|---|---|---|
| LF-001 只有三项内容 | `screenshots/LF-001.png` | 桌面 1366×900 | 只有正文、欢迎语、版权说明 |
| LF-002 正文在上、页脚两行紧挨居中 | `screenshots/LF-002.png` | 桌面 1366×900（页脚区域） | 欢迎语紧挨版权说明上方，都居中 |
| LF-003 欢迎语与正文样式相同 | `screenshots/LF-003.png` | 桌面 1366×900，2 倍像素；为了把两行放进一张图，截图时临时去掉了中间的空白区域（只影响截图，不改页面） | 字号、颜色、字重一致 |
| LF-004 手机宽度 | `screenshots/LF-004.png` | 320×568（比 390 更窄的最不利情况） | 顺序、居中不变，无截断、无横向滚动 |

与原型对照：在 1366×900 与 390×844 两种视口下分别截取实现与原型 `home.html`，两组截图逐字节相同（`cmp` 无差异）。已批准原型就是验收依据，且 AC1 限定页面只有三项内容，因此这一轮对照后没有需要修改的地方；没有为“像成熟产品”而另加任何元素（加了会违反 AC1）。

## 验收标准与证明

| 验收标准 | 证明 |
|---|---|
| AC1 只有三项内容 | 浏览器用例“AC1”（innerText 恰为三行、无链接/图片/导航/按钮等）；单元测试“public/ 只有 index.html…” |
| AC2 版权说明逐字一致 | 浏览器用例“AC2”；单元测试 `GET /` |
| AC3 欢迎语逐字一致 | 浏览器用例“AC3”；单元测试 `GET /` |
| AC4 紧挨在版权说明正上方 | 浏览器用例“AC4” |
| AC5 欢迎语居中 | 浏览器用例“AC5”（文字包围盒左右留白差 ≤ 1px） |
| AC6/AC11 字号 16px 且与正文相同 | 浏览器用例“AC6/AC11” |
| AC7 只有首页 | 单元测试 404 与“欢迎语只出现在 public/index.html”；浏览器用例“AC7”；本次改动清单见下 |
| AC8 标题 | 浏览器用例“AC8” |
| AC9 正文居中 | 浏览器用例“AC9” |
| AC10 页脚贴底 | 浏览器用例“AC10” |

AC7 改动清单（本次新增文件，未改动任何已有文件）：`.gitignore`、`.dockerignore`、`Dockerfile`、`package.json`、`src/server.js`、`public/index.html`、`tests/unit/server.test.js`、`tests/e2e/home.e2e.test.js`、`scripts/run-browser-tests.sh`、本报告与 `reports/screenshots/`。页面文件只有 `public/index.html` 一个。

## 本次会话运行的检查

| 命令 | 结果 | 用时 |
|---|---|---|
| `npm run lint` | 通过 | 0.2 秒 |
| `npm run build` | 通过 | 0.1 秒 |
| `npm run test:unit` | 8/8 通过 | 0.3 秒 |
| `npm run test:integration` | 34/34 通过 | 1.2 秒 |
| `AIDH_SERVICE_WEB_URL=http://localhost:18080/ npm run test:e2e` | 34/34 通过（对本机服务） | 约 1 秒 |

未运行：镜像构建（本环境没有 Docker，镜像由平台 ACR Tasks 构建）；对测试环境的端到端（由平台在部署后执行）。

## 与计划的偏离

无。

## 实现中自定的事项

- 浏览器用例 AC1 除计划列出的 `a, img, nav, button, svg, video, iframe` 外，还检查了 `input, picture, canvas` 为 0，并按无障碍角色再核对 `link`、`img`、`navigation`、`button` 为 0；只加严断言，不改产品行为。
- `HEAD` 请求其他路径时返回 404 且无正文（HTTP 惯例）。
- 服务收到 `SIGTERM`/`SIGINT` 时关闭监听后以 0 退出（容器惯例）。
- 浏览器用例的截图写到系统临时目录，不进仓库（按计划 §5.2）。
- 其余业务规则、数值与原型一致，没有新增。

冒烟用例更新：无（本次没有改动老功能）。
