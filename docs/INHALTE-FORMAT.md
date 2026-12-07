# Format und Regeln für Lerninhalte (inhalte/*.json)

Die App bereitet auf die österreichische Kfz-Techniker-Meisterprüfung vor (Meisterprüfungsordnung der Bundesinnung,
Anlage 1, 8 Qualifikationsbereiche). Zielgruppe: Gesellen ohne LAP, die „einer der besten“ werden wollen. Alles muss
durch Verständnis lösbar sein: Ursache → Wirkung erklären, nicht Auswendiglernen.

## Unverhandelbare Regeln
1. **Nur tatsächlich Richtiges.** Jede Fachaussage, jede Zahl, jede Frist, jeder Paragraph wird vor dem Einbau per
   Websuche/WebFetch an einer Primärquelle geprüft: Gesetz/Verordnung im RIS (ris.bka.gv.at, geltende Fassung),
   EUR-Lex, UNECE-Regelungstext, Norm-Herausgeber, AUVA/Arbeitsinspektion/BMK/WKO, Hersteller-Fachunterlagen
   (Bosch, ZF, Schaeffler/LuK, Continental, Hella, Osram, Mahle …), Fachbücher/Hochschulskripten.
   Foren, Werbeblogs, KI-Seiten zählen nicht als Beleg.
2. **Keine erfundenen Herstellerangaben.** Herstellerabhängige Werte (Drehmomente, Füllmengen, Wartungsintervalle,
   Aushärtezeiten …) nicht als Zahl nennen, sondern sagen: „nach Herstellervorgabe“.
3. **Rechenbeispiele** (selbst gewählte Zahlen) stehen ausdrücklich als „Rechenbeispiel“ oder „Beispielwerte“ im Text.
4. **Österreich-Recht**: Fundstelle mit Paragraph und Gesetz (z. B. „§ 57a Abs. 3 KFG 1967“); nur was du im RIS
   gelesen hast. Wenn etwas nicht prüfbar ist: weglassen. Keine Platzhalter, kein „TODO“.
5. Deutsch (österreichische Begriffe wo üblich, z. B. „Begutachtung“, „Pickerl“ nur erklärend), klar, für
   Nicht-Akademiker verständlich, Fachbegriffe beim ersten Auftreten erklären.
6. Kein HV-Arbeitsschritt ohne Hinweis „nur mit Qualifikation und nach Herstellervorgabe“.

## Ablauf
1. Datei nach diesem Format anlegen (eine Datei je Bereich oder Thema, `inhalte/<name>.json`).
2. Formprüfung: `node tools/inhalt-pruefen.mjs inhalte/<name>.json` (alle Formfehler beheben).
3. Unabhängige Gegenprüfung: jedes Zitat an der Quelle, jeder Fall auf genau eine richtige Lösung.
4. Einbauen: `python3 tools/inhalte-einbauen.py inhalte/*.json` (ersetzt den Block INHALTE im Kern von index.html).
5. `node --test tools/test-engine.mjs` und `node tools/smoke.cjs`.

Ein Thema kann mit `"bereich": "<id>"` einem anderen Qualifikationsbereich zugeordnet werden als die Datei.
Ein Thema, das Hochvolt-Systeme behandelt (Text enthält „HV“ oder „Hochvolt“), trägt `"hv": true`; die App zeigt dann
den HV-Sicherheitshinweis oben auf der Themen- und jeder Fallseite.
Ein Thema kann mit `"animation": "<name>"` ein Labor aus dem Kern zeigen (Reiter „Labor“), z. B. `"vorladung"`; der Name muss
in `LABORE` in index.html stehen (der Rauchtest öffnet jedes Labor).

