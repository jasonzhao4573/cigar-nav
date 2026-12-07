#!/usr/bin/env python3
"""数据底表只读校验与 CSV/JSON 一致性检查工具。"""

import csv
import json
import os
import sys
import urllib.parse
from collections import Counter
from typing import Any, Dict, List

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE_DIR = os.path.join(ROOT_DIR, "data")
CANDIDATES_PATH = os.path.join(BASE_DIR, "candidates.json")
SITES_JSON_PATH = os.path.join(BASE_DIR, "sites.json")
SITES_CSV_PATH = os.path.join(BASE_DIR, "sites.csv")
RISK_SITES_PATH = os.path.join(BASE_DIR, "risk_sites.json")

REQUIRED_FIELDS = [
    "id",
    "name",
    "url",
    "region",
    "category",
    "ships_to_china",
    "shipping_fee",
    "delivery_time",
    "min_order_limit",
    "customs_tax_note",
    "payment_methods",
    "language",
    "currency",
    "notes",
    "verified_date",
    "shipping_source_url",
]

VALID_CATEGORIES = {"综合", "古巴", "非古"}
VALID_CHINA = {"是", "否", "未明确"}

BLACKLIST_DOMAINS = {
    "thecigarshouse.com",
    "swisscubancigars.com",
    "ciggarosemporium.com",
}

# 2026-12-08 用户豁免小地区 4 家数量门槛
EXEMPT_SMALL_REGIONS = {"比利时", "荷兰"}


def norm_domain(url: str) -> str:
    p = urllib.parse.urlparse(url if url.startswith("http") else "https://" + url)
    return p.netloc.lower().lstrip("www.")


def check_csv_consistency(sites: List[Dict[str, Any]], csv_path: str, errors: List[str]) -> None:
    """只读检查 sites.csv 与 sites.json 是否完全一致，绝不修改底表文件。"""
    if not os.path.exists(csv_path):
        errors.append("缺少 sites.csv")
        return

    with open(csv_path, "r", encoding="utf-8-sig", newline="") as f:
        reader = csv.DictReader(f)
        csv_fields = list(reader.fieldnames or [])
        csv_rows = list(reader)

    if csv_fields != REQUIRED_FIELDS:
        errors.append(f"sites.csv 列顺序不匹配: {csv_fields}")
    if len(csv_rows) != len(sites):
        errors.append(f"sites.csv 行数({len(csv_rows)})与 sites.json({len(sites)})不一致")
        return

    for idx, (j_row, c_row) in enumerate(zip(sites, csv_rows)):
        for field in REQUIRED_FIELDS:
            if str(j_row.get(field, "")) != str(c_row.get(field, "")):
                errors.append(f"[{j_row.get('id', idx)}] CSV 与 JSON 字段 {field} 不一致")


