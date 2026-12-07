# Lehrplan-Abgleich und Ausbau-Fahrplan

Ziel: Die App soll das **komplette Elektrik- und Elektronikwissen** des Lehrberufs Kraftfahrzeugtechnik abdecken,
vom Grundmodul bis zum Spezialmodul Systemelektronik und den Hochvolt-Antrieben. Dieses Dokument ordnet die
Positionen aus Ausbildungsordnung und Lehrplan den vorhandenen und geplanten Themen zu. Nicht-elektrische Inhalte
wie Mechanik, Fahrwerk, Werkstoffe oder Betriebswirtschaft gehören nicht zum Umfang dieser App.

## Grundlagen (Rechtstexte)

| Kürzel | Dokument | Fundstelle |
|---|---|---|
| AO | Kraftfahrzeugtechnik-Ausbildungsordnung, BGBl. II Nr. 408/2008 idF BGBl. II Nr. 141/2013 und Nr. 276/2020 (Modullehrberuf; Grundmodul, Hauptmodule PKW / NFZ / Motorrad, Spezialmodule Systemelektronik (S1) und Hochvolt-Antriebe (S2)); Gesetzesnummer 20006084 | https://www.ris.bka.gv.at/Dokumente/BgblAuth/BGBLA_2008_II_408/BGBLA_2008_II_408.pdf |
| LP-B | Rahmenlehrpläne für Berufsschulen, BGBl. II Nr. 211/2016 idF BGBl. II Nr. 349/2020 | https://www.ris.bka.gv.at |
| LP-St | Landeslehrplan Steiermark, Anlage 73, BGBl. II Nr. 296/2023 (Kompetenzbereiche, Spezialmodule „Systemelektronik oder Hochvolt-Antriebe“) | https://www.ris.bka.gv.at |