```json
{
  "bereich": "fahrwerk",
  "quellen": {
    "kfg57a": "KFG 1967 § 57a (Wiederkehrende Begutachtung), RIS, Fassung vom 06.12.2026: https://www.ris.bka.gv.at/...",
    "bosch-bremse": "Bosch, Kraftfahrtechnisches Taschenbuch, 30. Aufl., Kapitel Bremsanlagen (Sekundär: Inhaltsangabe) : https://..."
  },
  "werte": [
    { "key": "pickerlErst", "t": "Begutachtung Pkw: erste Frist", "v": 3, "u": "Jahre", "text": null,
      "s": "belegt", "q": "kfg57a", "zitat": "wörtliches Zitat der Stelle", "n": "optionale Anmerkung" },
    { "key": "dotSiede", "t": "…", "v": null, "u": null, "text": "Aussage als Text, wenn keine einzelne Zahl",
      "s": "belegt", "q": "…", "zitat": "…" }
  ],
  "themen": [
    {
      "id": "bremse-hydraulik", "titel": "Hydraulische Bremsanlage", "gebiet": "Fahrwerk",
      "quellen": ["bosch-bremse", "kfg57a"],
      "funktion": "<p>HTML …</p>",
      "aufbau": "<h3>…</h3><p>…</p>",
      "fehler": "<dl><dt>Symptom</dt><dd>Ursache und Prüfung</dd></dl>",
      "faelle": [ … siehe unten, mindestens 8 je Thema … ]
    }
  ]
}
```
- `s` (Status): "belegt" (Primärtext selbst gelesen), "sekundaer" (nur Sekundärquelle), "herstellerabhaengig".
- `werte`: JEDE Zahl/Frist/Grenze, die in Texten oder Fällen vorkommt und kein Rechenbeispiel ist, steht hier mit Quelle.
- Erlaubte HTML-Tags in Texten: p, b, i, ul, ol, li, h3, dl, dt, dd, br, table class='tab', thead, tbody, tr, th, td.
  Keine Links, keine Attribute außer class='tab'. Apostroph ' im Text vermeiden (wird als Attributzeichen benutzt) –
  typografische Anführungszeichen „…“ verwenden.
- `funktion`: Wozu, physikalisch/technisches Prinzip, Rechtsrahmen. `aufbau`: Bauteile, Varianten, Abläufe, Tabellen.
  `fehler`: typische Fehlerbilder mit Ursache und systematischer Prüfung (Diagnosestrategie!). Jeweils 150–450 Wörter.

## Fälle (Aufgaben) – drei Typen, Felder genau so
Gemeinsam: `id` (eindeutig, Präfix je Thema, z. B. "bh-1"), `titel` (neutral, verrät die Lösung NICHT), `typ`,
`stufe` (1 = Grundwissen, 2 = Anwenden/Diagnose, 3 = Meister: Abwägen, Recht, Planung), `symptom` (Aufgabentext,
Kundenbeanstandung oder Situation; Messwerte/Beobachtungen hier nennen), `erklaerung` (warum die Lösung stimmt, mit
Begründung und ggf. Fundstelle; 2–5 Sätze).

1. `"typ": "auswahl"` – `antworten`: 4 Objekte `{ "id", "text", "warum" }`, `loesung`: id der richtigen.
   - `warum` bei JEDER falschen Antwort: 1 Satz, welcher Denkfehler dahinter steckt und warum es nicht stimmt.
     Bei der richtigen Antwort `warum` weglassen.
   - Falsche Antworten = typische Denkfehler, plausibel, ähnlich lang. Die richtige Antwort darf NICHT die längste
     sein (höchstens 1,1 × die längste falsche) und sich nicht durch Wortwahl verraten („immer“, „nie“ nur, wenn fachlich
     korrekt in beiden Richtungen).
2. `"typ": "zahl"` – freie Zahleneingabe. `einheit` (z. B. "€", "mm", "%", "Nm", "km/h"), `wert` (exakte Lösung als
   Zahl), optional `toleranz` (relativ, Standard 0.02), `fehlbilder`: 1–3 Objekte `{ "wert": Zahl, "warum": "…" }`
   = typische falsche Ergebnisse (z. B. Prozentsatz falsch angewandt, Einheit vergessen) mit Erklärung.
   Der `symptom`-Text enthält alle Angaben, kennzeichnet sie als Rechenbeispiel und sagt, worauf gerundet werden soll.
   `erklaerung` = vollständiger Rechenweg mit Zwischenergebnissen.
3. `"typ": "reihenfolge"` – `schritte`: 4–7 Objekte `{ "id", "text" }` IN DER RICHTIGEN REIHENFOLGE (die App mischt).
   Nur verwenden, wenn die Reihenfolge fachlich zwingend ist (Sicherheitsregeln, Diagnoseablauf, Arbeitsablauf nach
   Quelle). `erklaerung` begründet die Reihenfolge.

