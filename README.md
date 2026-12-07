# KFZ-Meister Trainer

Installierbare Lern-PWA für die **Meisterprüfung Kraftfahrzeugtechnik in Österreich**. Sie begann als KFZ-Elektronik-Trainer
und wird nach dem Plan in [docs/MEISTERPRUEFUNG-AT.md](docs/MEISTERPRUEFUNG-AT.md) zur Meister-App ausgebaut. Die Themen sind
nach den acht Qualifikationsbereichen der Meisterprüfungsordnung (Anlage 1) geordnet.
Jedes Thema hat **Funktion · Aufbau · Fehler**, eine **interaktive Animation** und **Trainingsfälle mit
Messwerten**. Die App ist eine einzige Datei mit Vanilla JS, braucht keinen Build-Schritt und wird über
Cloudflare Pages ausgeliefert. Die Oberfläche ist deutsch.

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
| `_headers` | Cache- und Sicherheits-Header für Cloudflare Pages |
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
- **Umfang:** 50 Themen, 511 Fälle, 909 Fachwerte mit Quelle; dazu 5 lange Prüfungsfälle mit 29 Schritten (Paket M10).

| Bereich | Thema | Fälle | davon Rechnen | davon Reihenfolge |
|---|---|---|---|---|
| 1 Service und Inspektion | Fahrzeugannahme, Arbeitsauftrag, Kostenvoranschlag und Übergabe | 10 | 1 | 1 |
| 1 Service und Inspektion | Gewährleistung, Garantie, Produkthaftung und Kulanz | 10 | 1 | 1 |
| 1 Service und Inspektion | Prüfmethoden und Diagnosestrategie | 9 | 0 | 1 |
| 1 Service und Inspektion | Ersatzteilarten, Kfz-GVO und Kundenaufklärung | 9 | 1 | 1 |
| 1 Service und Inspektion | Kfz-Versicherung und Schadensabwicklung | 9 | 1 | 1 |
| 1 Service und Inspektion | Fach- und Schadenskalkulation | 11 | 6 | 1 |
| 2 Karosserie und Fahrzeugrahmen | Korrosion und Korrosionsschutz an der Karosserie | 10 | 1 | 1 |
| 2 Karosserie und Fahrzeugrahmen | Fügeverfahren an der Karosserie (HV-Hinweis oben) | 9 | 1 | 1 |
| 2 Karosserie und Fahrzeugrahmen | Karosserievermessung, Richtbank und Unfalldiagnose | 9 | 1 | 1 |
| 2 Karosserie und Fahrzeugrahmen | Fahrzeugverglasung: Sicherheitsglas, Einkleben, Sensoren | 10 | 1 | 1 |
| 2 Karosserie und Fahrzeugrahmen | Umbauten und Änderungen: Anzeige, Genehmigung, Eintragung | 10 | 1 | 1 |
| 2 Karosserie und Fahrzeugrahmen | Planskizze und Schaltplan für Umbau und Typisierung | 9 | 1 | 1 |
| 3 Motortechnik und Kraftstoffsysteme | Motorgrundlagen und mechanische Motordiagnose | 9 | 3 | 2 |
| 3 Motortechnik und Kraftstoffsysteme | Gemischbildung und Kraftstoffsysteme | 9 | 1 | 2 |
| 3 Motortechnik und Kraftstoffsysteme | Abgasnachbehandlung und Abgasuntersuchung | 9 | 2 | 1 |
| 3 Motortechnik und Kraftstoffsysteme | Manipulation an emissionsrelevanten Bauteilen: Recht und Folgen | 9 | 1 | 1 |
| 3 Motortechnik und Kraftstoffsysteme | Gasantriebe (CNG, LPG) und Brennstoffzellenfahrzeuge (HV-Hinweis oben) | 9 | 2 | 1 |
| 3 Motortechnik und Kraftstoffsysteme | E-Gas und Glühanlage | 13 | 2 | 1 |
| 3 Motortechnik und Kraftstoffsysteme | Luftmassenmesser, Saugrohrdruck- und Klopfsensor | 15 | 3 | 1 |
| 4 Antriebsstrang und Kraftübertragung | Kupplung, Zweimassenschwungrad und Doppelkupplung | 11 | 1 | 1 |
| 4 Antriebsstrang und Kraftübertragung | Schalt- und Automatikgetriebe, Übersetzung und Getriebediagnose | 10 | 3 | 1 |
| 4 Antriebsstrang und Kraftübertragung | Gelenkwellen, Antriebswellen, Ausgleichsgetriebe und Allrad | 9 | 1 | 1 |
| 4 Antriebsstrang und Kraftübertragung | Reifen und Felgen: Bezeichnung, Recht und Kennzeichnung | 9 | 1 | 1 |
| 4 Antriebsstrang und Kraftübertragung | Reifendruckkontrollsysteme (RDKS) | 9 | 1 | 1 |
| 5 KFZ-Elektrik | Zündanlage, Zündkerze und Zündoszillogramm | 10 | 3 | 2 |
| 5 KFZ-Elektrik | Hochvolt-Batterie und Batteriemanagement (HV-Hinweis oben) | 11 | 2 | 1 |
| 5 KFZ-Elektrik | HV-Schütze, Vorladung und Zwischenkreis (HV-Hinweis oben) | 11 | 3 | 1 |
| 5 KFZ-Elektrik | E-Maschine, Wechselrichter und Rekuperation (HV-Hinweis oben) | 11 | 3 | 2 |
| 5 KFZ-Elektrik | DC/DC-Wandler, 12-V-Bordnetz und HV-Nebenverbraucher (HV-Hinweis oben) | 11 | 3 | 1 |
| 5 KFZ-Elektrik | Laden mit Wechsel- und Gleichstrom (AC/DC) (HV-Hinweis oben) | 12 | 3 | 1 |
| 5 KFZ-Elektrik | Hybridantriebe: Bauarten und Betriebszustände (HV-Hinweis oben) | 11 | 2 | 1 |
| 5 KFZ-Elektrik | Xenon, LED und Licht nachrüsten | 13 | 2 | 2 |
| 6 Fahrwerk | Hydraulische Bremsanlage und Bremsflüssigkeit | 10 | 2 | 1 |
| 6 Fahrwerk | Bremsprüfung, ABS/ESP und Ersatzteile | 11 | 2 | 1 |
| 6 Fahrwerk | Lenksysteme: mechanisch, hydraulisch, elektrisch, elektronisch | 9 | 1 | 1 |
| 6 Fahrwerk | Lenkgeometrie und Fahrwerksvermessung | 10 | 2 | 1 |
| 6 Fahrwerk | Wiederkehrende Begutachtung nach § 57a KFG („Pickerl“) | 10 | 2 | 1 |
| 6 Fahrwerk | Federung und Dämpfung: Prüfung, Fehler, Tieferlegung | 9 | 1 | 1 |
| 7 KFZ-Elektronik | OBD-Diagnose: Stecker, Protokolle, Fehlercodes und Zugangsrecht | 9 | 1 | 1 |
| 7 KFZ-Elektronik | Steuergeräte: Versorgung, Pinbelegung, Codierung und Programmierung | 10 | 1 | 1 |
| 7 KFZ-Elektronik | ABS und ESP: Raddrehzahlsensoren, Regelung und Diagnose | 10 | 1 | 1 |
| 7 KFZ-Elektronik | Airbag, Gurtstraffer und Fahrerassistenzsysteme (ADAS) (HV-Hinweis oben) | 11 | 1 | 2 |
| 7 KFZ-Elektronik | Komfortsysteme, Wegfahrsperre und eCall | 11 | 1 | 1 |
| 7 KFZ-Elektronik | Elektrische Parkbremse und Sitzheizung | 14 | 2 | 1 |
| 7 KFZ-Elektronik | Infotainment, Antennen, Lautsprecher und Innenraumüberwachung | 16 | 3 | 1 |
| 8 Sicherheit, Gesundheit, Umwelt | Arbeitnehmerschutz im Betrieb: Pflichten, Evaluierung, Unterweisung | 9 | 1 | 1 |
| 8 Sicherheit, Gesundheit, Umwelt | Arbeitsmittel und Arbeitsstoffe sicher einsetzen (HV-Hinweis oben) | 9 | 1 | 1 |
| 8 Sicherheit, Gesundheit, Umwelt | Kältemittel, Klimaservice und Fahrzeuge mit Gas- oder HV-Antrieb (HV-Hinweis oben) | 9 | 1 | 1 |
| 8 Sicherheit, Gesundheit, Umwelt | Brandschutz, Fluchtwege und Erste Hilfe (HV-Hinweis oben) | 9 | 2 | 1 |
| 8 Sicherheit, Gesundheit, Umwelt | Abfall und Gewässerschutz in der Kfz-Werkstatt (HV-Hinweis oben) | 9 | 1 | 1 |

