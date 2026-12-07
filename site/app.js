(() => {
  "use strict";

  const payload = window.CIGAR_NAV_DATA;
  if (!payload || !Array.isArray(payload.sites)) {
    const summaryEl = document.getElementById("result-summary");
    if (summaryEl) {
      summaryEl.textContent = "未加载到有效数据（请检查 ./data.js 是否存在）。";
    }
    return;
  }

  const sites = payload.sites.map((item, idx) => ({
    ...item,
    _order: idx,
    _domain: extractDomain(item.url),
    _searchBlob: buildSearchBlob(item),
  }));

  const riskScamSites = Array.isArray(payload.riskScamSites) ? payload.riskScamSites : [];
  const meta = payload.meta || {};

  const state = {
    query: "",
    china: "全部",
    category: "全部",
    region: "全部",
    sort: "default",
    detailsExpanded: false,
  };

  const els = {
    lastUpdatedBadge: document.getElementById("last-updated-badge"),
    heroRiskCount: document.getElementById("hero-risk-count"),
    statTotal: document.getElementById("stat-total"),
    statChina: document.getElementById("stat-china"),
    statRegions: document.getElementById("stat-regions"),
    statRisk: document.getElementById("stat-risk"),
    statTotalBtn: document.getElementById("stat-total-btn"),
    statChinaBtn: document.getElementById("stat-china-btn"),
    searchInput: document.getElementById("search-input"),
    clearSearchBtn: document.getElementById("clear-search-btn"),
    chinaOnlyCheckbox: document.getElementById("china-only-checkbox"),
    filterChina: document.getElementById("filter-china"),
    filterCategory: document.getElementById("filter-category"),
    filterRegion: document.getElementById("filter-region"),
    resultSummary: document.getElementById("result-summary"),
    sortSelect: document.getElementById("sort-select"),
    toggleDetailsBtn: document.getElementById("toggle-details-btn"),
    resetFiltersBtn: document.getElementById("reset-filters-btn"),
    emptyResetBtn: document.getElementById("empty-reset-btn"),
    siteGrid: document.getElementById("site-grid"),
    emptyState: document.getElementById("empty-state"),
    riskListCount: document.getElementById("risk-list-count"),
    riskGrid: document.getElementById("risk-grid"),
    riskFootnote: document.getElementById("risk-footnote"),
  };

  function safeHttpUrl(rawUrl) {
    if (typeof rawUrl !== "string") return "";
    const trimmed = rawUrl.trim();
    return /^https?:\/\//i.test(trimmed) ? trimmed : "";
  }

  function extractDomain(rawUrl) {
    try {
      const u = new URL(rawUrl);
      return u.hostname.replace(/^www\./i, "");
    } catch {
      return rawUrl || "";
    }
  }

  function buildSearchBlob(item) {
    return [
      item.id,
      item.name,
      item.url,
      item.region,
      item.category,
      item.ships_to_china,
      item.shipping_fee,
      item.delivery_time,
      item.min_order_limit,
      item.customs_tax_note,
      item.payment_methods,
      item.language,
      item.currency,
      item.notes,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();
  }

  function createEl(tag, className, textContent) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (textContent !== undefined && textContent !== null) {
      el.textContent = String(textContent);
    }
    return el;
  }

  function countBy(items, key) {
    const map = new Map();
    for (const item of items) {
      const val = item[key] || "未知";
      map.set(val, (map.get(val) || 0) + 1);
    }
    return map;
  }

  function renderOverview() {
    const chinaCount = sites.filter((s) => s.ships_to_china === "是").length;
    const regionCount = new Set(sites.map((s) => s.region)).size;

    if (els.lastUpdatedBadge) {
      els.lastUpdatedBadge.textContent = `最后核实：${meta.lastUpdated || "2026-12-08"}`;
    }
    if (els.heroRiskCount) els.heroRiskCount.textContent = String(riskScamSites.length);
    if (els.statTotal) els.statTotal.textContent = String(sites.length);
    if (els.statChina) els.statChina.textContent = String(chinaCount);
    if (els.statRegions) els.statRegions.textContent = String(regionCount);
    if (els.statRisk) els.statRisk.textContent = String(riskScamSites.length);
    if (els.riskListCount) els.riskListCount.textContent = String(riskScamSites.length);
  }

  function buildChipGroup(container, options, activeValue, onSelect) {
    container.textContent = "";
    for (const opt of options) {
      const btn = createEl("button", "chip-btn");
      btn.type = "button";
      btn.dataset.value = opt.value;
      if (opt.value === activeValue) {
        btn.classList.add("is-active");
      }
      btn.setAttribute("aria-pressed", opt.value === activeValue ? "true" : "false");

      const labelSpan = createEl("span", "", opt.label);
      const countSpan = createEl("span", "chip-count", opt.count);
      btn.append(labelSpan, countSpan);

      btn.addEventListener("click", () => onSelect(opt.value));
      container.appendChild(btn);
    }
  }

  function renderFilterChips() {
    const chinaCounts = countBy(sites, "ships_to_china");
    const catCounts = countBy(sites, "category");
    const regCounts = countBy(sites, "region");

    const chinaOptions = [
      { value: "全部", label: "全部", count: sites.length },
      { value: "是", label: "直邮中国", count: chinaCounts.get("是") || 0 },
      { value: "否", label: "暂不直邮", count: chinaCounts.get("否") || 0 },
      { value: "未明确", label: "未明确", count: chinaCounts.get("未明确") || 0 },
    ];

    const catOptions = [
      { value: "全部", label: "全部", count: sites.length },
      { value: "综合", label: "综合（古巴+非古）", count: catCounts.get("综合") || 0 },
      { value: "古巴", label: "古巴", count: catCounts.get("古巴") || 0 },
      { value: "非古", label: "非古", count: catCounts.get("非古") || 0 },
    ];

    const sortedRegions = Array.from(regCounts.entries()).sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return a[0].localeCompare(b[0], "zh-CN");
    });

    const regOptions = [
      { value: "全部", label: "全部地区", count: sites.length },
      ...sortedRegions.map(([reg, cnt]) => ({
        value: reg,
        label: reg,
        count: cnt,
      })),
    ];

    buildChipGroup(els.filterChina, chinaOptions, state.china, (val) => {
      state.china = val;
      els.chinaOnlyCheckbox.checked = val === "是";
      update();
    });

    buildChipGroup(els.filterCategory, catOptions, state.category, (val) => {
      state.category = val;
      update();
    });

    buildChipGroup(els.filterRegion, regOptions, state.region, (val) => {
      state.region = val;
      update();
    });
  }

  function getFilteredSites() {
    const terms = state.query
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);

    const filtered = sites.filter((item) => {
      if (state.china !== "全部" && item.ships_to_china !== state.china) return false;
      if (state.category !== "全部" && item.category !== state.category) return false;
      if (state.region !== "全部" && item.region !== state.region) return false;
      if (terms.length > 0) {
        for (const term of terms) {
          if (!item._searchBlob.includes(term)) return false;
        }
      }
      return true;
    });

    const chinaRank = { 是: 0, 未明确: 1, 否: 2 };
    filtered.sort((a, b) => {
      if (state.sort === "region") {
        const regCmp = a.region.localeCompare(b.region, "zh-CN");
        if (regCmp !== 0) return regCmp;
        const cCmp = (chinaRank[a.ships_to_china] ?? 9) - (chinaRank[b.ships_to_china] ?? 9);
        return cCmp !== 0 ? cCmp : a._order - b._order;
      }
      if (state.sort === "name") {
        return a.name.localeCompare(b.name, "en");
      }
      const cCmp = (chinaRank[a.ships_to_china] ?? 9) - (chinaRank[b.ships_to_china] ?? 9);
      return cCmp !== 0 ? cCmp : a._order - b._order;
    });

    return filtered;
  }

  function createFieldRow(label, value) {
    const row = createEl("div", "field-row");
    const dt = createEl("dt", "", label);
    const dd = createEl("dd", "", value || "-");
    row.append(dt, dd);
    return row;
  }

  function createSiteCard(item) {
    const card = createEl("article", "site-card");
    if (item.ships_to_china === "是") {
      card.classList.add("is-china-yes");
    }

    // 卡片头部
    const head = createEl("div", "card-head");
    const titleWrap = createEl("div", "card-title-wrap");
    const title = createEl("h3", "card-title", item.name);
    const domain = createEl("div", "card-domain", item._domain);
    titleWrap.append(title, domain);

    let badgeClass = "china-badge china-badge-unk";
    let badgeText = "? 直邮未明确";
    if (item.ships_to_china === "是") {
      badgeClass = "china-badge china-badge-yes";
      badgeText = "✓ 可直邮中国";
    } else if (item.ships_to_china === "否") {
      badgeClass = "china-badge china-badge-no";
      badgeText = "✗ 暂不直邮";
    }
    const badge = createEl("span", badgeClass, badgeText);
    head.append(titleWrap, badge);

    // 标签行
    const tags = createEl("div", "card-tags");
    tags.append(
      createEl("span", "meta-tag", `📍 ${item.region}`),
      createEl("span", "meta-tag meta-tag-cat", item.category),
      createEl("span", "meta-tag", `币种：${item.currency}`),
      createEl("span", "meta-tag", `语言：${item.language}`)
    );

    // 核心物流信息
    const fields = createEl("dl", "card-fields");
    fields.append(
      createFieldRow("运费说明", item.shipping_fee),
      createFieldRow("配送时效", item.delivery_time),
      createFieldRow("最低限额", item.min_order_limit)
    );

    // 备注
    const notes = createEl("p", "card-notes", item.notes);

    // 详情折叠区
    const details = createEl("details", "card-details");
    if (state.detailsExpanded) {
      details.open = true;
    }
    const summary = createEl("summary", "", "查看海关税费 · 付款方式 · 核实日期");
    const detailsBody = createEl("dl", "details-body");
    detailsBody.append(
      createFieldRow("海关税费", item.customs_tax_note),
      createFieldRow("付款方式", item.payment_methods),
      createFieldRow("核实日期", item.verified_date)
    );
    details.append(summary, detailsBody);

    // 底部按钮
    const actions = createEl("div", "card-actions");
    const siteUrl = safeHttpUrl(item.url);
    const sourceUrl = safeHttpUrl(item.shipping_source_url) || siteUrl;

    if (siteUrl) {
      const visitLink = createEl("a", "btn-link btn-visit", "访问官网 ↗");
      visitLink.href = siteUrl;
      visitLink.target = "_blank";
      visitLink.rel = "noopener noreferrer";
      actions.appendChild(visitLink);
    }
    if (sourceUrl) {
      const srcLink = createEl("a", "btn-link btn-source", "核实依据页 ↗");
      srcLink.href = sourceUrl;
      srcLink.target = "_blank";
      srcLink.rel = "noopener noreferrer";
      actions.appendChild(srcLink);
    }

    card.append(head, tags, fields, notes, details, actions);
    return card;
  }

  function renderSites(filtered) {
    els.siteGrid.textContent = "";

    const chinaInResult = filtered.filter((s) => s.ships_to_china === "是").length;
    els.resultSummary.textContent = "";
    const countStrong = createEl("strong", "", String(filtered.length));
    els.resultSummary.append(
      "当前显示 ",
      countStrong,
      ` / 共 ${sites.length} 家（其中 `,
      String(chinaInResult),
      " 家明确可直邮中国）"
    );

    if (filtered.length === 0) {
      els.emptyState.hidden = false;
      return;
    }

    els.emptyState.hidden = true;
    const frag = document.createDocumentFragment();
    for (const item of filtered) {
      frag.appendChild(createSiteCard(item));
    }
    els.siteGrid.appendChild(frag);
  }

  function renderRiskSection() {
    els.riskGrid.textContent = "";
    const frag = document.createDocumentFragment();

    for (const risk of riskScamSites) {
      const card = createEl("article", "risk-card");
      const head = createEl("div", "risk-card-head");
      const name = createEl("h3", "risk-name", risk.name);
      const dom = createEl("span", "risk-domain", risk.domain || extractDomain(risk.url));
      head.append(name, dom);

      const reason = createEl("p", "risk-reason", risk.reason);
      const date = createEl("p", "risk-date", `排除核实日期：${risk.verified_date || "2026-12-07"}`);
      card.append(head, reason, date);
      frag.appendChild(card);
    }

    els.riskGrid.appendChild(frag);

    const ex = meta.excludedStats || {};
    els.riskFootnote.textContent =
      `另有 ${ex.dead_or_invalid ?? 35} 家打不开/停业/非网店站点及 ` +
      `${ex.blocked_unverified ?? 57} 家反爬阻断未完成核实站点已一并从推荐列表剔除，详见 data/risk_sites.json。`;
  }

  function resetAllFilters() {
    state.query = "";
    state.china = "全部";
    state.category = "全部";
    state.region = "全部";
    state.sort = "default";
    els.searchInput.value = "";
    els.clearSearchBtn.hidden = true;
    els.chinaOnlyCheckbox.checked = false;
    els.sortSelect.value = "default";
    update();
  }

  function update() {
    renderFilterChips();
    const filtered = getFilteredSites();
    renderSites(filtered);
  }

  // 事件绑定
  els.searchInput.addEventListener("input", () => {
    state.query = els.searchInput.value;
    els.clearSearchBtn.hidden = state.query.length === 0;
    update();
  });

  els.clearSearchBtn.addEventListener("click", () => {
    state.query = "";
    els.searchInput.value = "";
    els.clearSearchBtn.hidden = true;
    els.searchInput.focus();
    update();
  });

  els.chinaOnlyCheckbox.addEventListener("change", () => {
    state.china = els.chinaOnlyCheckbox.checked ? "是" : "全部";
    update();
  });

  els.sortSelect.addEventListener("change", () => {
    state.sort = els.sortSelect.value;
    update();
  });

  els.toggleDetailsBtn.addEventListener("click", () => {
    state.detailsExpanded = !state.detailsExpanded;
    els.toggleDetailsBtn.textContent = state.detailsExpanded ? "收起全部详情" : "展开全部详情";
    const detailEls = els.siteGrid.querySelectorAll("details.card-details");
    for (const d of detailEls) {
      d.open = state.detailsExpanded;
    }
  });

  els.resetFiltersBtn.addEventListener("click", resetAllFilters);
  els.emptyResetBtn.addEventListener("click", resetAllFilters);

  if (els.statTotalBtn) {
    els.statTotalBtn.addEventListener("click", resetAllFilters);
  }
  if (els.statChinaBtn) {
    els.statChinaBtn.addEventListener("click", () => {
      state.china = "是";
      els.chinaOnlyCheckbox.checked = true;
      update();
      els.siteGrid.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  renderOverview();
  renderRiskSection();
  update();
})();