Mischung je Thema (mind. 8 Fälle): ≥ 4 auswahl (davon ≥ 2 Diagnose/Fehlersuche: „Welche Ursache / was prüfst du als
Nächstes?“ mit konkreten Beobachtungen), ≥ 1 reihenfolge, ≥ 1 zahl, wenn das Thema Rechnen hergibt
(Kalkulation, Übersetzung, Bremsabbremsung, Reifenbezeichnung, Prozent …). Mindestens 2 Fälle stufe 3.
Typische Meisterprüfungsfragen (Fachgespräch Modul 2, schriftlich Modul 3) abdecken: Kunde informieren, Recht anwenden,
Diagnose begründen, Arbeit planen.

## Optionale Zusatzfelder je Thema (Paket P16)

```json
"offen": [ { "id": "<präfix>-o1", "stufe": 3, "frage": "Offene Prüfungsfrage …",
             "erwartung": ["Erwartungspunkt 1", "Erwartungspunkt 2", "Erwartungspunkt 3"] } ],
"begriffe": [ { "wort": "Tiefbettfelge", "kurz": "Erklärung in einem Satz" } ],
"formeln":  [ { "name": "…", "formel": "F = m · a", "einheiten": "F in N, m in kg, a in m/s²",
                "beispiel": "Rechenbeispiel: …" } ]
```
- `offen`: id im Muster `<präfix>-oN` (Präfix der Fall-IDs des Themas), `stufe` 2 oder 3, 3 bis 7 Erwartungspunkte. Jeder
  Punkt ist eine prüfbare Aussage; Zahlen darin stehen in `werte` oder sind als Rechenbeispiel gekennzeichnet.
- `begriffe`: Wort nur einmal je Thema; erscheinen im Glossar und in der Suche.
- `formeln`: `beispiel` beginnt mit „Rechenbeispiel“; erscheinen in der Formelsammlung.
- In allen drei Feldern kein Apostroph '. Die Formprüfung (`tools/inhalt-pruefen.mjs`) prüft das.

## Lange Prüfungsfälle (optional: `langfaelle`)
Eine Datei darf neben `themen` ein Feld `langfaelle` haben (derzeit `inhalte/langfaelle.json`). Ein langer Fall ist ein
Kundenauftrag über mehrere Schritte wie in Modul 3:
- `id` mit Präfix `lf-`, `titel`, `gegenstand` (`m3ft`, `m3pz`, `m3fk` oder `m3sk`), `stufe`, `themen` (vorhandene
  Themen-IDs), optional `"hv": true` (dann muss die `ausgangslage` „Qualifikation“ nennen; die App zeigt den
  Sicherheitshinweis oben).
- `ausgangslage`: Kunde, Fahrzeug, Beanstandung; Messwerte als Rechenbeispiel kennzeichnen.
- `schritte`: 4–7 Fälle im Format oben, zusätzlich `phase` (Annahme, Kunde, Messung, Diagnose, Befund, Bewertung,
  Kalkulation, Kostenvoranschlag, Recht) und `belege`: Liste von FACTS-Schlüsseln `"gruppe.key"` (z. B.
  `"bereich_service.ust"`, `"hv.cpTastgrad"`), auf denen der Schritt beruht. Ein Test verlangt, dass jeder Schlüssel
  existiert. Schritte, die nur auf Thementexten beruhen, haben `"belege": []`.
- Keine neuen Fachaussagen in Langfällen: Werte und Regeln kommen aus `werte` oder aus geprüften Thementexten.

## Selbstkontrolle (vor dem Abliefern)
- Jede Zahl in Texten und Fällen steht in `werte` (mit Quelle) oder ist als Rechenbeispiel gekennzeichnet.
- Jede `zahl`-Lösung nachgerechnet (mit node), Rundung passt zur Toleranz.
- Kein Fall hat zwei vertretbar richtige Antworten.
- Prüfskript ohne Fehler.
- Am Ende kurzer Bericht (Antwort an den Auftraggeber): Themen, Anzahl Fälle, unsichere Stellen, die du weggelassen hast.