**Geprüft im RIS (06.12.2026):**
- Das Spezialmodul **Hochvolt-Antriebe (S2)** steht regulär in der AO: § 1 Abs. 3 „1. Systemelektronik (S1) 2. Hochvolt-Antriebe (S2)“
  (https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40224159/NOR40224159.html). Eingeführt wurde es mit BGBl. II Nr. 141/2013
  ab 1. Jänner 2015 als Ausbildungsversuch (§ 1 Abs. 3a, befristet bis 30. Juni 2020). BGBl. II Nr. 276/2020 hat die Befristung
  gestrichen („§ 1 Abs. 3a entfällt.“), seither ist es Regelausbildung
  (https://www.ris.bka.gv.at/Dokumente/BgblAuth/BGBLA_2020_II_276/BGBLA_2020_II_276.html).
- Die Berufsbildpositionen (§ 3 Abs. 3, 12 Positionen) stehen unten in der Tabelle „Hochvolt-Antriebe“
  (https://www.ris.bka.gv.at/Dokumente/Bundesnormen/NOR40224160/NOR40224160.html).
- **Neu ab 2027:** Die **Fahrzeugtechnik-Ausbildungsordnung**, BGBl. II Nr. 195/2026, richtet den Lehrberuf Fahrzeugtechnik „als
  Schwerpunktlehrberuf mit einer Lehrzeit von vier Jahren“ ein, ohne Spezialmodule. Hochvolt ist dort Pflichtinhalt
  (Kompetenzbereich „Umgang mit Hochvolt-Systemen“). Sie tritt mit Ausnahme der §§ 4 bis 13 mit 1. Jänner 2027 in Kraft, die §§ 4
  bis 13 (Prüfung) mit 1. Jänner 2031. Die Kraftfahrzeugtechnik-AO tritt mit Ablauf des 31. Dezember 2026 außer Kraft, ihre
  §§ 4 bis 15 mit Ablauf des 31. Dezember 2030; laufende Lehrverhältnisse nach Maßgabe von § 14 Abs. 7
  (https://www.ris.bka.gv.at/Dokumente/BgblAuth/BGBLA_2026_II_195/BGBLA_2026_II_195.html).
- Für die **Meisterprüfung** ändert das nichts: Sie richtet sich nach der Meisterprüfungsordnung (siehe MEISTERPRUEFUNG-AT.md).

## Positionen und Abdeckung

Legende: ✅ vorhanden · 🟡 teilweise · ⬜ geplant (Paket in Klammern)

### Grundmodul und Hauptmodul PKW (AO)

| Position (sinngemäß, AO) | Thema in der App | Stand |
|---|---|---|
| Grundkenntnisse der berufsspezifischen Elektrik und Elektronik | Grundstromkreis, Reihen-/Parallelschaltung, Diode, Relais | ✅ |
| | Kondensator, Spule/Induktion, Transistor/MOSFET (NPN, PNP, N- und P-Kanal, Low-/High-Side), Z-Diode/LED | ✅ (P8) |
| Lesen von Schaltplänen und Anschlussplänen | Klemmenbezeichnungen | 🟡 |
| | Schaltplan lesen (Symbole, Strompfade, Stromlaufplan nach Strompfaden) | 🟡 (P9: Stromlaufplan in aufgelöster Darstellung am Beispiel Beleuchtung ✅; Schaltzeichen nach Norm offen, Normtext nicht eingesehen) |
| Messen berufsspezifischer Größen mit elektrischen und elektronischen Mess- und Prüfgeräten | Multimeter in allen Netzlisten-Laboren, Oszillogramme bei Sensoren, Generator und Bussen | 🟡 |
| | Ruhestrommessung, Spannungsfallmessung | ✅ (P7) |
| | Oszilloskop-Grundlagen (Zeitbasis, Trigger, Kopplung, Tastkopf) | ✅ (P8) |
| | Stromzange (bei der Ruhestrommessung) | ✅ (P7) |
| Spannungserzeuger: Starterbatterien, Generatoren | Generator, Ladesystem | ✅ |
| | Starterbatterie (Ruhespannung, Ladezustand, Batteriesensor) | ✅ (P7) |
| Verbraucher, Bordnetz | Startsystem, Elektromotoren | ✅ |
| | Leitungen (Querschnitt, Spannungsfall), Sicherungen | ✅ (P7) |
| Beleuchtung, Leuchtmittel | Halogen/Xenon/LED, Scheinwerfereinstellung, Leuchtweitenregelung, Blinker, Anhängersteckdose | ✅ (P9: Scheinwerfereinstellung, Leuchtweitenregelung, Blinker, Anhängersteckdose, Halogen-Datenblatt ✅; Xenon und LED im Thema „Xenon, LED und Licht nachrüsten“ ✅ seit Paket 10) |
| Zündanlagen | Zündspule, Zündzeitpunkt, Zündoszillogramm | ✅ (P10: Thema Zündanlage) |
| Kraftstoff-, Gemischaufbereitungs-, Einspritz- und Abgasanlagen (elektrischer Teil) | Sensoren (NTC, Hall, Induktivgeber, Lambdasonde), PWM-Aktoren | 🟡 |
| | Einspritzventile, Luftmasse/Saugrohrdruck, Klopfsensor, E-Gas, Glühanlage | ✅ (P10: Einspritzventile, E-Gas und Glühanlage, Luftmassenmesser, Saugrohrdruck- und Klopfsensor) |
| Sicherheitselektronik | ABS/ESP-Raddrehzahlsensoren, Airbag, Reifendruckkontrolle, EPS, elektrische Parkbremse, Kalibrierung Fahrerassistenz | ✅ (P11: ABS/ESP, Airbag und ADAS, RDKS, Lenksysteme, elektrische Parkbremse) |
| Komfort- und Kommunikationselektronik | Bussysteme CAN, LIN, FlexRay, CAN FD/XL, Ethernet | ✅ |
| Diebstahlschutzsysteme | Wegfahrsperre, Diebstahlwarnanlage | ✅ (P12: Thema Komfortsysteme, Wegfahrsperre und eCall) |
| Fehlerdiagnose mit computergestützten Diagnosemethoden | Trainingsfälle mit Messwerten in allen Themen | 🟡 |
| | OBD, Fehlerspeicher, Freeze Frame, Gateway | ✅ (P10/P12: OBD-Diagnose, Steuergeräte) |

### Spezialmodul Systemelektronik (AO, Pos. 1–10)

| Pos. | Inhalt | Thema in der App | Stand |
|---|---|---|---|
| 1 | Mess-, Steuer- und Regeltechnik | PWM, Generatorregler | 🟡 |
| | | Regelkreis-Grundlagen (Soll, Ist, Stellgröße) am Beispiel Lambdaregelung und Klimaregelung | ✅ (Abgasnachbehandlung, Komfortsysteme, Sitzheizung) |
| 2, 3 | Komfortelektronik: Klimatisierung und Heizung, Zentralverriegelung, Fensterheber, Sitzheizung, Navigation | Fensterheber (Elektromotoren), Komfortsysteme, Sitzheizung, Infotainment mit GNSS | ✅ |
| | | Zentralverriegelung, Einklemmschutz, Klima- und Heizungselektrik, Sitzheizung | ✅ (P12) |
| 4, 5 | Diebstahlschutz: Wegfahrsperre, Alarmanlage, Innenraumüberwachung | Komfortsysteme, Wegfahrsperre und eCall; Infotainment, Antennen, Lautsprecher und Innenraumüberwachung | ✅ (P12: Wegfahrsperre, Alarmanlage nach UN R116/R163, Innenraumüberwachung) |
| 6, 7 | Audiovisuelle Telekommunikation und Unterhaltungselektronik | Infotainment, Antennen, Lautsprecher, Ruhestrom durch Steuergeräte | ✅ (P12: Thema Infotainment, Antennen, Lautsprecher; Ruhestrom P7) |
| 8, 9 | On-Board-, Motormanagement- und BUS-Systeme; Anzeigen auswerten und reparieren | Bussysteme | ✅ |
| | | Motormanagement, Fehlerspeicher | ✅ (P10) |
| 10 | Kundenberatung zu Bedienung und Programmierung | (nicht als Fachwissen abbildbar) | – |

### Spezialmodul Hochvolt-Antriebe (AO § 3 Abs. 3, Pos. 1–12)

Berufsbildpositionen laut RIS (Kurzfassung): 1 Mess-, Steuer- und Regeltechnik · 2–4 Aufbau und Funktion von Fahrzeugen mit
alternativen Antrieben, der Antriebe (Elektro, Hybrid, Brennstoffzelle) und ihrer Energiespeicher · 5–6 Diagnose und
Mitarbeit bei Prüf-, Montage- und Wartungsarbeiten an alternativen Antrieben · 7 Sicherheitskonzepte (Trennung der
Spannungsnetze, farbliche Kennzeichnung der HV-Kabel, Kennzeichnung der Komponenten, HV-Batterie, Service-Stecker) · 8 Umgang
mit HV-Komponenten (Spannungsfreischalten, Feststellen der Spannungsfreiheit, Sichern) · 9–10 Diagnose und Mitarbeit an
HV-Komponenten · 11 Normen und rechtliche Bestimmungen · 12 Sicherheitsvorschriften.


| Inhalt (LP-St) | Thema in der App | Stand |
|---|---|---|
| Sicherheitsvorschriften für Hochvolt-Systeme | Freischalten, Isolationsmessung, Potenzialausgleich, Pilotlinie | ✅ |
| Energiespeichersysteme | HV-Batterie, Zellen, BMS, Schütze und Vorladung | ✅ (P13, mit Labor Vorladung) |
| Antriebe und Steuerungssysteme | E-Maschine, Inverter, DC/DC-Wandler, Rekuperation, Hybridarten | ✅ (P13) |
| Laden | AC/DC-Laden, Control Pilot, Proximity, Steckertypen | ✅ (P13, mit Labor Ladesignal) |

### Lehrabschlussprüfung (AO § 4 ff.)

| Prüfungsgegenstand | Abdeckung |
|---|---|
| Kraftfahrzeugtechnik – Kraftfahrzeugelektrik und -elektronik, Diagnose | Themen, Trainingsfälle, Prüfungsmodus |
| Angewandte Mathematik – Berechnungen zu elektrischen und elektronischen Schaltungen | Netzlisten-Labore rechnen U, I, R, P; Rechentraining mit eigener Eingabe ✅ (P8) |
| Fachzeichnen – elektrische Schaltskizze | 🟡 Schaltplan lesen (P9 ✅); selbst zeichnen und Schaltzeichen nach Norm offen |

## Pakete

Jedes Paket folgt demselben Ablauf. Fachwerte werden vor dem Einbau per Websuche geprüft und kommen mit Quelle und
Status in FACTS. Dazu gehören Rechenmodell mit Unit-Tests, Labor, Trainingsfälle, Rauchtest, README und
Cache-Version.

| Paket | Inhalt | Gebiet |
|---|---|---|
| P7 ✅ | Starterbatterie, Ruhestrommessung, Spannungsfallmessung, Leitungen und Sicherungen | Bordnetz und Messen |
| P8 ✅ | Kondensator, Spule, Transistor/MOSFET, Z-Diode/LED, Oszilloskop-Grundlagen, Rechentraining | Grundlagen |
| P9 ✅ | Schaltplan lesen (Schaltzeichen, Stromlaufplan in aufgelöster Darstellung) am Beispiel Beleuchtung; Leuchtmittel, Scheinwerfer und Leuchtweitenregelung, Blinker, Anhängersteckdose | Grundlagen / Beleuchtung |
| P10 ✅ | Zündanlage, Einspritzventile, Motorsensoren (Luftmassenmesser, Saugrohrdruck, Klopfsensor), E-Gas, Glühanlage, OBD und Fehlerspeicher | Motormanagement |
| P11 ✅ | Raddrehzahlsensoren ABS/ESP, Airbag, Reifendruckkontrolle, EPS, elektrische Parkbremse, Fahrerassistenz | Sicherheitselektronik |
| P12 ✅ | Zentralverriegelung, Einklemmschutz, Klima/Heizung, Sitzheizung, Wegfahrsperre/DWA mit Innenraumüberwachung, Infotainment mit Antennen und Lautsprechern, Gateway | Komfort- und Systemelektronik |
| P13 ✅ | HV-Batterie/BMS, Schütze und Vorladung, E-Maschine/Inverter, DC/DC, Laden AC/DC, Hybridarten | Hochvolt |

„Schaltplan lesen“ wurde von P8 nach P9 verschoben: Schaltzeichen und Stromlaufpläne werden dort an den echten
Beleuchtungsschaltungen geübt, und die Normgrundlage (Schaltzeichen, Kennzeichnung) wird vorher eigens geprüft.

Die Reihenfolge folgt der Ausbildung: Bordnetz und Grundlagen zuerst, weil spätere Systeme darauf aufbauen.

Seit Paket M0 ist die App nach den Qualifikationsbereichen der Meisterprüfungsordnung gegliedert. Die Pakete P9 bis P13
bleiben gültig und gehen im Ausbauplan der Meister-App auf, siehe [MEISTERPRUEFUNG-AT.md](MEISTERPRUEFUNG-AT.md).
