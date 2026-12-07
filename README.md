# cigar-nav — 雪茄海淘导航网站

目标用户：中国青岛的雪茄爱好者，主要想买古巴雪茄和非古雪茄，需要能直邮中国。

## 工作流：Muse + Antigravity（GitHub 桥接）

没有官方直连，用 GitHub 当桥：

1. Muse 写任务单和验收标准：`TASK.md`
2. Antigravity（或 Gemini / Claude）在本地打开这个仓库文件夹，按 `TASK.md` 执行
3. 每核实完 10 家，存盘一次：`data/sites.csv` + `data/progress.md`，并 push
4. Muse 抽查底表：重点查网址能不能打开、能不能发中国是不是真写在 Shipping 页上、排除清单里的骗子店有没有混进来
5. 底表确认通过后，Antigravity 再建站；Muse 最后验收

## 目录结构

- `TASK.md` — 完整任务书（数量底线、核实规则、排除清单、断点续做、建站要求）
- `data/sites.csv` — 数据底表（主底表）
- `data/progress.md` — 进度说明（已核实多少家、还剩多少、下一步）
- `site/` — 导航网站静态页（底表确认通过后才建）

## 数量底线

- 候选 ≥120 家，实际收录 ≥100 家
- 明确能直邮中国 ≥40 家
- 综合 / 古巴 / 非古 每类 ≥20 家
- 每个收录地区 ≥4 家

先交底表确认，再建站。达不到不许凑数，先如实汇报。

## 排除清单

- The Cigars House（thecigarshouse.com）：已核实为骗局，绝不收录。

---

## 验收说明（阶段三建站与阶段四自查交付）

- **核查与交付日期**：`2026-12-08`
- **网站打开方式**：直接用浏览器打开 [site/index.html](site/index.html)（已内置 `site/data.js`，支持 `file://` 本地直接双击打开及静态服务器部署，零外部框架/CDN 依赖）
- **数据同步命令**（更新 `data/sites.json` 与 `data/sites.csv` 后执行）：
  ```bash
  python3 scripts/validate_data.py
  python3 scripts/build_site_data.py
  ```

### 一、收录统计（与 `data/sites.csv` / `data/sites.json` 1:1 严格一致）

- **实际收录总数**：**113 家**（GitHub 仓库原核对通过的 `cigar-001` ~ `cigar-112` 共 112 家原样保留，外加 2026-12-08 用户明确指定直接收录的 `cigar-113` `CoH Cigars (CN 中文站)` `https://cn.cohcigars.com/`）
- **直邮中国情况**：
  - 明确直邮中国（`是`）：**43 家**（满足 `>= 40` 底线，网站默认优先置顶展示）
  - 暂不直邮中国（`否`）：**57 家**
  - 页面未明确（`未明确`）：**13 家**（未将任何 `未明确` 站点标为 `是`）
- **雪茄种类分布**（每类均满足 `>= 20` 底线）：
  - 综合：**65 家**
  - 古巴：**23 家**
  - 非古：**25 家**
- **国家 / 地区分布**：
  - 瑞士（25）、美国（24）、英国（21）、德国（15）、香港（14）、加拿大（6）、澳大利亚（6）
  - 比利时（1：`LCDH Knokke`）、荷兰（1：`LCDH Maastricht`）——2026-12-08 经用户豁免小地区 4 家门槛纳入
- **特别说明（`cigar-113`）**：按用户指示直接收录 `https://cn.cohcigars.com/`（`CoH Cigars (CN 中文站)`，香港 / 综合 / 直邮中国=`是`）；未编造具体运费金额，相关运费、时效与最低限额字段均如实标注“以结算页实时显示为准”。

### 二、风险提示与排除站点（严格隔离，绝不混入推荐列表）

在网站底部 `#risk-section` 独立区域仅展示以下 **8 家高风险 / 欺诈网站**（域名以纯文本公示，不提供推荐链接）：

1. **The Cigars House**（`thecigarshouse.com`）：Reddit `r/cubancigars` 2024-01-16 讨论共识为骗局，被指盗用他人照片行骗、无货可发；实测返回 HTTP 403 Cloudflare 验证。
2. **Swiss Cuban Cigars**（`swisscubancigars.com`）：`r/cubancigars` 与多个论坛长期将其列入售假/高风险黑名单，大量用户投诉假冒古巴雪茄与收钱不发货。
3. **Ciggaros Emporium**（`ciggarosemporium.com`）：多处被投诉售假或收钱不发货；2026-12-07 实测打开已彻底变成印尼赌博网页（FOMOTOTO）。
4. **Montefortuna Cigars**（`montefortunacigars.com`）：2022 年底被 `r/cubancigars` 实锤售卖假冒 Cohiba 并遭社区信任列表封杀除名；2026-12-07 实测连接超时。
5. **VIP Cuban Cigars**（`vipcubancigars.com`）：`r/cubancigars` 明确列入假货/骗局名单，被揭露与 Swiss Cuban Cigars 等同属仿冒镜像网络。
6. **Havana Castle Cigars**（`havanacastlecigars.com`）：Reddit `r/cubancigars` 多贴投诉其出售疑似假冒古巴雪茄或错标古巴雪茄，按红线排除。
7. **Cuban Cigars Ireland**（`cubancigarsireland.com`）：FAQ 页面残留杀毒软件/IT 外包模板垃圾文字，无任何爱尔兰注册实体地址，高度疑似仿冒欺诈站，按红线排除。
8. **SoloCigars**（`solocigars.com`）：Reddit `r/cubancigars` 指出其与 Swiss Cuban Cigars 属同一关联网络，存在真伪争议及收货/品控差评投诉，按红线排除。

另有 **35 家**无法访问/停业/非网店站点及 **57 家**反爬阻断未完成核实站点记录于 `data/risk_sites.json`，均未放入推荐列表。

### 三、已实现功能与自查结果

- **交互与布局**：支持关键词多词实时搜索、地区 / 雪茄种类 / 是否直邮中国三维度联合筛选、「仅看能直邮中国」快捷开关、直邮中国优先排序、卡片详情展开/收起、风险提示专区独立展示，以及手机端单列自适应。
- **验证情况**：`scripts/validate_data.py`、`scripts/build_site_data.py` 与 CSV/JSON/JS 113 条 16 字段一致性校验全部通过；并在无头浏览器中实测桌面端与 `390×844` 手机端视口、三维度筛选、搜索（`cohcigars`、`TopCubans`）、详情展开及风险区零跳转链接均正常，控制台 JS 错误为 `0`。