def main() -> int:
    errors: List[str] = []
    warnings: List[str] = []

    candidates: List[Dict[str, Any]] = []
    if os.path.exists(CANDIDATES_PATH):
        with open(CANDIDATES_PATH, "r", encoding="utf-8") as f:
            candidates = json.load(f)
    else:
        errors.append("缺少 candidates.json")

    sites: List[Dict[str, Any]] = []
    if os.path.exists(SITES_JSON_PATH):
        with open(SITES_JSON_PATH, "r", encoding="utf-8") as f:
            sites = json.load(f)
    else:
        errors.append("缺少 sites.json")

    risk_sites: List[Dict[str, Any]] = []
    if os.path.exists(RISK_SITES_PATH):
        with open(RISK_SITES_PATH, "r", encoding="utf-8") as f:
            risk_sites = json.load(f)

    # 只读校验 CSV 与 JSON 一致性
    if sites:
        check_csv_consistency(sites, SITES_CSV_PATH, errors)

    # 字段与域名校验
    seen_domains = set()
    risk_domains = {norm_domain(r.get("url", "")) for r in risk_sites if r.get("url")}
    risk_domains |= BLACKLIST_DOMAINS

    for idx, s in enumerate(sites):
        for field in REQUIRED_FIELDS:
            val = s.get(field)
            if val is None or str(val).strip() == "":
                errors.append(f"[{s.get('id', idx)}] 字段 {field} 为空")
        if s.get("category") not in VALID_CATEGORIES:
            errors.append(f"[{s.get('id', idx)}] 非法 category: {s.get('category')}")
        if s.get("ships_to_china") not in VALID_CHINA:
            errors.append(f"[{s.get('id', idx)}] 非法 ships_to_china: {s.get('ships_to_china')}")
        dom = norm_domain(s.get("url", ""))
        if not dom:
            errors.append(f"[{s.get('id', idx)}] 无效 url: {s.get('url')}")
        elif dom in seen_domains:
            errors.append(f"重复域名: {dom}")
        else:
            seen_domains.add(dom)
        if dom in risk_domains:
            errors.append(f"风险/黑名单域名混入 sites.json: {dom}")

    # 统计各项数量底线
    cand_count = len(candidates)
    site_count = len(sites)
    china_yes = sum(1 for s in sites if s.get("ships_to_china") == "是")
    china_no = sum(1 for s in sites if s.get("ships_to_china") == "否")
    china_unk = sum(1 for s in sites if s.get("ships_to_china") == "未明确")

    cat_counter = Counter(s.get("category", "") for s in sites)
    reg_counter = Counter(s.get("region", "") for s in sites)

    print("=== 雪茄海淘底表只读校验报告 ===")
    print(f"候选总数: {cand_count} (底线 >= 120) -> {'达标' if cand_count >= 120 else '未达标'}")
    print(f"收录总数: {site_count} (底线 >= 100) -> {'达标' if site_count >= 100 else '未达标'}")
    print(f"直邮中国: 是={china_yes} (底线 >= 40) -> {'达标' if china_yes >= 40 else '未达标'} | 否={china_no} | 未明确={china_unk}")
    print(
        f"雪茄种类: 综合={cat_counter.get('综合', 0)} (>=20), "
        f"古巴={cat_counter.get('古巴', 0)} (>=20), "
        f"非古={cat_counter.get('非古', 0)} (>=20)"
    )
    print("地区分布:")
    low_regions = []
    for reg, cnt in sorted(reg_counter.items(), key=lambda x: (-x[1], x[0])):
        if reg in EXEMPT_SMALL_REGIONS:
            flag = "OK (用户豁免)"
        elif cnt >= 4:
            flag = "OK"
        else:
            flag = "不足4家!"
            low_regions.append((reg, cnt))
        print(f"  - {reg}: {cnt} ({flag})")

    print(f"风险/剔除记录数: {len(risk_sites)}")
    risk_types = Counter(r.get("exclusion_type", "") for r in risk_sites)
    if risk_types:
        print("  剔除分类:", dict(risk_types))

    if cand_count < 120:
        warnings.append(f"候选总数不足120: {cand_count}")
    if site_count < 100:
        warnings.append(f"收录总数不足100: {site_count}")
    if china_yes < 40:
        warnings.append(f"直邮中国不足40: {china_yes}")
    for c in ("综合", "古巴", "非古"):
        if cat_counter.get(c, 0) < 20:
            warnings.append(f"种类 {c} 不足20: {cat_counter.get(c, 0)}")
    for reg, cnt in low_regions:
        warnings.append(f"地区 {reg} 不足4家: {cnt}")

    if errors:
        print("\n[错误]")
        for e in errors:
            print(" -", e)
    if warnings:
        print("\n[未达标项]")
        for w in warnings:
            print(" -", w)
    if not errors and not warnings:
        print("\n全部底线指标与一致性校验通过!")
        return 0
    return 1 if errors else 2


if __name__ == "__main__":
    sys.exit(main())
