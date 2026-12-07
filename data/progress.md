# 雪茄海淘导航项目进度说明（断点续做与交付记录）

- **最后更新日期**：2026-12-08
- **当前阶段**：阶段三（静态建站）& 阶段四（自查验收）✅ **已全部完成**
- **核查进度**：累计候选 `217` 家，已核实 `217 / 217`（100%）

## 一、核心底线指标达标统计（`scripts/validate_data.py` 只读校验通过）

| 指标 | 底线要求 | 当前实际结果 | 达标情况 |
| --- | --- | --- | --- |
| 候选清单总数 | >= 120 | **217** | ✅ 达标 |
| 实际收录总数 | >= 100 | **113**（GitHub 原 112 家零改动 + 用户指定 `cigar-113` `cn.cohcigars.com`） | ✅ 达标 |
| 明确直邮中国 (`是`) | >= 40 | **43** (另有 `否` 57 家、`未明确` 13 家) | ✅ 达标 |
| 雪茄种类 — 综合 | >= 20 | **65** | ✅ 达标 |
| 雪茄种类 — 古巴 | >= 20 | **23** | ✅ 达标 |
| 雪茄种类 — 非古 | >= 20 | **25** | ✅ 达标 |
| 每个收录地区数量 | >= 4 | 瑞士(25)、美国(24)、英国(21)、德国(15)、香港(14)、加拿大(6)、澳大利亚(6)；另经用户豁免，比利时(1)、荷兰(1) | ✅ 主地区全部达标，小地区经豁免纳入 |

## 二、阶段三建站与风险隔离说明

- **静态导航网站（`site/`）**：
  - `site/index.html`：单页中文导航，包含总览指标卡、实时关键词搜索、「仅看能直邮中国」开关、地区 / 雪茄种类 / 是否直邮中国三维度筛选、排序与一键重置、以及独立风险提示专区。
  - `site/styles.css`：纯原生响应式样式，桌面端 3 列 / 平板 2 列 / 手机端单列自适应。
  - `site/app.js`：纯 DOM API 安全渲染，支持多词组合搜索、直邮中国优先置顶、详情抽屉展开海关税费/付款方式/核实日期、以及外链安全属性控制。
  - `site/data.js`：由 `scripts/build_site_data.py` 从只读底表自动生成，确保直接双击 `site/index.html`（`file://` 协议）即可零报错打开。
- **风险提示专区隔离**：仅展示 `data/risk_sites.json` 中 `8` 家明确欺诈/高风险站点（域名纯文本展示，无任何跳转链接）；另有 `35` 家失效/非电商站与 `57` 家反爬阻断站保留在 `data/risk_sites.json` 中，均不混入推荐列表。
- **CoH 收录说明**：遵照用户 2026-12-08 确认，已将 `https://cn.cohcigars.com/`（`CoH Cigars (CN 中文站)`）作为 `cigar-113` 纳入主底表，原有 `cigar-001` ~ `cigar-112` 与 `TASK.md` 均未做改动。

## 三、交付文件清单

- `site/index.html`、`site/styles.css`、`site/app.js`、`site/data.js`（可直接打开的静态导航网站）
- `data/sites.csv`、`data/sites.json`（113 条 1:1 对应推荐底表）
- `data/risk_sites.json`（100 条风险/失效/拦截排除明细，含 8 条 `risk_scam`）
- `data/deferred_small_regions.json`（4 条暂缓小地区记录）
- `data/candidates.json`（217 家候选清单）
- `scripts/validate_data.py`（只读校验脚本）与 `scripts/build_site_data.py`（前端数据生成脚本）
- `README.md`（含完整验收说明）与 `data/progress.md` / `PROGRESS.md`

## 四、后续维护提示

如需增删商家，仅需编辑 `data/sites.json` / `data/sites.csv` 后依次运行 `python3 scripts/validate_data.py` 与 `python3 scripts/build_site_data.py` 即可同步更新导航网站；本地修改尚未自动 `git push` 至 GitHub 仓库。
