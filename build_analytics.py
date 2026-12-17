# -*- coding: utf-8 -*-
"""Build analytics-data.js from the raw AI and patent datasets."""
from pathlib import Path
import json

import pandas as pd

BASE = Path(__file__).resolve().parent
AI_PATH = BASE.parent / "人工智能水平.dta"
PATENT_PATH = BASE.parent / "中国地级市专利申请与授权数据1985-2025.xlsx"

ai = pd.read_stata(AI_PATH, convert_categoricals=False)
ai = ai.rename(
    columns={
        "行政区划代码": "citycd",
        "年份": "year",
        "地区": "city",
        "所属省份": "prov_ai",
        "人工智能企业存量": "ai_stock",
        "人工智能水平": "ai_level",
    }
)
ai = ai[(ai["year"] >= 2000) & (ai["year"] <= 2023)].copy()
ai["citycd"] = ai["citycd"].astype(int)
ai["year"] = ai["year"].astype(int)
ai["ai_stock"] = ai["ai_stock"].round().astype("Int64")
ai = ai[["citycd", "year", "city", "prov_ai", "ai_stock", "ai_level"]]
ai = ai.drop_duplicates(["citycd", "year"], keep="last")

pat = pd.read_excel(PATENT_PATH, sheet_name="地级市专利")
pat = pat.rename(
    columns={
        "地级市代码": "citycd",
        "年份": "year",
        "地级市名称": "city",
        "所属省份": "prov_patent",
        "申请总量": "patent_apply",
        "授权总量": "patent_grant",
        "发明申请": "patent_invention_apply",
        "实用新型申请": "patent_utility_apply",
        "外观申请": "patent_design_apply",
        "发明授权": "patent_invention_grant",
        "实用新型授权": "patent_utility_grant",
        "外观授权": "patent_design_grant",
    }
)
pat = pat[(pat["year"] >= 2000) & (pat["year"] <= 2025)].copy()
pat["citycd"] = pat["citycd"].astype(int)
pat["year"] = pat["year"].astype(int)
for column in [
    "patent_apply",
    "patent_grant",
    "patent_invention_grant",
    "patent_utility_grant",
    "patent_design_grant",
]:
    pat[column] = pat[column].round().astype("Int64")
pat = pat[
    [
        "citycd",
        "year",
        "city",
        "prov_patent",
        "patent_apply",
        "patent_grant",
        "patent_invention_grant",
        "patent_utility_grant",
        "patent_design_grant",
    ]
]
pat = pat.drop_duplicates(["citycd", "year"], keep="last")

city_ai = ai[["citycd", "city", "prov_ai"]].drop_duplicates("citycd")
city_pat = pat[["citycd", "city", "prov_patent"]].drop_duplicates("citycd")
city_info = city_ai.merge(city_pat, on="citycd", how="outer", suffixes=("_ai", "_pat"))
city_info["city"] = city_info["city_ai"].fillna(city_info["city_pat"])
city_info["prov"] = city_info["prov_ai"].fillna(city_info["prov_patent"])
city_info = city_info[["citycd", "city", "prov"]].sort_values(["prov", "city"]).reset_index(drop=True)

full = pd.MultiIndex.from_product(
    [city_info["citycd"].tolist(), list(range(2000, 2026))],
    names=["citycd", "year"],
).to_frame(index=False)
full = full.merge(city_info, on="citycd", how="left")
full = full.merge(ai.drop(columns=["city", "prov_ai"]), on=["citycd", "year"], how="left")
full = full.merge(pat.drop(columns=["city", "prov_patent"]), on=["citycd", "year"], how="left")
full = full.sort_values(["citycd", "year"]).reset_index(drop=True)

rows = json.loads(full.to_json(orient="records", force_ascii=False, double_precision=15))
cities = [
    {"citycd": int(row["citycd"]), "city": row["city"], "prov": row["prov"]}
    for row in city_info.to_dict(orient="records")
]
meta = {
    "source_ai": "人工智能水平.dta",
    "source_patent": "中国地级市专利申请与授权数据1985-2025.xlsx",
    "year_min": 2000,
    "year_max": 2025,
    "ai_year_min": int(ai["year"].min()),
    "ai_year_max": int(ai["year"].max()),
    "patent_year_min": int(pat["year"].min()),
    "patent_year_max": int(pat["year"].max()),
    "rows": len(rows),
    "cities": len(cities),
    "ai_cities": int(ai["citycd"].nunique()),
    "patent_cities": int(pat["citycd"].nunique()),
    "ai_cities_in_patent": int(len(set(ai["citycd"]) & set(pat["citycd"]))),
    "ai_cities_not_in_patent": int(len(set(ai["citycd"]) - set(pat["citycd"]))),
}
payload = {"meta": meta, "cities": cities, "rows": rows}
(BASE / "analytics-data.js").write_text(
    "window.ANALYTICS = " + json.dumps(payload, ensure_ascii=False, allow_nan=False) + ";\n",
    encoding="utf-8",
)
print(json.dumps(meta, ensure_ascii=False, indent=2))
