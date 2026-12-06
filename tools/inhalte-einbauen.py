#!/usr/bin/env python3
"""Geprüfte Lerninhalte (JSON nach docs/INHALTE-FORMAT.md) in index.html einbauen.

    python3 tools/inhalte-einbauen.py inhalte/*.json

Ersetzt den Block zwischen /* INHALTE-START */ und /* INHALTE-ENDE */ im Kern-Skript.
Reihenfolge: nach Qualifikationsbereich (1–8), innerhalb gleich nach Dateiname."""
import json, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
REIHE = ["service", "karosserie", "motor", "antrieb", "elektrik", "fahrwerk", "elektronik", "sicherheit"]

def main(pfade):
    daten = []
    for p in sorted(pfade):
        d = json.loads(pathlib.Path(p).read_text(encoding="utf-8"))
        if d.get("bereich") not in REIHE:
            sys.exit(f"{p}: unbekannter bereich {d.get('bereich')!r}")
        daten.append(d)
    daten.sort(key=lambda d: REIHE.index(d["bereich"]))
    zeilen = []
    for d in daten:
        # „</“ maskieren, damit kein Text das Skript-Element beenden kann
        zeilen.append(json.dumps(d, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/"))
    block = "/* INHALTE-START */\nvar INHALTE = deepFreeze([\n" + ",\n".join(zeilen) + "\n]);\n/* INHALTE-ENDE */"
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    a, e = html.index("/* INHALTE-START */"), html.index("/* INHALTE-ENDE */") + len("/* INHALTE-ENDE */")
    html = html[:a] + block + html[e:]
    (ROOT / "index.html").write_text(html, encoding="utf-8")
    n = sum(len(t["faelle"]) for d in daten for t in d["themen"])
    print(f"{len(daten)} Dateien, {sum(len(d['themen']) for d in daten)} Themen, {n} Fälle, "
          f"{sum(len(d['werte']) for d in daten)} Werte eingebaut")

if __name__ == "__main__":
    main(sys.argv[1:])
