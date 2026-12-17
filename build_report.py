# -*- coding: utf-8 -*-
"""Build report-data.js and copy the report/figure into the website folder."""
from pathlib import Path
import json
import shutil
import zipfile

import docx

BASE = Path(__file__).resolve().parent
REPORT_SRC = BASE.parent / "提交文件" / "期末报告.docx"
REPORT_DST = BASE / "期末报告.docx"
FIGURE_DST = BASE / "report-figure1.png"

shutil.copy2(REPORT_SRC, REPORT_DST)
with zipfile.ZipFile(REPORT_SRC) as z:
    FIGURE_DST.write_bytes(z.read("word/media/image4.png"))

d = docx.Document(REPORT_SRC)
tables = []
for table in d.tables:
    rows = []
    for row in table.rows:
        rows.append([cell.text.replace("\n", " ").strip() for cell in row.cells])
    tables.append(rows)

def find_paragraph(text):
    for index, paragraph in enumerate(d.paragraphs):
        if paragraph.text.strip() == text:
            return index
    raise ValueError(f"Paragraph not found: {text}")


def paragraph_text(index):
    return d.paragraphs[index].text.strip()


def note_after(index):
    note = paragraph_text(index + 1)
    if not note.startswith("注："):
        raise ValueError(f"Expected a note after paragraph {index}, got: {note[:40]}")
    return note


t1 = find_paragraph("表1 主要变量的描述性统计")
fig1 = find_paragraph("图1 人工智能发展水平与城市创新的关系")
t2 = find_paragraph("表2 基准回归结果")
t3 = find_paragraph("表3 工具变量回归结果")
t41 = find_paragraph("表4-1 稳健性检验结果（OLS 估计）")
t42 = find_paragraph("表4-2 稳健性检验结果（2SLS 估计）")
t5 = find_paragraph("表5 分组回归结果")
t6 = find_paragraph("表6 调节效应回归结果")

meta = [
    {"type": "table", "title": paragraph_text(t1), "note": "", "rows": tables[0]},
    {"type": "figure", "title": paragraph_text(fig1), "src": "report-figure1.png"},
    {"type": "table", "title": paragraph_text(t2), "note": note_after(t2), "rows": tables[1]},
    {"type": "table", "title": paragraph_text(t3), "note": note_after(t3), "rows": tables[2]},
    {"type": "table", "title": paragraph_text(t41), "note": note_after(t41), "rows": tables[3]},
    {"type": "table", "title": paragraph_text(t42), "note": note_after(t42), "rows": tables[4]},
    {"type": "table", "title": paragraph_text(t5), "note": note_after(t5), "rows": tables[5]},
    {"type": "table", "title": paragraph_text(t6), "note": note_after(t6), "rows": tables[6]},
]

payload = {
    "title": d.paragraphs[0].text.strip(),
    "subtitle": d.paragraphs[1].text.strip(),
    "download": "期末报告.docx",
    "items": meta,
}
(BASE / "report-data.js").write_text(
    "window.REPORT_DATA = " + json.dumps(payload, ensure_ascii=False, allow_nan=False) + ";\n",
    encoding="utf-8",
)
print(f"wrote report-data.js: {len(meta)} items")
