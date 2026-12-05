# KFZ-Elektronik Trainer

Installierbare Lern-PWA, die Lehrlinge Schritt für Schritt auf Meisterniveau in KFZ-Elektronik bringen soll.
Jedes Thema hat **Funktion · Aufbau · Fehler**, eine **interaktive Animation** und **Trainingsfälle mit
Messwerten**. Die App ist eine einzige Datei mit Vanilla JS, braucht keinen Build-Schritt und wird über
Cloudflare Pages ausgeliefert. Die Oberfläche ist deutsch.

> Die App ersetzt keine Ausbildung, keine Herstellerunterlagen und keine HV-Qualifikation.

## Themen (Stand)

| Gebiet | Thema | Animation | Trainingsfälle |
|---|---|---|---|
| Grundlagen | Grundstromkreis | Schaltungslabor | 2 |
| Grundlagen | Relais | Schaltungslabor (Steuer- und Laststrom getrennt) | 1 |
| Grundlagen | Klemmenbezeichnungen (DIN 72552 und Praxis) | Zündanlassschalter mit Kl. 30/15/X/50 und Starter | 2 |
| Motoren und Generator | Elektromotoren (Reihenschluss-, Permanentmagnet-, Schritt-, BLDC-, Asynchron- und Synchronmotor) | Fensterheber mit Drehrichtungsumkehr über zwei Relais | 2 |
| Motoren und Generator | Generator (Drehstrom, B6-Gleichrichter, Regler, LIN) | Sternschaltung und B6-Brücke mit leitenden Dioden und Oszillogramm | 4 (Oszillogramm deuten) |

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | die ganze App: `<script id="kern">` enthält FACTS, Engine, Netzlisten und Generator-Modell (ohne DOM), `<script id="ui">` die Oberfläche |
| `manifest.webmanifest` | PWA-Manifest |
| `sw.js` | Service Worker: Precache; Navigation network-first, alles andere cache-first; Update erst nach Bestätigung durch den Nutzer |
| `icons/` | SVG-Quellen sowie PNGs (192, 512, maskable, apple-touch) |
| `_headers` | Cache- und Sicherheits-Header für Cloudflare Pages |
| `tools/test-engine.mjs` | `node --test tools/test-engine.mjs` prüft FACTS, Netzlisten, Engine und Generator-Modell gegen Handrechnung |
| `tools/smoke.cjs` | `node tools/smoke.cjs [--shots <ordner>]` ist der Browser-Rauchtest (Playwright) und prüft auch den Offline-Start |

Nach jeder Änderung an einer gecachten Datei `CACHE` in `sw.js` hochzählen.

## FACTS – zentrale Fachwerte

Alle Fachwerte stehen in `FACTS`. Ein Eintrag besteht aus
`v`/`u` (Wert und Einheit) oder `text`, dazu `t` (Bezeichnung), `s` (Status), `q` (Quelle) und optional `n` (Hinweis).
Texte holen sich Werte mit `fv("pfad")`. Mögliche Status:

- `belegt` – per Websuche bestätigt, Quelle in `q`
- `nominal` – Nennwert, am Fahrzeug messen
- `herstellerabhaengig` – gilt nur nach Herstellerangabe
- `sekundaer` – nur über Sekundärquellen belegt, Normtext nicht eingesehen
- `TODO-PRUEFEN` – offen; wird nicht geraten

Die Seite **Fachwerte** in der App listet jeden Eintrag mit Status und Quelle.
Rechengrößen der Simulation (Bauteilwerte, Diodenmodell, Auslöseregel der Sicherung …) stehen getrennt in `MODELL`
und in den Netzlisten. Sie sind **Rechenbeispiele**, keine Fachwerte.

Klemmen: Die Bezeichnungen nach DIN 72552 und die in der Praxis übliche Relaisbeschriftung sind getrennt
aufgeführt. Nach DIN 72552-2 ist 87 der Eingang am Öffner bzw. Wechsler und 88 der Eingang am Schließer. Auf
üblichen Relais ist 30 der Kontakteingang, 87 der Ausgang des Schließers und 87a der Ausgang des Öffners.
Kl. X ist herstellerabhängig.