## Paket M8: Fachgespräch-Trainer, Probeprüfungen Modul 3, Zeichenaufgabe, Messstrategie

- **Lernergebnisse als Daten** (`LE_2A`, `LE_2B`, `PROBE` im Kern): wörtlich aus der Prüfungsordnung (§ 10 Abs. 2, § 11 Abs. 3,
  §§ 13–16), automatisch gegen den PDF-Text geprüft. Zeiten und Anzahlen (20–30, 45–60, 120/140, 60/90, 45/60 Minuten;
  10–18 Lernergebnisse; 3 von 6 Wahl-Lernergebnissen) stehen in `FACTS.meister.gegenstaende`. Die Zuordnung der
  Lernergebnisse zu App-Themen ist eine Lernhilfe der App.
- **Fachgespräch-Trainer** (`#/fachgespraech`): Teil A mit allen 5 Lernergebnissen, Teil B mit 10 bis 18 zufällig gezogenen.
  Je Lernergebnis ein Gesprächsanlass aus einem geprüften Fall, Leitfragen je Bewertungskriterium (ohne eigene
  Fachaussagen), in Teil B eine Zusatzfrage zu Konflikt- und Stresssituationen, Gesprächsuhr mit Mindestdauer und Ende,
  Selbsteinschätzung je Kriterium. Die App vergibt keine Note (§ 19: Schulnoten durch die Kommission).
