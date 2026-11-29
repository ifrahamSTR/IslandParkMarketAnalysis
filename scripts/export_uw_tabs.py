"""
Export the underwriting tabs of the Island Park underwriting workbook to the CSV form the build reads
(underwriting/source_csv/UW'ing - NNN.csv), the same text a Google Sheets "Download as CSV" gives:
each cell's cached value written with its number format ($ / accounting / % / #,##0).

    python scripts/export_uw_tabs.py            # ../Island Park Underwriting Iqbal.xlsx -> underwriting/source_csv

A tab is exported when its name is a file number (107, 108, ...) or "Copy of NNN" (written as NNN-copy, its own
target). Main_Sheet and the clean data tab are skipped. Values are the workbook's cached results (data_only),
so open and save the workbook in Excel / Sheets after editing it so the formulas are recalculated.
"""
import csv
from decimal import ROUND_HALF_UP, Decimal
import io
import re
import sys
from pathlib import Path

import openpyxl

ROOT = Path(__file__).resolve().parent.parent
XLSX = ROOT.parent / "Island Park Underwriting Iqbal.xlsx"
OUT = ROOT / "underwriting" / "source_csv"


def _q(x, dec):
    """Round half away from zero, as Sheets / Excel display it (Python's own round() is half-to-even)."""
    return Decimal(repr(float(x))).quantize(Decimal(1).scaleb(-dec), rounding=ROUND_HALF_UP)


def _grp(x, dec):
    return f"{abs(_q(x, dec)):,.{dec}f}"


def render(v, fmt):
    if v is None:
        return ""
    if isinstance(v, bool):
        return "TRUE" if v else "FALSE"
    if isinstance(v, str):
        return " " + v + " " if (fmt or "").endswith("_(@_)") else v   # accounting pads text too
    if not isinstance(v, (int, float)):
        return str(v)
    f = fmt or "General"
    if f.startswith("_(") and "#,##0" in f:            # accounting: " $ 30,000 ", " $ (1,234)", " $ -   "
        dec = 2 if "#,##0.00" in f else 0
        if _q(v, dec) == 0:
            return " $ -   " if '"-"??' in f else " $ -   "
        s = _grp(v, dec)
        return f" $ ({s})" if v < 0 else f" $ {s} "
    m = re.fullmatch(r'"\$"#,##0(\.0+)?', f.split(";")[0])
    if m:
        dec = len(m.group(1)) - 1 if m.group(1) else 0
        s = "$" + _grp(v, dec)
        return "-" + s if _q(v, dec) < 0 else s
    m = re.fullmatch(r"0(\.0+)?%", f)
    if m:
        dec = len(m.group(1)) - 1 if m.group(1) else 0
        return f"{_q(v * 100, dec):.{dec}f}%"
    m = re.fullmatch(r"#,##0(\.0+)?", f)
    if m:
        dec = len(m.group(1)) - 1 if m.group(1) else 0
        return ("-" if _q(v, dec) < 0 else "") + _grp(v, dec)
    m = re.fullmatch(r"0(\.0+)?", f)
    if m:
        dec = len(m.group(1)) - 1 if m.group(1) else 0
        return f"{_q(v, dec):.{dec}f}"
    # General
    if float(v).is_integer():
        return str(int(v))
    return repr(round(float(v), 10)).rstrip("0").rstrip(".")


def tab_rows(ws):
    rows = []
    for row in ws.iter_rows():
        rows.append([render(c.value, c.number_format) for c in row])
    while rows and not any(rows[-1]):
        rows.pop()
    width = max((max((i + 1 for i, x in enumerate(r) if x), default=0) for r in rows), default=0)
    width = max(width, 22)   # the sheet's columns A-V, as the Sheets export writes them
    return [(r + [""] * width)[:width] for r in rows]


def export(xlsx=XLSX, out=OUT):
    wb = openpyxl.load_workbook(xlsx, data_only=True)
    out.mkdir(parents=True, exist_ok=True)
    done = []
    for ws in wb.worksheets:
        m = re.fullmatch(r"(Copy of )?(\d{2,4})", ws.title.strip())
        if not m:
            continue
        name = m.group(2) + (" (2)" if m.group(1) else "")   # "Copy of 127" -> "127 (2)": the build names a second file of a number this way
        buf = io.StringIO()
        csv.writer(buf, lineterminator="\r\n").writerows(tab_rows(ws))
        (out / f"UW'ing - {name}.csv").write_text(buf.getvalue(), encoding="utf-8")
        done.append(name)
    return done


if __name__ == "__main__":
    print("exported:", ", ".join(export(Path(sys.argv[1]) if len(sys.argv) > 1 else XLSX)))
