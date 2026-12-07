#!/usr/bin/env python3
"""从只读底表生成静态导航页数据文件 site/data.js。"""

import csv
import json
import os
import sys
import urllib.parse
from collections import Counter
from typing import Any, Dict, List

ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(ROOT_DIR, "data")
SITE_DIR = os.path.join(ROOT_DIR, "site")

SITES_JSON_PATH = os.path.join(DATA_DIR, "sites.json")
SITES_CSV_PATH = os.path.join(DATA_DIR, "sites.csv")
RISK_SITES_PATH = os.path.join(DATA_DIR, "risk_sites.json")
OUTPUT_JS_PATH = os.path.join(SITE_DIR, "data.js")

FIELDS = [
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


def norm_domain(url: str) -> str:
    parsed = urllib.parse.urlparse(url if url.startswith("http") else "https://" + url)
    return parsed.netloc.lower().lstrip("www.")


def main() -> int:
    with open(SITES_JSON_PATH, "r", encoding="utf-8") as f:
        sites: List[Dict[str, Any]] = json.load(f)

    with open(SITES_CSV_PATH, "r", encoding="utf-8-sig", newline="") as f:
        csv_rows = list(csv.DictReader(f))

    with open(RISK_SITES_PATH, "r", encoding="utf-8") as f:
        risk_sites: List[Dict[str, Any]] = json.load(f)

    if len(sites) != len(csv_rows):
        raise ValueError(f"sites.json({len(sites)}) 与 sites.csv({len(csv_rows)}) 行数不一致")

    for idx, (j_row, c_row) in enumerate(zip(sites, csv_rows)):
        for field in FIELDS:
            if str(j_row.get(field, "")) != str(c_row.get(field, "")):
                raise ValueError(f"第 {idx + 1} 行 ({j_row.get('id')}) 字段 {field} 与 CSV 不一致")

    risk_scam = [r for r in risk_sites if r.get("exclusion_type") == "risk_scam"]
    scam_domains = {norm_domain(r.get("url", "")) for r in risk_scam if r.get("url")}

    for s in sites:
        dom = norm_domain(s.get("url", ""))
        if dom in scam_domains:
            raise ValueError(f"高风险欺诈域名混入推荐底表: {dom}")

    excluded_counts = Counter(r.get("exclusion_type", "") for r in risk_sites)
    dates = [str(s.get("verified_date", "")) for s in sites if s.get("verified_date")]
    latest_date = max(dates) if dates else "2026-12-08"

    payload = {
        "meta": {
            "totalSites": len(sites),
            "lastUpdated": latest_date,
            "excludedStats": {
                "risk_scam": excluded_counts.get("risk_scam", 0),
                "dead_or_invalid": excluded_counts.get("dead_or_invalid", 0),
                "blocked_unverified": excluded_counts.get("blocked_unverified", 0),
            },
        },
        "sites": [{field: s.get(field, "") for field in FIELDS} for s in sites],
        "riskScamSites": [
            {
                "name": r.get("name", ""),
                "url": r.get("url", ""),
                "domain": norm_domain(r.get("url", "")),
                "reason": r.get("reason", ""),
                "verified_date": r.get("verified_date", ""),
            }
            for r in risk_scam
        ],
    }

    os.makedirs(SITE_DIR, exist_ok=True)
    with open(OUTPUT_JS_PATH, "w", encoding="utf-8") as f:
        f.write("// 由 scripts/build_site_data.py 从只读底表自动生成，请勿手工修改\n")
        f.write("window.CIGAR_NAV_DATA = ")
        json.dump(payload, f, ensure_ascii=False, indent=2)
        f.write(";\n")

    print(
        f"生成 {OUTPUT_JS_PATH} 成功: sites={len(payload['sites'])}, "
        f"riskScamSites={len(payload['riskScamSites'])}, "
        f"excludedStats={payload['meta']['excludedStats']}"
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