- **Probeprüfungen Modul 3** (`#/probe`): Fachtechnologie, Planung und Technisches Zeichnen, Fachkalkulation,
  Schadenskalkulation. Fälle je Lernergebnis ohne Doppel (`probeZiehen`), Fachkalkulation nur Rechenfälle, Uhr mit
  geplanter Zeit und spätestem Ende nach der Prüfungsordnung, Auswertung in Prozent je Lernergebnis, kein Notenschlüssel.
- **Zeichenaufgabe** (`#/zeichnen/<id>`, auch als Teil der Probeprüfung Planung und Zeichnen): auf Papier zeichnen, danach
  Selbstkontrolle mit Prüfpunkten je Kriterium nach § 14 Abs. 2. Die Prüfpunkte stammen aus dem Thema „Planskizze und
  Schaltplan“ und aus § 11 KDV 1967.
- **„Wo misst du als Nächstes?“** (`typ: "naechste"`, Fälle `gsk-w1` bis `gsk-w3`): Messpunkte selbst wählen, jeder Wert
  kommt aus dem Schaltungsmodell. Richtig ist nur der richtige Befund mit den beweisenden Messungen und höchstens so vielen
  Messungen, wie die Halbierungsmethode im ungünstigsten Fall braucht. Ein geratener Befund zählt nicht.
- **Export im Artefakt-Viewer:** Dort speichert die Fähigkeit `downloads` die Fortschrittsdatei (der Betrachter bestätigt);
  im Browser bleibt der normale Download.
- **Offene TODO-PRÜFEN erledigt:** OVE R 19 (Stufen-Kurzbeschreibungen aus dem Vorwort der Ausgabe 2021, Stufen der Ausgabe
  2024 laut Inhaltsverzeichnis, Zusätze der AUVA M 410), CAN-Pegel (NXP TJA1042, Microchip MCP2561/2), Anhänger-Pin 12
  (Erich Jaeger: reserviert, ISO 11446:2012). Korrigiert: Sichtprüfung der CNG-Zylinder nach dem geltenden Wortlaut der
  UN R110 (die frühere „zugelassene oder anerkannte Stelle“ steht dort nicht mehr).

## Paket P13: Hochvolt vertiefen, Lücken aus P10 bis P12

- **Sechs Hochvolt-Themen** in `inhalte/hochvolt.json` (Bereich 5, alle mit `"hv": true` und Sicherheitshinweis oben):
  HV-Batterie und Batteriemanagement, HV-Schütze und Vorladung, E-Maschine/Wechselrichter/Rekuperation, DC/DC-Wandler und
  HV-Nebenverbraucher, Laden AC/DC, Hybridantriebe. 67 Fälle, 190 Fachwerte mit wörtlichem Zitat (u. a. UN R100, AFIR in der
  konsolidierten Fassung vom 08.01.2026, VO (EU) 2017/1151, UNECE M.R.2, Leitfaden Zentral-Arbeitsinspektorat/AUVA, BG Verkehr, TI, Infineon, Beckhoff, TU Darmstadt).
  Schaltreihenfolge, Schwellen, Zellgrenzen und Wartezeiten eines Fahrzeugs stehen nur als „nach Herstellervorgabe“.
