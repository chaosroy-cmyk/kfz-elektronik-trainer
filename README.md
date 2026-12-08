# KFZ-Meister Trainer

Installierbare Lern-PWA für die **Meisterprüfung Kraftfahrzeugtechnik in Österreich**. Sie begann als KFZ-Elektronik-Trainer
und wird nach dem Plan in [docs/MEISTERPRUEFUNG-AT.md](docs/MEISTERPRUEFUNG-AT.md) zur Meister-App ausgebaut. Die Themen sind
nach den acht Qualifikationsbereichen der Meisterprüfungsordnung (Anlage 1) geordnet.
Jedes Thema hat **Funktion · Aufbau · Fehler**, eine **interaktive Animation** und **Trainingsfälle mit
Messwerten**. Die App ist eine einzige Datei mit Vanilla JS, braucht keinen Build-Schritt und wird über
GitHub Pages ausgeliefert: **https://chaosroy-cmyk.github.io/kfz-elektronik-trainer/** (am Handy öffnen und
„Zum Startbildschirm hinzufügen“). Die Oberfläche ist deutsch.

> Die App ersetzt keine Ausbildung, keine Herstellerunterlagen und keine HV-Qualifikation.

## Themen (Stand)

| Gebiet | Thema | Animation | Trainingsfälle |
|---|---|---|---|
| Grundlagen | Grundstromkreis | Schaltungslabor | 2 |
| Grundlagen | Reihen- und Parallelschaltung | Schaltungslabor, Umschalter Reihe/Parallel | 3 |
| Grundlagen | Diode und Freilaufdiode | Schaltungslabor (Durchlass/Sperr, Relais mit Freilaufdiode) und Abschaltvorgang mit/ohne Diode | 2 |
| Grundlagen | Relais | Schaltungslabor (Steuer- und Laststrom getrennt) | 1 |
| Grundlagen | Klemmenbezeichnungen (DIN 72552 und Praxis) | Zündanlassschalter mit Kl. 30/15/X/50 und Starter | 2 |
| Grundlagen | Rechentraining | Zufallsaufgaben mit eigener Eingabe (Ohm, Leistung, Reihe/Parallel, Leitung, LED, RC, MOSFET), Lösungsweg | 4 |
| Grundlagen | LED und Z-Diode | LED-Vorwiderstand mit E12-Normwert, verpolte LED; Z-Dioden-Stabilisierung mit Kennlinie U_A(U_E) | 4 |
| Grundlagen | Kondensator und RC-Glied | Lade-/Entladekurve mit Zeitkonstante, Cursor und Abspielen | 4 |
| Grundlagen | Spule und Induktion | Einschaltstrom, Spulenspannung und Energie mit Zeitkonstante | 4 |
| Grundlagen | Transistor und MOSFET als Schalter | Low-Side-Schalter mit NPN (Basisstrom, Übersteuerung) oder N-Kanal-MOSFET (U_GS, RDS(on)); High-Side-Schalter mit PNP oder P-Kanal-MOSFET über Pegelwandler; Verlustleistung | 9 |
| Grundlagen | Oszilloskop-Grundlagen | virtuelles Oszilloskop: V/div, s/div, Triggerpegel und -flanke, AC/DC, Tastkopf 1:1/10:1, Auswertung | 4 |
| Sensoren und Aktoren | Sensoren (NTC, Induktivgeber, Hallgeber, Lambdasonde) | Kennlinien, Geberrad 60 − 2 mit Oszillogramm | 4 (Signal deuten) |
| Sensoren und Aktoren | Aktoren mit PWM | Tastverhältnis, Messpunkt masse-/plusseitig, Multimeter-Mittelwert | 3 (Signal deuten) |
| Sensoren und Aktoren | Elektromotoren (Reihenschluss-, Permanentmagnet-, Schritt-, BLDC-, Asynchron- und Synchronmotor) | Fensterheber mit Drehrichtungsumkehr über zwei Relais | 2 |
| Lade- und Startsystem | Starterbatterie | Ruhespannung → Ladezustand nach Tabelle (konventionell/AGM), Messzeitpunkt, kurzgeschlossene Zelle | 5 |
| Lade- und Startsystem | Generator (Drehstrom, B6-Gleichrichter, Regler, LIN) | Sternschaltung und B6-Brücke mit leitenden Dioden und Oszillogramm | 4 (Oszillogramm deuten) |
| Lade- und Startsystem | Ladesystem | Schaltungslabor mit Ladekontrollleuchte, B+ und Masse | 3 |
| Lade- und Startsystem | Startsystem | Schaltungslabor mit Magnetschalter und Hauptstromkreis | 3 |
| Bordnetz und Messen | Ruhestrommessung | Sicherungskasten, Einschlafzeit, Amperemeter/Stromzange, Eingrenzen durch Ziehen, Standzeit | 4 |
| Bordnetz und Messen | Spannungsfallmessung | Starter- und Generatorkreis unter Last, Messspitzen frei wählbar, HELLA-Beispielgrenzwerte | 5 |
| Bordnetz und Messen | Leitungen und Sicherungen | Leitungsrechner (R, ΔU, P, Dauerstrom), Farbcode der Flachstecksicherungen | 5 |
| Bussysteme | CAN-Bus: Rahmen und Arbitrierung | Arbitrierung zweier Sender Bit für Bit, Datenrahmen mit CRC-15 und Bitstuffing, Widerstandsmessung; eigene Oszi-Referenzbilder | 4 |
| Bussysteme | LIN-Bus | Kopf (Break, Sync, PID) und Antwort (Daten, Prüfsumme) als Pegelverlauf, Fehler einbaubar; eigene Oszi-Referenzbilder | 4 |
| Bussysteme | FlexRay | Kommunikationszyklus mit statischem und dynamischem Segment (Minislots), Symbolfenster, NIT; Pegel BP/BM | 2 |
| Bussysteme | CAN FD, CAN XL und Automotive Ethernet | DLC-Codierung, Nutzdaten und Datenraten im Vergleich, Topologie Punkt-zu-Punkt / Multidrop | 3 |
| Hochvolt | Freischalten | geführte Schrittfolge nach den Sicherheitsregeln mit Fehlgriffen und Erklärung | 3 |
| Hochvolt | Isolationsmessung | Isolationswiderstand am HV-Verteiler, Fehlersuche durch Abstecken an Komponente oder Verteiler | 3 |
| Hochvolt | Potenzialausgleich | Zwei- und Vierleitermessung (Kelvin) an den HV-Gehäusen, Grenzwert 0,1 Ω bei 0,2 A | 3 |
| Hochvolt | Pilotlinie (HVIL) | Schleife durch Stecker und Deckel, Freigabe ja/nein, Durchgangsprüfung zwischen Messpunkten | 3 |

Jede Hochvolt-Seite (Thema, Fall, Startseite) zeigt oben den Sicherheitshinweis: „Die App ersetzt keine HV-Ausbildung.
Arbeiten nur mit Qualifikation und nach Herstellervorgabe.“

## Dateien