## Netzliste (Schaltungs-Engine)

```js
{
  id: "zuendschloss", titel: "…", werte: "rechenbeispiel",
  ansicht: { w: 550, h: 310 },
  plus: "P",                              // Ziel für „Kurzschluss nach Plus“
  knoten:   [ { id, x, y, label?, masse? } ],
  bauteile: [ { id, typ, a, b, label?, kreis?, ...Werte } ],
  leitungen:[ { id, a, b, l, q | R, via?, label?, kreis? } ],
  bedienung:[ { id: "zas", name: "Zündanlassschalter", start: 0,
                stellungen: [ { name: "Start", schalter: { S15: true, SX: false, S50: true } }, … ] } ],
  faelle:   [ { id, titel, symptom, stellung?: { zas: 2 }, fehler: [ { element, typ, pin?, R? } ],
                loesung, erklaerung } ]
}
```

- Typen: `batterie` (a = −, b = +), `widerstand`, `lampe`, `motor` (Ersatzwiderstand; Strom a→b gilt als
  Uhrzeigersinn), `schalter`, `sicherung`, `diode`, `relais_spule`, `relais_kontakt` (schliesser/oeffner) und `leitung`.
- `bedienung` fasst mehrere Schalter zu einem Bedienelement mit festen Stellungen zusammen. Diese Schalter
  lassen sich nicht einzeln schalten. Ein Fall kann mit `stellung` eine Stellung vorgeben.
- Fehler je Element: `unterbrechung`, `uebergang` (pin, R), `masseschluss` (pin), `plusschluss` (pin).
- Lösung: Knotenpotenzialverfahren; Dioden, Relais und Sicherungen werden iterativ gelöst. Gerechnet wird
  Gleichstrom im eingeschwungenen Zustand.
- Multimeter: Spannung mit 10 MΩ Innenwiderstand; Widerstand nur bei abgeklemmter Batterie; Strom in Reihe zum Element.

## Generator-Modell

Ein idealer B6-Gleichrichter ohne Batterie und Last. Alle Spannungen sind Vielfache des Scheitelwerts Û einer
Phasenspannung. B+ ist die größte Phasenspannung über einer intakten Plusdiode, B− die kleinste über einer intakten
Minusdiode. Ist eine Wicklung unterbrochen, fällt ihre Phase für beide Dioden weg.
Kontrollwerte im Test: Minimum 1,5 Û, Maximum √3 Û, Mittelwert 3√3/π Û. Eine unterbrochene Diode ergibt
1 Einbruch je Periode, eine unterbrochene Wicklung 2.
Grenzwerte für die Welligkeit nennt die App nicht, weil sich die Quellen widersprechen (`generator.rippleGrenze`, herstellerabhängig).

## Stand der Arbeitspakete

- [x] **Paket 1** PWA: Manifest, Service Worker (offline), Icons, Fortschritt in localStorage, Export/Import als JSON
- [x] **Paket 2** Engine: Netzliste → SVG → Spannungen und Ströme → Animation; Umschalter technische Stromrichtung /
      Elektronenfluss; Tempo folgt der Stromstärke; vier Fehlerarten je Element; Multimeter (V/Ω/A)
- [x] Klemmenbezeichnungen, Elektromotoren, Generator (Erweiterung)
- [ ] Paket 3–6 sowie die Übernahme der bestehenden Module und der 14 Trainingsfälle aus der bisherigen
      Trainer-`index.html`; diese Datei lag noch nicht vor

## Offene Punkte (TODO-PRUEFEN)

- CAN-High/CAN-Low gegen Masse: als „typisch, am Fahrzeug messen“ markiert. Der Upload eigener Oszi-Bilder kommt mit Paket 4.
- OVE R 19:2024: Wortlaut von HV-1, HV-A und HV-3 aus dem Originaltext übernehmen.
- Reihenfolge der HV-Schütze und Vorladeschwellen: herstellerabhängig.
- Generator: Grenzwert der Restwelligkeit herstellerabhängig.

Deploy: siehe [DEPLOY.md](DEPLOY.md).
