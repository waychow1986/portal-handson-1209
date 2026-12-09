# 实现报告：首页底部版权说明

## 进度

- **已完成**：编码计划第 2 节全部 8 项。
  - 测试先行：`tests/support/static-server.cjs`、`tests/support/home-checks.cjs`（C1–C10）、`tests/unit/home.test.cjs`（U1 + C1–C10）、`tests/e2e/home.e2e.test.cjs`（E1 + C1–C10）。在 `web/public/index.html` 不存在时运行开发者测试：12 项全部失败（首页 404、U1 找不到目录）。
  - 实现：`web/public/index.html`、`web/nginx/default.conf`、`web/Dockerfile`，内容与计划 2.1–2.3 逐字一致。之后开发者测试 12/12 通过。
  - 意图 AC1–AC5 / 规格 AC-001～AC-006 对应的检查 C1–C10 全部通过（本地静态服务 + Chromium）。
  - 观感截图 `reports/screenshots/`：LF-001（桌面 1366×900）、LF-002（手机 390×844）、LF-003（桌面底部局部放大 2×）、LF-005（插入 3000px 占位块后滚到末尾，1366×900）。LF-004 是“不出现原型标注”，由 LF-001/LF-002 画面与 C8 共同说明，不单独截图。
- **正在做**：无。
- **剩余**：无（镜像构建、nginx 托管层与端到端用例在测试环境执行，属于第 8 步）。
- **关键决定**：完全按计划实现，没有偏离；`plan.md` 未改动。
- **下一步**：第 8 步由平台构建镜像、部署并执行 `functionalTests`。

## 自验证记录

| 命令（`runtime/deployment.json`） | 结果 | 用时 |
|---|---|---|
| `staticAnalysis`：`node --check …`（4 个测试文件） | 通过 | <1 秒 |
| `staticAnalysis`：`python3 -m json.tool docs/*.json` | 通过 | <1 秒 |
| `build`：`test -s web/public/index.html …` | 通过 | <1 秒 |
| `developerTests`：`node --test 'tests/unit/*.test.cjs'` | 12 项通过，0 失败 | 约 1 秒 |
| `functionalTests`：`node --test 'tests/e2e/*.test.cjs'`，`AIDH_SERVICE_WEB_URL` 指向本机 Node 静态服务 | 11 项通过，0 失败 | 约 1 秒 |
| 同上，不设 `AIDH_SERVICE_WEB_URL` | 11 项全部失败（按约定直接失败，不跳过） | 约 0.7 秒 |

- 变异检查（临时改 `index.html` 后跑开发者测试，随后还原）：去掉 `margin-top:auto` → C4 失败；footer 改 `position:fixed` → C5 失败；去掉 `text-align:center` → C6 失败；footer 改 15px → C7 失败；“© 2026”去掉空格 → C1/C3/C8 失败；上下留白改 8px → C4 失败。说明检查能区分错误实现。
- 没有运行的：nginx 与镜像（Pod 内没有 Docker/nginx，见计划风险 R1、R2），端到端用例对着真实测试环境的运行（第 8 步由平台执行）。`integrationTests` 计划未设。

## 实现中自定的事项

- 无。页面、配置、镜像文件均照编码计划逐字实现；没有新增需求之外的业务规则、数值或辅助显示，也没有偏离原型之处（首页与原型 `home.html` 的样式一致；原型中的空 `<main>` 按计划用 `margin-top:auto` 代替，画面相同）。
- 测试层面的补充（不影响产品行为）：C10 除计划所列外，还断言没有任何发往其他源的请求（对应计划 1 节“不引用任何外部资源”）；U1 的禁用串额外包含 `<img`（对应计划 2.1 节禁用清单）。