| Datei | Zweck |
|---|---|
| `index.html` | die ganze App: `<script id="kern">` enthält FACTS, Engine, Netzlisten, Generator-, Freilauf-, Sensor-, PWM-, Bus-, Hochvolt-, Bordnetz- und Grundlagenmodelle sowie das Lernsystem (ohne DOM), `<script id="ui">` die Oberfläche |
| `manifest.webmanifest` | PWA-Manifest |
| `sw.js` | Service Worker: Precache; Navigation network-first, alles andere cache-first; Update erst nach Bestätigung durch den Nutzer |
| `icons/` | SVG-Quellen sowie PNGs (192, 512, maskable, apple-touch) |
| `_headers` | Cache- und Sicherheits-Header für Cloudflare Pages (von GitHub Pages nicht ausgewertet) |
| `tools/test-engine.mjs` | `node --test tools/test-engine.mjs` prüft FACTS, Netzlisten, Fälle, Engine und alle Rechenmodelle gegen Handrechnung |
| `inhalte/*.json` | geprüfte Lerninhalte je Qualifikationsbereich (Themen, Fälle, Fachwerte mit Quelle und Zitat); `inhalte/langfaelle.json` enthält die langen Prüfungsfälle Modul 3 |
| `tools/inhalte-einbauen.py`, `tools/inhalt-pruefen.mjs` | Lerninhalte in `index.html` einbauen bzw. ihre Form prüfen |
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
- Fehler je Element: `unterbrechung`, `uebergang` (pin, R), `masseschluss` (pin), `plusschluss` (pin); bei Widerstand,
  Lampe, Motor, Diode und Relaisspule zusätzlich `kurzschluss` (Bauteil überbrückt, z. B. durchlegierte Diode).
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

## Rechenmodelle Paket 3 (Rechenbeispiele, schematisch)

Alle Zahlen dieser Modelle sind Rechenbeispiele. Belegte Fachaussagen stehen in `FACTS.sensor`, `FACTS.aktor` und `FACTS.diode`.

- **Freilauf**: Spule 12 V, 80 Ω, 0,1 H. Ohne Diode klingt der Strom über einen angenommenen Parallelwiderstand von 8 kΩ
  (Isolation, Schaltstrecke) ab: Spitze −I0·Rp = −1200 V. Das liegt im Bereich 1.000–1.500 V nach TE. Mit Diode bleibt
  die Spannung bei −0,7 V und das Relais fällt später ab (1,54 ms statt 17 µs, nur elektrisch).
- **NTC**: B-Modell mit R25 = 2,5 kΩ und B = 3950 K, also R(80 °C) ≈ 300 Ω. Spannungsteiler 5 V über 2,5 kΩ.
  Unterbrechung → Referenzspannung, Masseschluss → 0 V.
- **Geberrad 60 − 2**: Induktivgeber als Sinus je Zahn. Die Amplitude wächst mit der Drehzahl und fällt bei
  größerem Luftspalt; in der Lücke zeigt das Modell 0 V (schematisch). Hallgeber als Rechteck 0/5 V.
- **Lambdasonde**: Sprungsonde als Kennlinie 0,1…0,9 V mit 450 mV bei λ = 1 (Bosch LSF-4.2). Breitbandsonde:
  Pumpstrom 3,7·(1 − 1/λ) mA, also 0 bei λ = 1, fett negativ, mager positiv. Nach Bosch ist er nur über OBD messbar.
- **PWM**: ohmscher Aktor, 12,6 V, 6 Ω. Mittelwert Ub·D. An der masseseitigen Steuerleitung zeigt das Multimeter Ub·(1 − D).
- **Ladesystem**: Generator als geregelte Quelle 14,4 V, ohne Selbsterregung. **Startsystem**: Starter als Ersatzwiderstand ohne Gegen-EMK
  (Blockierstrom, daher obere Abschätzung).

## Busmodelle Paket 4

- **CAN**: Datenrahmen im Standardformat bitgenau (SOF, 11-Bit-Identifier, RTR, IDE, r0, DLC, Daten, CRC-15, Delimiter,
  ACK, EOF). Die CRC wird mit dem Schieberegister nach Bosch CAN 2.0 berechnet (Polynom 0x4599). Der Test prüft sie gegen
  den Prüfwert 0x059E für „123456789“ und gegen eine unabhängige Polynomdivision. Bitstuffing gilt von SOF bis Ende CRC.
  Die Arbitrierung ist ein Wired-AND zweier gestopfter Bitströme. Die Pegel sind Nennwerte (`FACTS.can.hs`).
- **LIN**: Break mit 13 Bit, Delimiter, Sync 0x55, PID mit Paritätsbits, Daten und Prüfsumme (klassisch/erweitert,
  IDs 60–63 immer klassisch). Byte-Felder mit Start- und Stoppbit, niederwertigstes Bit zuerst. Pegel schematisch 12 V / 0 V.
  Testwerte: PID(0x3C) = 0x3C, PID(0x3D) = 0x7D.
- **FlexRay**: Zyklus schematisch und nicht maßstäblich. Das dynamische Segment vergibt Minislots nach Frame-ID; eine Sendung,
  die nicht mehr hineinpasst, wartet auf den nächsten Zyklus.
- **Eigene Oszi-Bilder**: Sie werden in IndexedDB gespeichert, nur auf dem Gerät und nicht im JSON-Export.

## Hochvolt-Modelle Paket 5 (Rechenbeispiele, schematisch)

Grenzwerte stammen aus `FACTS.hv` (UN R100: 100 Ω/V bzw. 500 Ω/V, Potenzialausgleich < 0,1 Ω bei ≥ 0,2 A). Alle
Bauteilwerte in `HV_MODELL` sind Rechenbeispiele, keine Herstellerangaben.

- **Isolation**: Beispielarchitektur mit fünf Zweigen (Pulswechselrichter mit E-Maschine, DC/DC-Wandler, Klimakompressor,
  PTC-Heizer, Bordladegerät). Jeder Zweig besteht aus Leitung (500 MΩ) und Komponente (100 MΩ), dazu kommt der Verteiler (1 GΩ),
  alle parallel. Intakt ergibt das 16,39 MΩ. Ein Fehler (30 kΩ) liegt unter dem Mindestwert von 40 kΩ (400 V × 100 Ω/V,
  Nennspannung als Rechenbeispiel). Absteckbar ist an der Komponente (Leitung bleibt) oder am Verteiler. Beide HV-Pole sind zusammengefasst.
- **Potenzialausgleich**: Gehäusewiderstände 12–31 mΩ, Fehler 350 mΩ. Die Zweileitermessung addiert 120 mΩ Messleitungen,
  die Vierleitermessung nicht. Angezeigt wird zusätzlich U = I · R bei 0,2 A.
- **Pilotlinie**: Reihenschaltung von sechs Kontakten mit den Messpunkten P0–P6. Durchgang besteht nur, wenn zwischen
  zwei Punkten kein Kontakt offen ist. Die Reaktion des Fahrzeugs ist herstellerabhängig.
- **Freischalten**: Die Schritte tragen Vorbedingungen (`nach`) statt einer starren Reihenfolge. Sichern und Wartezeit dürfen in
  beliebiger Folge kommen; „Spannungsfreiheit feststellen“ muss unmittelbar auf den Prüfertest folgen und der zweite Test
  unmittelbar auf die Messung. Drei typische Fehlgriffe werden mit Begründung abgelehnt: berührungsloser Prüfer,
  HV-Batterie kurzschließen und erden, Isolationsmessung vor dem Freischalten.
- Nicht belegt und deshalb nur als herstellerabhängig geführt: Wartezeit nach dem Freischalten, Messstellen, Prüfspannung
  der Isolationsmessung, Ansprechwert des Isolationswächters, Reaktion bei unterbrochener Pilotlinie.

## Lernsystem Paket 6

- **Lernkartei (Leitner-Prinzip)**: Jeder Trainingsfall ist eine Karte. Richtig → ein Fach weiter (höchstens Fach 5),
  falsch → zurück in Fach 1. Wieder fällig nach sofort / 1 / 3 / 7 / 14 Tagen (Fach 1–5). Diese Abstände legt das
  Leitner-Prinzip nicht fest. Sie sind **Lernparameter** der App (`LERNEN` im Kern), keine Fachwerte. Eine Wiederholungssitzung
  bringt alle fälligen Fälle (Fach 1 zuerst) und höchstens 5 neue. Ein in der Sitzung falsch beantworteter Fall kommt am Ende
  noch einmal. Training, Wiederholung und Prüfung schreiben alle in dieselbe Kartei.