- **Labor Vorladung** (`vorladung`, im Thema HV-Schütze): RC-Ladung über den Vorladewiderstand, mit und ohne Vorladung, Leckpfad
  als Fehler (`K.vorladung`, `K.vorladeZeit`; Ersatzspannungsquelle U·Rp/(R+Rp), τ = (R ∥ Rp)·C). Alle Bauteilwerte und die
  Schwelle 95 % sind Rechenbeispiele; Zweck der Vorladung nach TI SLVAFB0.
- **Labor Ladesignal** (`ladesignal`, im Thema Laden): Control Pilot mit Zuständen A bis E, Tastgrad → höchstzulässiger Strom,
  Kabelkodierung am Proximity Pilot, Fehler „Diode fehlt“ und „CP gegen PE“ (`K.cpPegel`, `K.cpStrom`, `K.ppStrom`,
  `K.acLeistung`). Werte aus TI TIDUFE6A und Beckhoff EL6761 (Status sekundär, IEC 61851-1 selbst nicht eingesehen);
  Diodenspannung 0,7 V und Ladeleistung sind Rechenbeispiele. Die Tastgradtabelle springt bei 85 % von 51 A auf über 52,5 A;
  die Bereichsangabe „51 A to 80 A“ der Quellen ist dort ungenau.
- **Inhaltsthemen mit Labor:** Ein Thema in `inhalte/*.json` kann `"animation": "<name>"` tragen; dann zeigt es den Reiter
  Animation mit `LABORE[name]`.
- **Lücken aus P10 bis P12 geschlossen:** Thema „E-Gas und Glühanlage“ (Bereich 3, EGAS-Überwachungskonzept, BERU, Hella,
  Pierburg) und „Elektrische Parkbremse und Sitzheizung“ (Bereich 7, UN R13-H, TRW/ZF, Hella). Kupplung mit Rechenfall
  übertragbares Moment (TU Darmstadt). Noch offen laut [docs/LEHRPLAN.md](docs/LEHRPLAN.md): eigene Themen zu Luftmassen-,
  Saugrohrdruck- und Klopfsensor, Infotainment/Antennen/Lautsprecher, Innenraumüberwachung (inzwischen erledigt, siehe unten).

## Restlücken P10 und P12

- **Luftmassenmesser, Saugrohrdruck- und Klopfsensor** (Bereich 3): Verfahren der Lasterfassung (α-n, p-n, Luftmassenmessung),
  Heißfilm-Luftmassenmesser mit analogem, Frequenz- oder digitalem Ausgang, ratiometrischer Drucksensor (Kennlinie am Beispiel
  NXP MPX4250A), Klopfsensor und Klopfregelung, Diagnose nach Hella und Pierburg. 15 Fälle, 3 Rechenfälle.
- **Infotainment, Antennen, Lautsprecher und Innenraumüberwachung** (Bereich 7): Headunit und Verstärker, MOST-Ring mit
  Ringbruchdiagnose, Antennenverstärker mit Versorgung über das Koaxialkabel, Diversity, Fakra-Codierung, Impedanz und
  Leistung, Masseschleife, Diebstahlwarnanlage nach UN R116/R163 (Signaldauer, Abschalten der Innenraumüberwachung,
  höchstens 10 Alarme je Scharfschaltung). 16 Fälle, 3 Rechenfälle.
- Damit sind P10 bis P13 laut [docs/LEHRPLAN.md](docs/LEHRPLAN.md) abgeschlossen.

## Paket M9: Meisterarbeit-Trainer (Modul 1 Teil B)

- **Lernergebnisse als Daten** (`MEISTERARBEIT` im Kern): § 7 Abs. 1 (Verarbeitungs- und Verbindungstechniken, 2
  Lernergebnisse) und § 8 Abs. 1 und 2 (KFZ-Technik, 10 Pflicht- und 10 Wahl-Lernergebnisse) wörtlich aus der
  Prüfungsordnung, gegen den PDF-Text geprüft. § 8 Abs. 2 Z 7 weicht im Wortlaut von § 11 Abs. 3 Z 17 ab („prüfen sowie
  einfache Reparaturen“); die App übernimmt den Wortlaut von § 8, ein Test sichert das ab. Zeiten (8 h, Ende nach 9 h;
  16 h, Ende nach 17 h) und die Wahl von 4 bis 7 Lernergebnissen stehen in `FACTS.meister.gegenstaende`.
