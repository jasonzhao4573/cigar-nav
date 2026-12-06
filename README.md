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