- **Prüfungsmodus**: 10, 20 oder 30 Fälle, Zeitlimit 10–30 Minuten, Themengebiete wählbar. Die Fälle werden reihum aus den
  Gebieten gezogen, damit jedes Gebiet vorkommt (reproduzierbarer Zufall, mulberry32). Lösungen erscheinen erst nach der
  Abgabe. Bei Zeitablauf wird automatisch abgegeben, offene Fragen zählen als falsch und kommen in Fach 1. Eine laufende Prüfung
  übersteht ein Neuladen (sessionStorage). Bestanden/nicht bestanden zeigt die App bewusst nicht an, weil es keine
  einheitliche Grenze gibt. Es gibt nur Punkte und Anteil.
- **Auswertung nach Themengebiet** (Fortschritt): gelöst (letzter Versuch richtig), Trefferquote über alle Versuche mit Anzahl der
  Versuche, sicher (Fach 4–5), fällig, dazu der Verlauf der Prüfungen (die letzten 50 werden gespeichert) und eine Empfehlung,
  welches Gebiet am meisten Übung braucht (ab 3 Versuchen). Ohne Versuche steht dort „noch keine Versuche“ statt 0 %.
- Fortschrittsdatei: neue Felder `sr` und `pruefungen`, die beim Import geprüft werden. Ältere Dateien ohne diese Felder lassen sich weiter importieren.

## Meisterprüfung Paket M0

- **Gliederung**: `MEISTER_BEREICHE` (Kern) enthält die acht Qualifikationsbereiche der Anlage 1 mit einem Auszug der verlangten
  Kenntnisse und ordnet jedem App-Thema genau einen Bereich zu. Die Zuordnung ist eine didaktische Entscheidung der App, keine
  Vorgabe der Verordnung. Bereiche ohne Inhalte zeigen das geplante Paket.
- **Seite „Meister“** (`#/meister`, `#/meister/<bereich>`): Module und Gegenstände mit Form und Zeit (`FACTS.meister`),
  Ausgangslage mit Anrechnung nach § 3 Abs. 5, Lernstoff je Bereich mit Lernstand, Notenrechner.
- **Notenrechner** (`meisterModul`, `meisterBewertung`): Bewertung nach § 19. Angerechnete Gegenstände zählen nicht mit (Abs. 7).
  Mit angerechnetem Teil A regelt die Verordnung nur „mit Auszeichnung“ (Abs. 8–10). Wo „mit gutem Erfolg“ nach der mildesten
  sinngemäßen Lesart möglich wäre, zeigt die App konservativ „bestanden“ und verweist auf die Meisterprüfungsstelle.
- **Prüfungsmodus und Auswertung**: Auswahl und Auswertung nach Lerngebiet (Bereich + bisheriges Themengebiet), dazu eine Tabelle
  nach Qualifikationsbereich, in der auch Bereiche ohne Inhalte stehen. Zeitvorgaben wie in Modul 3 kommen bewusst nicht in den
  Auswahltest: Modul 3 prüft offene Aufgaben, 140 Minuten Auswahlfragen wären keine realistische Simulation. Probeprüfungen im
  Format von Modul 3 sind für Paket M8 geplant.
- Fortschrittsdatei: neues Feld `meister` (`anrechnung`, `noten`), beim Import geprüft. Der Speicherschlüssel und die Kennung
  `kfz-elektronik-trainer` bleiben, damit vorhandener Fortschritt erhalten bleibt.

## Bordnetz und Messen Paket 7 (Rechenbeispiele, schematisch)

- **Starterbatterie**: Ladezustand aus der Ruhespannung nach der Tabelle von Banner Batterien (über ADAC), getrennt für
  konventionell und AGM; zwischen Tabellenwerten linear (Rechenbeispiel), unter 20 % nur als Bereich. Regeln aus den
  ZVEI-Merkblättern 28 und 32: unter 12,5 V vor dem Einbau laden, unter 12,4 V nachladen, Mindestladezustand meist über 50 %,
  Ladespannung im Fahrzeug höchstens 14,8 V, Minuszange beim Laden mit Batteriesensor an den Motorblock. Gemessen direkt nach
  der Fahrt zeigt das Modell 0,25 V mehr (Rechenbeispiel) und die Messung gilt als nicht aussagekräftig.
- **Ruhestrom**: sieben Stromkreise mit Wach- und Schlafstrom und Nachlaufzeit (`RUHE_KREISE`, Rechenbeispiele, alle schlafen nach
  25 min, dann 18 mA). Ziehen einer Sicherung oder Anklemmen ohne Überbrückung weckt die Steuergeräte (Werkstattquelle,
  sekundär). Stromzange mit 10 mA Auflösung (Modellannahme). Einen festen Grenzwert zeigt die App nicht: Er ist
  herstellerabhängig. Standzeit = Kapazität × (100 % − Mindestladezustand) / Strom, ohne Selbstentladung.
- **Spannungsfall**: Reihenkreis Batterie (12,6 V, 12 mΩ) – Plusleitung – Starter (60 mΩ) bzw. Generator (60 A) – Flansch –
  Massekabel, Leitungswiderstand mit ρ = 1/58 Ω·mm²/m. Ein Fehler addiert 8 mΩ. Grenzwerte sind die Beispielwerte aus dem
  HELLA-Datenblatt „Masse (31) – Fehlersuche“ (z. B. Batterie Plus–Starter 0,5 V, Minus–Startergehäuse 0,3 V).
- **Leitungen**: R = ρ · l / A, ΔU = I · R, P = I² · R. Höchstwiderstand je Meter und Dauerstrom-Anhaltspunkte aus der
  HELLA-Übersicht (1 bis 50 mm²). Farbcode der Flachstecksicherungen 1–40 A nach der Littelfuse-Tabelle.

## Grundlagen Paket 8 (Rechenbeispiele, schematisch)

- **Kondensator/Spule**: u_C = U0 · (1 − e^(−t/τ)) mit τ = R · C, Entladen U0 · e^(−t/τ); i_L = U/R · (1 − e^(−t/τ)) mit
  τ = L / R, W = ½ · L · i². Kennzahlen (63 %, 99,3 % nach 5 τ, 37 %) aus Wikibooks, BTU E02 und C.C. Buchner. Im Fall
  ist die Kapazität bzw. Induktivität verdeckt und wird aus der Kurve bestimmt.
- **Transistor/MOSFET**: Low-Side-Schalter an 12 V. NPN mit B = 100, U_CE(sat) = 0,2 V (Modellannahmen) und U_BE = 0,7 V;
  sperrt / durchgeschaltet / nicht voll durchgeschaltet (linear, I_C = B · I_B). MOSFET mit RDS(on) 3,1 mΩ bei 5 V und
  2,2 mΩ bei 10 V (Beispiel aus der Quelle), andere U_GS werden nicht modelliert. Übersteuerungsfaktor 5 bis 10 (ELV).
  High-Side: PNP mit denselben Modellannahmen; der Basisstrom fließt vom Emitter (12 V) über R_B zum Ansteuerpotenzial
  (0 V Pegelwandler ein, 12 V aus, 5 V direkt = Fehlerfall: U_BE bleibt −0,7 V, der PNP sperrt nicht). P-Kanal-MOSFET:
  U_GS = U_Gate − 12 V; −12 V leitet mit RDS(on) 10 mΩ (Rechenbeispiel, kein Herstellerwert), 0 V sperrt, −7 V (5 V am
  Gate) ist „nicht abgeschaltet“ ohne Zahlen, weil typabhängig. Quellen: ELV (High-Side mit Pegelwandler), TI SLPA021
  (Gate auf GND = ein, auf VIN = aus, max. U_GS prüfen), mikrocontroller.net. Strom durch Basis–Emitter- bzw.
  Gate–Source-Widerstand vernachlässigt.