- **Meisterarbeit-Trainer** (`#/meisterarbeit`): Die App zieht wie die Kommission die Wahl-Lernergebnisse (Anzahl
  wählbar oder zufällig 4 bis 7). Zeitplan je Auftrag mit Prüfung gegen die Aufgabenzeit und das späteste Ende
  (`zeitplanPruefen`), Arbeitskarte je Auftrag (Kundenauftrag, Befund, Gutachten/Kostenvoranschlag, Leistungen,
  Endkontrolle, Übergabe), Leitfragen und Selbstkontrolle nach den sechs Bewertungskriterien von § 7 Abs. 2 bzw. § 8 Abs. 3.
  Der Stand gehört zum Fortschritt (Export, Import und „Fortschritt löschen“ schließen ihn ein) und wird beim Laden
  geprüft: nur Lernergebnisse aus dem Kern, bekannte Felder, Minuten höchstens bis zum Prüfungsende. Eine ausgefüllte
  Meisterarbeit wird erst nach Rückfrage ersetzt; schreibt ein zweites Fenster, übernimmt dieses Fenster dessen Stand. Nach dem Beenden gibt es eine Auswertung ohne Note und eine Druckansicht der
  Arbeitskarten. Aufträge mit HV-Bezug zeigen den Sicherheitshinweis oben.
- **Grenze:** Die Meisterarbeit ist eine praktische Prüfung am Fahrzeug. Der Trainer übt Planung, Zeiteinteilung und
  Dokumentation, nicht die Arbeit selbst; Herstellervorgaben und Sollwerte kommen aus den Unterlagen des Fahrzeugs.

## Paket M10: Lange Prüfungsfälle Modul 3

- **Fünf Kundenaufträge mit 4 bis 7 Schritten** (`#/langfall`, Daten in `inhalte/langfaelle.json`): Batterie nach
  Standzeit leer (Ruhestrom, Kostenvoranschlag, Konsumentenschutz), Pkw zieht beim Bremsen (Prüfstand, Abbremsung,
  § 57a-Mangel, Zurückbehaltungsrecht), Unfallschaden (Direktanspruch, Reparaturkosten, Totalschaden, Zeitwert,
  Wrackerlös nach OGH-Rechtssätzen), Partikelfilter verstopft (Ursachen, Befund, Kostenvoranschlag, Manipulation,
  Warnpflicht) und Laden zu Hause zu langsam (Tastgrad, Ladeleistung, Fehlerbilder am Control Pilot, mit HV-Hinweis).
- **Jeder Schritt ist ein normaler Fall** (Auswahl oder Zahl mit Fehlbildern) und nennt in `belege` die Fachwerte
  (`gruppe.key`), auf denen er beruht. Die App zeigt nach jedem Schritt Lösung, Begründung und diese Fachwerte mit Quelle.
  Messwerte und Preise sind als Rechenbeispiel gekennzeichnet. Die Langfälle nutzen nur bereits geprüfte Fachwerte und
  Thementexte, es gibt keine neuen Fachaussagen.
- **Tests:** Jeder Beleg löst in FACTS auf, Schritt-IDs kollidieren nicht mit Themenfällen, alle Rechenwerte werden
  unabhängig aus FACTS bzw. den Modellen nachgerechnet (z. B. Tastgrad über `cpStrom`, Ladeleistung über `acLeistung`).
  Das Ergebnis je Fall steht im Fortschritt und in der Exportdatei, aber nur für vollständig bearbeitete Fälle. Der
  Bearbeitungsstand liegt im Speicher der Seite und zusätzlich in sessionStorage; er wird beim Laden geprüft (kein Sprung
  über unbeantwortete Schritte).
- **Grenze:** Echte Prüfungsaufgaben in Modul 3 sind offen gestellt. Die App gibt Antworten zur Auswahl vor und empfiehlt,
  vorher die eigene Lösung mit Rechenweg aufzuschreiben.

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

Deploy: siehe [DEPLOY.md](DEPLOY.md).
