"""Preserve informational sections from the original research dossier as playable sector briefings."""
from pathlib import Path
import json,re
base=Path(__file__).resolve().parents[1]
html=(base/"research.html").read_text()
sections={}
for section in ("technology","agencies","xkeyscore","industry","neo4j","evidence","sources"):
    match=re.search(r'<section\b[^>]*\bid="'+section+r'"[^>]*>(.*?)</section>',html,re.S)
    assert match,section
    text=match.group(1)
    # Existing dynamic widgets are replaced by the game's unified directory and live evidence record panels.
    text=re.sub(r'<div class="[^"]*" id="(?:agency-cards|companies|source-list)"></div>','',text)
    text=re.sub(r'<div class="toolbar">.*?(?=<div id="companies"|<div class="source-list"|<div class="section-sub"|$)','',text,flags=re.S)
    # Imported gallery is displayed as the game's dedicated hotspot explorer; keep original complete gallery in research.html.
    if section=="evidence": text=text.split('<div class="section-sub"><h3>Original reference artwork')[0]
    text=re.sub(r'href="#(source-[^"]+)"',r'href="research.html#\1"',text)
    sections[section]=text.strip()
(base/"game"/"briefs.js").write_text("window.ORBIT_BRIEFS="+json.dumps(sections,ensure_ascii=False)+";\n")