- **LED/Z-Diode**: R_V = (U − U_F) / I_F, aufgerundet auf die E12-Reihe (IEC 60063), damit der Strom nicht über dem Sollwert
  liegt. Flussspannungen als Richtwerte (mikrocontroller.net). Z-Diode ideal (genau U_Z, sobald Strom fließt);
  I_Z,min und differenzieller Widerstand sind nicht modelliert.
- **Oszilloskop**: Raster 10 × 8 Kästchen, Triggerpunkt in der Bildmitte, Triggersuche auf der angezeigten Spannung (mit
  Kopplung und Tastkopffaktor). AC-Kopplung zieht den Mittelwert ab (ohne Einschwingen). Tastkopf teilt durch 1 oder 10,
  das Oszilloskop multipliziert mit dem eingestellten Faktor; ohne Trigger läuft das Bild durch.
- **Rechentraining**: neun Aufgabentypen, mit Startwert reproduzierbar (`rechenAufgabe(typ, seed)`), Toleranz 2 %.
- **Schaltplan lesen** folgt in Paket 9 (unten).

## Beleuchtung und Signale Paket 9 (Rechenbeispiele, schematisch)

- **Schaltplan lesen: Beleuchtung**: Netzliste in aufgelöster Darstellung mit Lichtschalter (Kl. 30 → 56), Abblendlicht an
  Kl. 56b, Fernlicht über Relais (Spule hinter dem Lichtschalter, Laststrom direkt von Kl. 30, Kl. 56a) und
  Einschaltkontrollleuchte. Lampen 12 V/55 W, Sicherungen 10 A (Rechenbeispiele). 7 Messfälle, 6 Verständnisfragen.
  Schaltzeichen-Normen und Kennbuchstaben (DIN EN IEC 81346) wurden nicht eingesehen, deshalb gibt es keine Tabelle dazu.
- **Blinker**: Zeitdiagramm mit Hellphase = halbe Periode (Modellannahme). Bewertung nach UN-Regelung Nr. 48 Abs. 6.5.9:
  90 ± 30 Perioden pro Minute, Aufleuchten ≤ 1 s, erstes Erlöschen ≤ 1,5 s, synchron je Seite (6.5.7). Ausfallanzeige
  durch doppelte Frequenz als häufige Ausführung (HELLA, Sekundärquelle).
- **Scheinwerfer**: Neigung = −Absenkung / Abstand (1 cm je m = 1 %), Grenzwerte und Grundeinstellung je Anbauhöhe nach
  UN R48 Abs. 6.2.6.1.2. Für 0,8 m ≤ h ≤ 1,0 m (Anhang 6 Abs. 1.3.2) sind beide Wertepaare des Herstellers wählbar.
  Leuchtmittel-Beispiel H7 aus dem OSRAM-Datenblatt (55 W bei 13,2 V Prüfspannung), 2000-lm-Grenze nach 6.2.9.
- **Anhängersteckdose**: Belegung 13-polig nach ISO 11446 (Sekundärquelle Wikipedia, Normtext nicht eingesehen).
  Messung mit hochohmigem Messgerät gegen den zugehörigen Massepin oder gegen Fahrzeugmasse; ist der Massepin offen,
  zeigt das Labor „kein definierter Wert“ statt einer erfundenen Zahl. Wann Pin 10 geschaltet ist, legt der Hersteller fest.
- **Verständnisfragen**: Fälle mit Antwortliste lassen sich jetzt auch an Netz- und Generatorthemen hängen (`VERSTAENDNIS`).

## Ausbau dünner Themen

- Jedes Thema hat jetzt mindestens 7 Fälle (vorher teils nur 1–4), zusammen 254. Neu sind 92 Verständnis-, Mess- und
  Rechenfragen und 19 Netzfälle für Grundlagen, Bordnetz, Lade- und Startsystem, Sensoren/PWM, Bussysteme und Hochvolt.
- Jeder neue Fall nennt im Quelltext seinen Beleg (FACTS-Eintrag, Rechenmodell oder reine Rechnung). Zahlen ohne FACTS-Eintrag
  sind als Rechenbeispiel gekennzeichnet. Jede Messaussage der Netzfälle ist mit dem Rechenmodell nachgerechnet.
- Der Rauchtest prüft, dass kein Thema unter 6 Fälle fällt.

## Unabhängige Prüfung (Rat: Fachinhalt, Code, Didaktik)

- **Fachinhalt:** H7-Rechnung nach UN R37 Blatt H7/3 korrigiert (55 W gelten bei 12 V, bei 13,2 V höchstens 58 W).
  Die R48-Neigungstabelle ist eine Typgenehmigungsvorschrift; in der Werkstatt gilt die am Fahrzeug angegebene
  Ausgangsneigung. Weitere Korrekturen: Kurzschluss nicht über den Warmwiderstand einer Lampe prüfen, Anhänger-Spannung
  ohne Last beweist keine Belastbarkeit, Blinker-Funktionskontrolle nur vorne/hinten (R48 6.5.8).
- **Didaktik:** Auswahlantworten erscheinen als Auswahlknöpfe in gemischter Reihenfolge (auf dem Handy lesbar, die
  Position verrät nichts). Antworttexte so umformuliert, dass die richtige nicht an ihrer Länge erkennbar ist; ein Test
  sichert das. Titel, die die Lösung verrieten, sind neutral. Verständnisfragen stehen vor den Labor-Fällen.
- **Code:** Scheinwerfer-Fall bei 0,8–1,0 m zeigt beide Wertepaare, Blinkerlabor in Sekunden mit Textalternative,
  Tastaturfokus im Anhängerlabor, breite Schaltpläne seitlich verschiebbar, Messwerte der neuen Netzfälle im Test.
- **Vorschläge des Rats** sind mit Paket 10 umgesetzt (siehe unten); „Wo misst du als Nächstes?“ ist seit Paket M8 ein eigener Aufgabentyp.

## Paket 10 und geprüfte Lerninhalte aller Qualifikationsbereiche

- **Neue Aufgabentypen:** Rechenfälle mit freier Zahleneingabe (`typ: "zahl"`, Toleranz relativ, typische Fehlrechnungen mit
  eigener Rückmeldung), Rückmeldung `warum` zu jeder falschen Auswahlantwort, Prüfschritte ordnen (`reihenfolge`), Messgerät
  anschließen, Messprotokoll auswerten, Schaltplan lesen ohne Labor und Umbau planen.
- **Lerninhalte als Daten:** Jeder Bereich liegt als JSON in `inhalte/` (Format und Regeln: [docs/INHALTE-FORMAT.md](docs/INHALTE-FORMAT.md)).
  `python3 tools/inhalte-einbauen.py inhalte/*.json` schreibt sie in den Block `INHALTE` des Kerns; daraus entstehen die
  FACTS-Gruppen `bereich_<id>` (Fachwerte mit Quelle und wörtlichem Zitat der Fundstelle), die Fälle in `AUFGABEN` und die
  Wissensthemen mit Funktion, Aufbau, Fehler und Quellenliste. `node tools/inhalt-pruefen.mjs <datei>` prüft die Form.
- **Prüfweg:** Jede Datei hat ein Agent aus den Quellen erstellt; ein zweiter, unabhängiger Agent hat jedes Zitat an der Quelle
  (RIS in der geltenden Fassung, EUR-Lex, UNECE, Herstellerunterlagen) und jeden Fall auf genau eine richtige Lösung geprüft und
  alle Rechenfälle nachgerechnet. Seine Korrekturen sind eingearbeitet; Aussagen, die nur ein Herstellerbeispiel belegt, sind als
  solches gekennzeichnet. Neuere Rechtslagen stehen mit Datum im Text (z. B. § 57a-Fristen 4-2-2-2-1 ab 19.05.2027 nach
  BGBl. I Nr. 79/2026, Next Generation eCall nach VO (EU) 2024/1180, Euro 7).
