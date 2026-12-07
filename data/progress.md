# 雪茄海淘导航项目进度说明（断点续做记录）

- **最后更新日期**：2026-12-08
- **当前阶段**：阶段二（数据核查与底表完善）✅ **已完成并全部达标，待用户确认底表后启动阶段三建站**
- **核查进度**：累计候选 `217` 家，已核实 `217 / 217`（100%）

## 一、核心底线指标达标统计

| 指标 | 底线要求 | 当前实际结果 | 达标情况 |
| --- | --- | --- | --- |
| 候选清单总数 | >= 120 | **217** | ✅ 达标 |
| 实际收录总数 | >= 100 | **112** | ✅ 达标 |
| 明确直邮中国 (`是`) | >= 40 | **42** (另有 `否` 57 家、`未明确` 13 家) | ✅ 达标 |
| 雪茄种类 — 综合 | >= 20 | **64** | ✅ 达标 |
| 雪茄种类 — 古巴 | >= 20 | **23** | ✅ 达标 |
| 雪茄种类 — 非古 | >= 20 | **25** | ✅ 达标 |
| 每个收录地区数量 | >= 4 | 瑞士(25)、美国(24)、英国(21)、德国(15)、香港(13)、加拿大(6)、澳大利亚(6)；另经用户豁免，比利时(1)、荷兰(1) | ✅ 主地区全部达标，小地区经豁免纳入 |

## 二、风险排除与地区门槛说明

- **风险/不可信/失效/拦截网站库**（`data/risk_sites.json`，共 100 条）：
  - 明确欺诈/假货/高风险排除 (`risk_scam`)：8 家（含 The Cigars House、Swiss Cuban Cigars、Ciggaros Emporium、Montefortuna、VIP Cuban Cigars、Havana Castle Cigars、Cuban Cigars Ireland、SoloCigars）。
  - 无法访问/倒闭/非在线商城 (`dead_or_invalid`)：35 家。
  - Cloudflare Turnstile / 403 / 429 反爬阻断且不绕过 (`blocked_unverified`)：57 家。
  - 2026-12-08 用户决定：CoH Cigars（cigarsofhabanos.com）从风险库移除。它与用户正在盯的 CoH 清仓页（cn.cohcigars.com）可能是两家店混淆，且无单独核实记录，故先移出风险库，不直接加入主表，待单独核实 cohcigars.com 后再定。
- **未达 4 家地区暂缓纳入记录**（`data/deferred_small_regions.json`，共 4 条）：
  - 荷兰（2 家：LCDH Amsterdam、Sigaren-Online.nl）、比利时（1 家：LCDH Antwerp）、多米尼加（1 家：Cigar Country）。
  - 2026-12-08 用户决定：豁免小地区 4 家要求，把其中能直邮中国的 2 家放回主表：LCDH Knokke（比利时，cigar-111，Rest of World 列表含 China，€45/满 €850 免邮）和 LCDH Maastricht（荷兰，cigar-112，运费表单列 China €35，满 €500 免邮）。两家 shipping 页已由 Muse 复核通过。

## 三、数据交付文件

- `data/sites.csv`（112 条已核实推荐底表，UTF-8-SIG 编码，Excel 可直接打开）
- `data/sites.json`（与 CSV 完全对应的 JSON 结构化底表）
- `data/risk_sites.json`（100 条风险警示与排除明细）
- `data/deferred_small_regions.json`（4 条不足 4 家地区暂缓记录）
- `data/candidates.json`（217 家候选清单及最终核查状态）

## 四、下一步工作

等待用户审核并确认上述数据底表无误后，立即进入 **阶段三：搭建面向中国青岛雪茄爱好者的静态导航网站**（实现地区/雪茄种类/直邮中国三维度筛选、关键词实时搜索、风险提示专区及手机端响应式适配）并完成阶段四全站自查与交付。
