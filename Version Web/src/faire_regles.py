#!/usr/bin/env python3
"""Fabrique ../regles_zh-CN.pdf à partir de regles_zh-CN.md (traduction non officielle des règles anglaises).

Nécessite les modules Python « markdown » et « playwright », un Chromium (variable CHROMIUM au besoin)
et la police Noto Sans CJK SC.
"""
import os
import re
from pathlib import Path

import markdown
from playwright.sync_api import sync_playwright

SRC = Path(__file__).resolve().parent
SORTIE = SRC.parent / "regles_zh-CN.pdf"

STYLE = """
@page { size: A4; margin: 16mm 17mm 18mm; }
body { font-family: "Noto Sans CJK SC", sans-serif; font-size: 10.5pt; line-height: 1.65; color: #1d1d1b; margin: 0; }
h1 { font-size: 19pt; margin: 0 0 10pt; padding-bottom: 6pt; border-bottom: 2.5pt solid #2f7d3a; }
h2 { font-size: 14pt; color: #fff; background: #2f7d3a; padding: 3pt 9pt; border-radius: 4pt; margin: 16pt 0 8pt; }
h3 { font-size: 12pt; color: #2f7d3a; margin: 12pt 0 4pt; }
h4, h5 { font-size: 11pt; margin: 9pt 0 3pt; }
h1, h2, h3, h4, h5 { break-after: avoid; }
p { margin: 5pt 0; }
ul, ol { margin: 4pt 0; padding-left: 17pt; }
li { margin: 2pt 0; break-inside: avoid; }
blockquote { margin: 8pt 0; padding: 5pt 10pt; background: #eef5ee; border-left: 3pt solid #2f7d3a; break-inside: avoid; }
blockquote p { margin: 0; }
table { border-collapse: collapse; margin: 8pt auto; break-inside: avoid; }
th, td { border: .6pt solid #9bb89f; padding: 3pt 12pt; }
th { background: #eef5ee; }
a { color: #1f5f2a; }
"""

PIED = ('<div style="width:100%;text-align:center;font-size:8px;color:#666;font-family:\'Noto Sans CJK SC\'">'
        'Break the Code · 非官方中文译本 · <span class="pageNumber"></span> / <span class="totalPages"></span></div>')


def main():
    corps = markdown.markdown((SRC / "regles_zh-CN.md").read_text(encoding="utf-8"), extensions=["tables"])
    # un retour à la ligne entre deux caractères chinois ne doit pas devenir une espace
    chinois = "[\u3000-\u303f\u4e00-\u9fff\uff00-\uffef“”]"
    corps = re.sub(rf"(?<=[。，、；：？！）”])\n[ \t]*|(?<={chinois})\n[ \t]*(?={chinois}|<a |<strong>)", "", corps)
    page_html = (f'<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8"><title>Break the Code 游戏规则（中文，非官方）'
                 f"</title><style>{STYLE}</style></head><body>{corps}</body></html>")
    with sync_playwright() as p:
        navigateur = p.chromium.launch(executable_path=os.environ.get("CHROMIUM"))
        page = navigateur.new_page()
        page.set_content(page_html, wait_until="load")
        page.pdf(path=str(SORTIE), prefer_css_page_size=True, print_background=True, display_header_footer=True,
                 header_template="<span></span>", footer_template=PIED)
        navigateur.close()
    print(f"{SORTIE.name} : {SORTIE.stat().st_size} octets")


if __name__ == "__main__":
    main()