- **HV-Hinweis:** Wissensthemen, die HV-Systeme behandeln, tragen `"hv": true` und zeigen oben auf Themen- und Fallseite den
  Sicherheitshinweis; ein Test erzwingt das.
- **Umfang (Stand 08.12.2026):** 70 Themen, 886 Fälle, 2346 Fachwerte mit Quelle, 80 offene Prüfungsaufgaben, 197 Fachbegriffe,
  103 Formeln, 30 Skizzen in 24 Themen; dazu 5 lange Prüfungsfälle mit 29 Schritten (Paket M10).

| Bereich | Thema | Fälle | davon Rechnen | davon Reihenfolge | offene Aufgaben |
|---|---|---|---|---|---|
| 1 Service und Inspektion | Technisches Fachrechnen: Motor, Kraft, Druck, Wärme und Kosten | 26 | 16 | 1 | 4 |
| 1 Service und Inspektion | Mitarbeiter führen: Arbeit verteilen, anleiten, kontrollieren und Arbeitszeitrecht | 18 | 4 | 1 | 4 |
| 1 Service und Inspektion | Mechanisches Messen und Prüfen: Messschieber, Messschraube, Messuhr, Toleranzen und Passungen | 20 | 6 | 1 | 4 |
| 1 Service und Inspektion | Wartung und Inspektion: Serviceumfang, Betriebsstoffe prüfen, Verschleiß beurteilen | 17 | 4 | 1 | 4 |
| 1 Service und Inspektion | Betriebliches Qualitätsmanagement in der Kfz-Werkstatt | 18 | 4 | 1 | 4 |
| 1 Service und Inspektion | Fahrzeugannahme, Arbeitsauftrag, Kostenvoranschlag und Übergabe | 10 | 1 | 1 | 0 |
| 1 Service und Inspektion | Gewährleistung, Garantie, Produkthaftung und Kulanz | 10 | 1 | 1 | 0 |
| 1 Service und Inspektion | Prüfmethoden und Diagnosestrategie | 10 | 1 | 1 | 0 |
| 1 Service und Inspektion | Ersatzteilarten, Kfz-GVO und Kundenaufklärung | 9 | 1 | 1 | 0 |
| 1 Service und Inspektion | Kfz-Versicherung und Schadensabwicklung | 9 | 1 | 1 | 0 |
| 1 Service und Inspektion | Fach- und Schadenskalkulation | 11 | 6 | 1 | 0 |
| 2 Karosserie und Fahrzeugrahmen | Fertigungstechnik, Gewinde und Schraubverbindungen | 20 | 5 | 2 | 4 |
| 2 Karosserie und Fahrzeugrahmen | Korrosion und Korrosionsschutz an der Karosserie | 10 | 1 | 1 | 0 |
| 2 Karosserie und Fahrzeugrahmen | Fügeverfahren an der Karosserie (HV-Hinweis oben) | 9 | 1 | 1 | 0 |
| 2 Karosserie und Fahrzeugrahmen | Karosserievermessung, Richtbank und Unfalldiagnose | 9 | 1 | 1 | 0 |
| 2 Karosserie und Fahrzeugrahmen | Fahrzeugverglasung: Sicherheitsglas, Einkleben, Sensoren | 10 | 1 | 1 | 0 |
| 2 Karosserie und Fahrzeugrahmen | Umbauten und Änderungen: Anzeige, Genehmigung, Eintragung | 10 | 1 | 1 | 0 |
| 2 Karosserie und Fahrzeugrahmen | Planskizze und Schaltplan für Umbau und Typisierung | 9 | 1 | 1 | 0 |
| 2 Karosserie und Fahrzeugrahmen | Karosserie-Instandsetzung und Lackierung: Lackaufbau, Reparatur, Lackfehler | 20 | 4 | 2 | 4 |
| 2 Karosserie und Fahrzeugrahmen | Nutzfahrzeuge und Anhänger: Klassen, Gewichte, Kupplungen, Aufbauten | 18 | 5 | 1 | 4 |
| 2 Karosserie und Fahrzeugrahmen | Werkstoffe im Fahrzeugbau: Stahl, Aluminium, Guss und Kunststoff | 17 | 4 | 1 | 4 |
| 2 Karosserie und Fahrzeugrahmen | Technisches Zeichnen: Werkstattzeichnungen lesen und Skizzen anfertigen | 18 | 4 | 1 | 4 |
| 3 Motortechnik und Kraftstoffsysteme | Lärmmessung am Kraftfahrzeug: Standgeräusch, Messgerät und Beurteilung | 18 | 4 | 1 | 4 |
| 3 Motortechnik und Kraftstoffsysteme | Aufladung: Abgasturbolader, Ladedruckregelung und Ladeluftkühlung | 18 | 5 | 1 | 4 |
| 3 Motortechnik und Kraftstoffsysteme | Motorschmierung und Motorkühlung | 19 | 4 | 2 | 4 |
| 3 Motortechnik und Kraftstoffsysteme | Motorgrundlagen und mechanische Motordiagnose | 9 | 3 | 2 | 0 |
| 3 Motortechnik und Kraftstoffsysteme | Gemischbildung und Kraftstoffsysteme | 9 | 1 | 2 | 0 |
| 3 Motortechnik und Kraftstoffsysteme | Abgasnachbehandlung und Abgasuntersuchung | 9 | 2 | 1 | 0 |
| 3 Motortechnik und Kraftstoffsysteme | Manipulation an emissionsrelevanten Bauteilen: Recht und Folgen | 9 | 1 | 1 | 0 |
| 3 Motortechnik und Kraftstoffsysteme | Gasantriebe (CNG, LPG) und Brennstoffzellenfahrzeuge (HV-Hinweis oben) | 9 | 2 | 1 | 0 |
| 3 Motortechnik und Kraftstoffsysteme | E-Gas und Glühanlage | 13 | 2 | 1 | 0 |
| 3 Motortechnik und Kraftstoffsysteme | Luftmassenmesser, Saugrohrdruck- und Klopfsensor | 15 | 3 | 1 | 0 |
| 3 Motortechnik und Kraftstoffsysteme | Motormechanik: Kurbeltrieb, Zylinderkopf, Ventil- und Steuertrieb | 18 | 4 | 1 | 4 |
| 4 Antriebsstrang und Kraftübertragung | Kupplung, Zweimassenschwungrad und Doppelkupplung | 11 | 1 | 1 | 0 |
| 4 Antriebsstrang und Kraftübertragung | Schalt- und Automatikgetriebe, Übersetzung und Getriebediagnose | 10 | 3 | 1 | 0 |
| 4 Antriebsstrang und Kraftübertragung | Gelenkwellen, Antriebswellen, Ausgleichsgetriebe und Allrad | 9 | 1 | 1 | 0 |
| 4 Antriebsstrang und Kraftübertragung | Reifen und Felgen: Bezeichnung, Recht und Kennzeichnung | 9 | 1 | 1 | 0 |
| 4 Antriebsstrang und Kraftübertragung | Reifendruckkontrollsysteme (RDKS) | 9 | 1 | 1 | 0 |
| 4 Antriebsstrang und Kraftübertragung | Krafträder: Kettenantrieb, Speichenräder, Reifen und Bremsen | 19 | 4 | 1 | 4 |
| 4 Antriebsstrang und Kraftübertragung | Räder in der Werkstatt: Felgen, Montage, Auswuchten, Reparatur | 18 | 3 | 1 | 4 |
| 5 KFZ-Elektrik | Zündanlage, Zündkerze und Zündoszillogramm | 10 | 3 | 2 | 0 |
| 5 KFZ-Elektrik | Cockpit und Zentralelektrik: Kombiinstrument, Tacho, Sicherungen und Relais | 17 | 3 | 1 | 4 |
| 5 KFZ-Elektrik | Hochvolt-Batterie und Batteriemanagement (HV-Hinweis oben) | 11 | 2 | 1 | 0 |
| 5 KFZ-Elektrik | HV-Schütze, Vorladung und Zwischenkreis (HV-Hinweis oben) | 11 | 3 | 1 | 0 |
| 5 KFZ-Elektrik | E-Maschine, Wechselrichter und Rekuperation (HV-Hinweis oben) | 11 | 3 | 2 | 0 |
| 5 KFZ-Elektrik | DC/DC-Wandler, 12-V-Bordnetz und HV-Nebenverbraucher (HV-Hinweis oben) | 11 | 3 | 1 | 0 |
| 5 KFZ-Elektrik | Laden mit Wechsel- und Gleichstrom (AC/DC) (HV-Hinweis oben) | 12 | 3 | 1 | 0 |
| 5 KFZ-Elektrik | Hybridantriebe: Bauarten und Betriebszustände (HV-Hinweis oben) | 11 | 2 | 1 | 0 |
| 5 KFZ-Elektrik | Xenon, LED und Licht nachrüsten | 13 | 2 | 2 | 0 |
| 6 Fahrwerk | Druckluftbremsanlage und Dauerbremsen bei Nutzfahrzeugen | 18 | 6 | 1 | 4 |
| 6 Fahrwerk | Hydraulische Bremsanlage und Bremsflüssigkeit | 10 | 2 | 1 | 0 |
| 6 Fahrwerk | Bremsprüfung, ABS/ESP und Ersatzteile | 11 | 2 | 1 | 0 |
| 6 Fahrwerk | Lenksysteme: mechanisch, hydraulisch, elektrisch, elektronisch | 9 | 1 | 1 | 0 |
| 6 Fahrwerk | Lenkgeometrie und Fahrwerksvermessung | 10 | 2 | 1 | 0 |
| 6 Fahrwerk | Wiederkehrende Begutachtung nach § 57a KFG („Pickerl“) | 10 | 2 | 1 | 0 |
| 6 Fahrwerk | Federung und Dämpfung: Prüfung, Fehler, Tieferlegung | 9 | 1 | 1 | 0 |
| 7 KFZ-Elektronik | OBD-Diagnose: Stecker, Protokolle, Fehlercodes und Zugangsrecht | 9 | 1 | 1 | 0 |
| 7 KFZ-Elektronik | Steuergeräte: Versorgung, Pinbelegung, Codierung und Programmierung | 10 | 1 | 1 | 0 |
| 7 KFZ-Elektronik | ABS und ESP: Raddrehzahlsensoren, Regelung und Diagnose | 10 | 1 | 1 | 0 |
| 7 KFZ-Elektronik | Airbag, Gurtstraffer und Fahrerassistenzsysteme (ADAS) (HV-Hinweis oben) | 11 | 1 | 2 | 0 |
| 7 KFZ-Elektronik | Komfortsysteme, Wegfahrsperre und eCall | 11 | 1 | 1 | 0 |
| 7 KFZ-Elektronik | Elektrische Parkbremse und Sitzheizung | 14 | 2 | 1 | 0 |
| 7 KFZ-Elektronik | Infotainment, Antennen, Lautsprecher und Innenraumüberwachung | 16 | 3 | 1 | 0 |
| 7 KFZ-Elektronik | Fahrzeug-Klimatechnik: Kältekreis und Diagnose (HV-Hinweis oben) | 20 | 4 | 2 | 4 |
| 7 KFZ-Elektronik | Mess-, Steuer- und Regeltechnik: Messkette, Regelkreis und Reglerarten | 17 | 5 | 1 | 4 |
| 8 Sicherheit, Gesundheit, Umwelt | Arbeitnehmerschutz im Betrieb: Pflichten, Evaluierung, Unterweisung | 9 | 1 | 1 | 0 |
| 8 Sicherheit, Gesundheit, Umwelt | Arbeitsmittel und Arbeitsstoffe sicher einsetzen (HV-Hinweis oben) | 9 | 1 | 1 | 0 |
| 8 Sicherheit, Gesundheit, Umwelt | Kältemittel, Klimaservice und Fahrzeuge mit Gas- oder HV-Antrieb (HV-Hinweis oben) | 9 | 1 | 1 | 0 |
| 8 Sicherheit, Gesundheit, Umwelt | Brandschutz, Fluchtwege und Erste Hilfe (HV-Hinweis oben) | 9 | 2 | 1 | 0 |
| 8 Sicherheit, Gesundheit, Umwelt | Abfall und Gewässerschutz in der Kfz-Werkstatt (HV-Hinweis oben) | 9 | 1 | 1 | 0 |

## Pakete P16 bis P18: strenge Prüfung, LAP-Stoff, Lernplan

- **Offene Prüfungsaufgaben** (`offen` je Thema): Frage wie in der schriftlichen oder mündlichen Prüfung, eigene Antwort
  frei schreiben, danach die Erwartungspunkte aufdecken und selbst abhaken. Maßstab der App (keine Note, die
  Prüfungsordnung nennt keinen Punkteschlüssel): alle Punkte = vollständig, mindestens zwei Drittel = überwiegend, sonst
  lückenhaft. Seite `#/offen`.
- **Strenge Probeprüfung** (Modul 3, Schalter „streng“, vorbelegt): Fälle der Stufen 2 und 3 zuerst, dazu offene Aufgaben in
  derselben Prüfungszeit (Fachtechnologie 2, Planung und Technisches Zeichnen 1, Schadenskalkulation 1, Fachkalkulation
  keine, weil dort gerechnet wird). Leere Antworten zählen als falsch. **Strenger Maßstab erreicht** heißt: keine Frage offen,
  in jedem Lernergebnis mindestens zwei Drittel richtig und jede offene Aufgabe mindestens „überwiegend“. Das ist ein
  App-Maßstab, keine Note und keine Vorhersage des Prüfungsergebnisses.
- **Meine Prüfung** (`#/meinepruefung`): Ampel je Modul, Gegenstand und Lernergebnis (grün ab 80 %, gelb ab 50 % aller Fälle
  zuletzt richtig; nie bearbeitete Fälle zählen als nicht gelöst), „Jetzt üben“ mit den drei schwächsten Themen, Stand der
  offenen Aufgaben. Ebenfalls App-Maßstab, keine Note.
- **Lernplan:** Prüfungstermin eintragen; die App verteilt die noch nicht gelösten Fälle auf die Tage bis eine Woche vor dem
  Termin (die letzte Woche ist für Lernkartei und strenge Probeprüfungen) und zeigt auf der Startseite die Karte „Heute“.
- **Nachschlagen:** Formelsammlung (`#/formeln`, jede Formel mit Einheiten und gekennzeichnetem Rechenbeispiel), Glossar mit
  Filter (`#/glossar`), Suche über Themen, Thementexte, Fälle, Formeln und Begriffe (`#/suche`, alle Wörter müssen vorkommen).
- **Handy und Lernweise:** Schalter „Erst selbst formulieren“ (Antworten bleiben verdeckt, bis mindestens 20 Zeichen eigene
  Antwort geschrieben sind), Knopf „Nächster Fall“, Rückmeldung rollt ins Bild, Navigation mit 44 px hohen Schaltflächen.
- **Modul 1 A und 2 A (LAP-Niveau):** Die drei Lernergebnisse nach § 5 Abs. 2 bzw. § 10 Abs. 2 MPO sind den App-Themen
  zugeordnet; der Meisterarbeit-Trainer zieht auch eine Prüfarbeit Modul 1 A mit den Kriterien nach § 5 Abs. 3 und der Zeit
  nach § 5 Abs. 4 (3,5 h, Ende nach 4 h). Neue Themen zum Stoff der Anlage 2: Wartung und Inspektion, mechanisches Messen,
  Motorschmierung und -kühlung, Aufladung, Motormechanik, Fertigungstechnik und Schraubverbindungen, Werkstoffe,
  technisches Fachrechnen, Nutzfahrzeuge und Anhänger, Druckluftbremse, Krafträder, Räder in der Werkstatt. Abgleich Punkt
  für Punkt: [docs/MEISTERPRUEFUNG-AT.md](docs/MEISTERPRUEFUNG-AT.md), Abschnitt Anlage 2.

## Paket P20: Restthemen aus Anlage 1 und 2

- **Betriebliches Qualitätsmanagement:** PDCA, Qualitätskreis des Werkstattauftrags, Prüfmittelüberwachung (PBStV-Fristen),
  8D-Bericht, Kennzahlen; Skizzen PDCA-Regelkreis und Qualitätskreis.
- **Mitarbeiterführung:** Führungskreislauf, Arbeit verteilen, Vier-Stufen-Methode, Arbeitszeit nach AZG, ARG und KJBG,
  Aufsicht und Verbote nach KJBG-VO, Pflichten nach § 9 BAG, Feedback, Konflikteskalation nach Glasl, Diskriminierungsverbot
  (GlBG), verantwortlicher Beauftragter (§ 9 VStG, § 23 ArbIG); Skizze Führungskreislauf.
- **Karosserie-Instandsetzung und Lackierung:** Serien- und Reparaturlackaufbau, VOC-Grenzwerte nach RL 2004/42/EG und
  LMV 2005, Atemschutz, Lackfehler, Schichtdickenmessung, Hagelreparatur, Kunststoffteile; zwei Skizzen.
- **Technisches Zeichnen:** Zeichnungsarten, Schriftfeld, Maßstab, Projektionsmethode 1 und 3, Linienarten, Schnitt und
  Schraffur, Bemaßung, Toleranzen und Allgemeintoleranz, Oberflächenangaben, Gewindedarstellung, Freihandskizze; Skizze.
- **Klimatechnik:** Kältekreis mit Expansionsventil oder Festdrossel, Dampfdruckkurve und Überdruck, Verdichterbauarten und
  Regelung, R1234yf und R744, Kälteleistungsprüfung und Druckbild, Lecksuche, Ölbefund; Skizze Kältekreis (Rechtliches und
  Befüllen weiter im Thema Kältemittel und Klimaservice).
- Alle neuen Themen sind den Lernergebnissen von Modul 2 A und 2 B zugeordnet.

## Paket P19: Skizzen und drei Themen aus Anlage 2

- **Skizzen** (Blockschema über dem Thementext): 17 Skizzen in 13 Themen, z. B. Kraftkette der Zweikreis-Bremse, Weg der
  Druckluft, Turbolader, Öl- und Kühlkreislauf, Lambdaregelung mit AGR, SCR, Benzin-Direkteinspritzung, ABS/ESP-Signalweg,
  Kombiinstrument am Datenbus, Schließerrelais, Diagnosestrategie, Standgeräusch messen, Steuerung und Regelkreis. Die App
  zeichnet sie selbst als SVG aus Daten im Kern (`SKIZZEN`, `skizzeLayout`). Regel: Jede Kastenbeschriftung trägt ein
  Prüfwort, das wörtlich im belegten Thementext steht; eine Skizze bringt also keine neue Fachaussage. Jede Skizze trägt den
  Hinweis „vereinfacht“ oder „Reihenfolge wie im Text“. Tests prüfen Prüfwörter, Verbindungen, Kastenränder, Zeilenlängen
  und Beschriftungen; der Rauchtest zeichnet jede Skizze im Browser.
- **Cockpit und Zentralelektrik** (17 Fälle): Tachometer nach UN-R 39 (0 ≤ V1 − V2 ≤ 0,1 · V2 + 4 km/h), Kontrollleuchten
  nach UN-R 121, PBStV-Mängel, Relais und Klemmen, Bordnetzsteuergerät und Lastabwurf, Sicherungen und Spannungsfall an
  der Sicherung.
- **Lärmmessung** (18 Fälle): Pegel und Pegeladdition, Schallpegelmesser und Kalibrator, Standgeräusch nach UN-R 51
  (Mikrofon 0,5 m und 45°, Solldrehzahl, Hintergrundkorrektur, drei gültige Werte), Felder U.1 bis U.3, Beurteilung nach
  KDV § 8 und PBStV Anlage 6 (mehr als 3 dB(A) über dem zulässigen Wert SM, mehr als 12 dB(A) über dem genehmigten Wert GV).
- **Mess-, Steuer- und Regeltechnik** (17 Fälle): Steuern und Regeln, Begriffe nach DIN 19226 am Generator, Totzeit,
  Messkette mit A/D-Wandler und Kennlinie, P-, I-, PI- und Zweipunktregler, Stellgröße am Anschlag, Plausibilisierung,
  Ersatzwert und Notlauf.
- Alle drei Themen sind den Lernergebnissen von Modul 2 A (§ 10 Abs. 2 Z 3) und Modul 2 B (§ 11 Abs. 3 Z 12, 23, 24)
  zugeordnet.

## Nachbesserung nach dem Rat (Dezember 2026)

- **Meisterarbeit und Langfälle:** die elf Befunde der Code-Prüfung behoben (Stand im Fortschritt, Rückfrage vor dem
  Ersetzen, Prüfung beschädigter Daten, Fokus nach dem Weiterschalten, Druckansicht schwarz auf weiß ohne leere Karten,
  Fundstellen aus § 8 nur bei der Meisterarbeit KFZ-Technik, breite Tabellen scrollen auf dem Handy waagrecht).
- **Bremsprüfung:** PBStV Anlage 6 Pos. 1.2.2 im Wortlaut nachgelesen. Bezugsmasse ist die zulässige Höchstmasse
  („wenn durchführbar“); laut Anmerkung ist bei M1, N1, O1 und O2 keine Hochrechnung oder Ballastierung erforderlich.
  Beides steht jetzt als Fachwert mit Zitat in der App und in den Erklärungen. Die nicht belegte Ursache „Bremsschlauch
  beult aus“ ist aus den Texten entfernt.
- **Partikelfilter:** § 33 Abs. 6a KFG 1967 (Entfernen und Anbieten unzulässig) ist als Fachwert belegt.

## Stand der Arbeitspakete

- [x] **Paket 1** PWA: Manifest, Service Worker (offline), Icons, Fortschritt in localStorage, Export/Import als JSON
- [x] **Paket 2** Engine: Netzliste → SVG → Spannungen und Ströme → Animation; Umschalter technische Stromrichtung /
      Elektronenfluss; Tempo folgt der Stromstärke; vier Fehlerarten je Element; Multimeter (V/Ω/A)
- [x] Klemmenbezeichnungen, Elektromotoren, Generator (Erweiterung)
- [x] **Paket 3** Module mit der Engine: Reihen-/Parallelschaltung, Diode und Freilaufdiode, Sensoren (NTC, Hall,
      induktiv, Lambdasonde), Aktoren mit PWM, Lade- und Startsystem; neue Fehlerart Kurzschluss
- [x] **Paket 4** Bussysteme: CAN-Botschaft Bit für Bit mit Arbitrierung zweier Sender, LIN-Kopf und Antwort,
      FlexRay-Zeitschlitze, Modul CAN FD / CAN XL / Automotive Ethernet, Upload eigener Oszi-Referenzbilder
- [x] **Paket 5** Hochvolt: Isolationsmessung mit Fehlersuche durch Abstecken, Potenzialausgleichsmessung (Zwei-/Vierleiter),
      Pilotlinie als eigene Animation mit Durchgangsprüfung, Freischalten als geführte Schrittfolge; Sicherheitshinweis oben
      auf jeder HV-Seite
- [x] **Paket 6** Lernsystem: Lernkartei (Spaced Repetition), Prüfungsmodus mit Zeitlimit, Auswertung nach Themengebiet
- [x] **Paket 7** Bordnetz und Messen: Starterbatterie, Ruhestrommessung, Spannungsfallmessung, Leitungen und Sicherungen
- [x] **Paket 8** Grundlagen: Kondensator, Spule, Transistor/MOSFET, LED/Z-Diode, Oszilloskop-Grundlagen, Rechentraining
- [x] **Paket 9** Beleuchtung und Signale: Schaltplan lesen am Beispiel Beleuchtung, Blinker, Scheinwerfereinstellung und
      Leuchtweite, Anhängersteckdose; Verständnisfragen auch für Netzthemen
- [x] **Ausbau dünner Themen** auf mindestens 6 Fälle je Thema (Verständnis, Messstrategie, Rechnen)
- [x] **Paket M0** Umbau zur Meister-App: Gliederung nach den 8 Qualifikationsbereichen, Seite „Meister“ mit Modulen,
      Anrechnung und Notenrechner nach § 19
- [x] **Paket 10** Rechenfälle mit Zahleneingabe, Rückmeldung je falscher Antwort, Reihenfolge-, Anschluss-, Protokoll- und
      Planaufgaben, Thema Xenon/LED nachrüsten
- [x] **Pakete M1–M7** Lerninhalte für alle acht Qualifikationsbereiche (Service, Karosserie, Motor, Antriebsstrang, Zündung,
      Fahrwerk, Elektronik, Sicherheit/Umwelt), unabhängig gegengeprüft
- [x] **Paket M8** Fachgespräch-Trainer (Modul 2), Probeprüfungen Modul 3 mit Zeichenaufgabe, Aufgabentyp
      „Wo misst du als Nächstes?“
- [x] **Paket P13** Hochvolt vertiefen (sechs Themen, Labore Vorladung und Ladesignal), E-Gas/Glühanlage,
      elektrische Parkbremse/Sitzheizung, Kupplungs-Rechenfall
- [x] **Restlücken P10/P12** Luftmassenmesser, Saugrohrdruck- und Klopfsensor; Infotainment, Antennen, Lautsprecher, Innenraumüberwachung
- [x] **Paket M9** Meisterarbeit-Trainer (Modul 1 Teil B): Lernergebnisse nach §§ 7, 8, Zeitplan, Arbeitskarte, Selbstkontrolle
- [x] **Paket M10** Lange Prüfungsfälle Modul 3: fünf mehrstufige Kundenaufträge mit belegten Fachwerten
- [x] **Pakete P16–P18** offene Prüfungsaufgaben mit Selbstbewertung, strenge Probeprüfung, Meine Prüfung, Lernplan,
      Formelsammlung, Glossar, Suche, Modul 1 A im Trainer, zwölf Themen zum LAP-Stoff (Anlage 2)
- [x] **Paket P19** Skizzen in 13 Themen; Themen Cockpit und Zentralelektrik, Lärmmessung, Mess-, Steuer- und Regeltechnik
- [x] **Paket P20** Qualitätsmanagement, Mitarbeiterführung, Lackierung, technisches Zeichnen, Klimatechnik; 30 Skizzen
- [ ] **Weiterer Ausbau**, siehe [docs/MEISTERPRUEFUNG-AT.md](docs/MEISTERPRUEFUNG-AT.md) und [docs/LEHRPLAN.md](docs/LEHRPLAN.md)

## Offene Punkte und Grenzen

Seit Paket M8 steht in FACTS kein TODO-PRÜFEN mehr (ein Test erzwingt das). Bekannte Grenzen:
- Reihenfolge der HV-Schütze und Vorladeschwellen: herstellerabhängig.
- UN R116: Wortlaut bis Ergänzung 3 (2012), Kernanforderungen gegen UN R163 abgeglichen. Mindestbiegeradius von
  Lichtwellenleitern und Fakra-Funktionszuordnung: herstellerabhängig.
- Ladesignal: Toleranzfenster der Pegelauswertung stehen in IEC 61851-1 (kostenpflichtig, nicht eingesehen) und sind nicht
  nachgebildet; CP- und PP-Werte stammen aus Herstellerunterlagen (Status sekundär).
- UN R13-H (elektrische Parkbremse): Wortlaut aus der australischen Übernahme ADR 31/03 (Status sekundär); EUR-Lex und UNECE
  waren beim Prüfen nicht erreichbar.
- Generator: Grenzwert der Restwelligkeit herstellerabhängig.
- OVE R 19:2024: Den Detailwortlaut der Stufen enthält nur der kostenpflichtige Volltext; die App zeigt die
  Kurzbeschreibungen mit Quelle.
- Anhängersteckdose Pin 12: Belegung in Normausgaben vor 2012 nicht frei zugänglich belegt.
- Skizzen selbst zeichnen: Die App prüft eine Zeichnung nicht; Zeichenaufgaben haben nur Selbstkontrolle.
- Noch offen: Viele Themen haben noch keine Skizze.
- Qualitätsmanagement: Die Faustregel zur Verzehnfachung der Fehlerkosten und der Anteil sich beschwerender Kunden (4 %)
  stammen aus einer Lehrbuch-Leseprobe (TÜV AUSTRIA Akademie) und sind als sekundär gekennzeichnet.
- Klimatechnik: Bei Verstopfung nennen zwei MAHLE-Unterlagen unterschiedliche Druckbilder (abhängig von der Lage des
  Serviceanschlusses); als sicheres Merkmal gelten Eis oder Temperatursprung an der Engstelle. Der Plausibilitätstest der
  Temperaturfühler beruht auf einem Hella-Fallbeispiel. Den GWP-Wert von R1234yf nennt weiter nur das Thema Kältemittel.
- Mitarbeiterführung: Das Vier-Augen-Prinzip ist eine betriebliche Regel, keine Rechtsvorschrift. Die Vier-Stufen-Methode
  stammt aus einer Hochschulunterlage (TU München), die Feedback-Regeln aus einem Leitfaden des Bundeskanzleramts
  (öffentlicher Dienst), das Glasl-Modell aus einer Hochschul-Zusammenfassung.
- Lackierung: Schichtdicken je Schicht sind ein Beispiel aus einer Dissertation von 2002. Grenzen für Spot-Repair und
  Ausbeulen ohne Lackieren teils vom TCS (Sekundärquelle). Schleifkörnungen aus einer Herstellerübersicht (Audurra).
- Technisches Zeichnen: Feldliste des Schriftfelds nach ISO 7200 nicht frei zugänglich; Tabellenwerte ISO 2768-1 aus
  Sekundärquellen (Lehrunterlagen).
- Cockpit: Die Schrittfolge „Kurzschluss eingrenzen“ ist allgemeine Werkstattpraxis ohne Herstellerquelle; UN-R 121 in der
  Fassung 2016.
- Lärmmessung: Die Pflicht, bei der Drehzahl aus U.2 zu messen, ist aus UN-R 51 abgeleitet (Vergleich nur unter derselben
  Prüfbedingung wie der Bezugswert); eine ausdrückliche Vorschrift dazu für die Werkstatt ist nicht zitiert.
- Mess-, Steuer- und Regeltechnik: Den Wortlaut von DIN IEC 60050-351 konnte die App nicht einsehen; die Begriffe stammen aus
  DIN 19226 (Hochschulskript). Die Totzeit der Lambdaregelung ist ein Beispiel aus einer Patentschrift.

Deploy: siehe [DEPLOY.md](DEPLOY.md).
