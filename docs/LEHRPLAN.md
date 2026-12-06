# Lehrplan-Abgleich und Ausbau-Fahrplan

Ziel: Die App soll das **komplette Elektrik- und Elektronikwissen** des Lehrberufs Kraftfahrzeugtechnik abdecken,
vom Grundmodul bis zum Spezialmodul Systemelektronik und den Hochvolt-Antrieben. Dieses Dokument ordnet die
Positionen aus Ausbildungsordnung und Lehrplan den vorhandenen und geplanten Themen zu. Nicht-elektrische Inhalte
wie Mechanik, Fahrwerk, Werkstoffe oder Betriebswirtschaft gehören nicht zum Umfang dieser App.

## Grundlagen (Rechtstexte)

| Kürzel | Dokument | Fundstelle |
|---|---|---|
| AO | Kraftfahrzeugtechnik-Ausbildungsordnung, BGBl. II Nr. 408/2008 (Modullehrberuf; Grundmodul, Hauptmodule PKW / NFZ / Motorrad, Spezialmodul Systemelektronik) | https://www.ris.bka.gv.at/Dokumente/BgblAuth/BGBLA_2008_II_408/BGBLA_2008_II_408.pdf |
| LP-B | Rahmenlehrpläne für Berufsschulen, BGBl. II Nr. 211/2016 idF BGBl. II Nr. 349/2020 | https://www.ris.bka.gv.at |
| LP-St | Landeslehrplan Steiermark, Anlage 73, BGBl. II Nr. 296/2023 (Kompetenzbereiche, Spezialmodule „Systemelektronik oder Hochvolt-Antriebe“) | https://www.ris.bka.gv.at |

**Prüfen:** Der LP-St nennt neben Systemelektronik auch das Spezialmodul **Hochvolt-Antriebe**. Es wurde 2015 als
Ausbildungsversuch eingeführt; das ibw hat es evaluiert:
https://ibw.at/en/resource/download/2960/ibw-bericht-evaluierungsbericht-kfz-technik-spezialm-hochvolt,pdf.
Die AO von 2008 kennt nur Systemelektronik. Der aktuell gültige Wortlaut steht in der konsolidierten Fassung im RIS.
Bis dahin sind die Hochvolt-Positionen unten aus dem LP-St übernommen.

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
| Beleuchtung, Leuchtmittel | Halogen/Xenon/LED, Scheinwerfereinstellung, Leuchtweitenregelung, Blinker, Anhängersteckdose | 🟡 (P9: Scheinwerfereinstellung, Leuchtweitenregelung, Blinker, Anhängersteckdose, Halogen-Datenblatt ✅; Xenon und LED-Scheinwerfer offen) |
| Zündanlagen | Zündspule, Zündzeitpunkt, Zündoszillogramm | ⬜ (P10) |
| Kraftstoff-, Gemischaufbereitungs-, Einspritz- und Abgasanlagen (elektrischer Teil) | Sensoren (NTC, Hall, Induktivgeber, Lambdasonde), PWM-Aktoren | 🟡 |
| | Einspritzventile, Luftmasse/Saugrohrdruck, Klopfsensor, E-Gas, Glühanlage | ⬜ (P10) |
| Sicherheitselektronik | ABS/ESP-Raddrehzahlsensoren, Airbag, Reifendruckkontrolle, EPS, elektrische Parkbremse, Kalibrierung Fahrerassistenz | ⬜ (P11) |
| Komfort- und Kommunikationselektronik | Bussysteme CAN, LIN, FlexRay, CAN FD/XL, Ethernet | ✅ |
| Diebstahlschutzsysteme | Wegfahrsperre, Diebstahlwarnanlage | ⬜ (P12) |
| Fehlerdiagnose mit computergestützten Diagnosemethoden | Trainingsfälle mit Messwerten in allen Themen | 🟡 |
| | OBD, Fehlerspeicher, Freeze Frame, Gateway | ⬜ (P10/P12) |

### Spezialmodul Systemelektronik (AO, Pos. 1–10)

| Pos. | Inhalt | Thema in der App | Stand |
|---|---|---|---|
| 1 | Mess-, Steuer- und Regeltechnik | PWM, Generatorregler | 🟡 |
| | | Regelkreis-Grundlagen (Soll, Ist, Stellgröße) am Beispiel Lambdaregelung und Klimaregelung | ⬜ (P10/P12) |
| 2, 3 | Komfortelektronik: Klimatisierung und Heizung, Zentralverriegelung, Fensterheber, Sitzheizung, Navigation | Fensterheber (Elektromotoren) | 🟡 |
| | | Zentralverriegelung, Einklemmschutz, Klima- und Heizungselektrik, Sitzheizung | ⬜ (P12) |
| 4, 5 | Diebstahlschutz: Wegfahrsperre, Alarmanlage, Innenraumüberwachung | | ⬜ (P12) |
| 6, 7 | Audiovisuelle Telekommunikation und Unterhaltungselektronik | Infotainment, Antennen, Lautsprecher, Ruhestrom durch Steuergeräte | ⬜ (P12) |
| 8, 9 | On-Board-, Motormanagement- und BUS-Systeme; Anzeigen auswerten und reparieren | Bussysteme | ✅ |
| | | Motormanagement, Fehlerspeicher | ⬜ (P10) |
| 10 | Kundenberatung zu Bedienung und Programmierung | (nicht als Fachwissen abbildbar) | – |

### Hochvolt-Antriebe (LP-St)

| Inhalt (LP-St) | Thema in der App | Stand |
|---|---|---|
| Sicherheitsvorschriften für Hochvolt-Systeme | Freischalten, Isolationsmessung, Potenzialausgleich, Pilotlinie | ✅ |
| Energiespeichersysteme | HV-Batterie, Zellen, BMS, Schütze und Vorladung | ⬜ (P13) |
| Antriebe und Steuerungssysteme | E-Maschine, Inverter, DC/DC-Wandler, Rekuperation, Hybridarten | ⬜ (P13) |
| Laden | AC/DC-Laden, Control Pilot, Proximity, Steckertypen | ⬜ (P13) |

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
| P10 | Zündanlage, Einspritzventile, Motorsensoren, E-Gas, Glühanlage, OBD und Fehlerspeicher | Motormanagement |
| P11 | Raddrehzahlsensoren ABS/ESP, Airbag, Reifendruckkontrolle, EPS, elektrische Parkbremse, Fahrerassistenz | Sicherheitselektronik |
| P12 | Zentralverriegelung, Einklemmschutz, Klima/Heizung, Sitzheizung, Wegfahrsperre/DWA, Infotainment, Gateway | Komfort- und Systemelektronik |
| P13 | HV-Batterie/BMS, Schütze und Vorladung, E-Maschine/Inverter, DC/DC, Laden AC/DC, Hybridarten | Hochvolt |

„Schaltplan lesen“ wurde von P8 nach P9 verschoben: Schaltzeichen und Stromlaufpläne werden dort an den echten
Beleuchtungsschaltungen geübt, und die Normgrundlage (Schaltzeichen, Kennzeichnung) wird vorher eigens geprüft.

Die Reihenfolge folgt der Ausbildung: Bordnetz und Grundlagen zuerst, weil spätere Systeme darauf aufbauen.

Seit Paket M0 ist die App nach den Qualifikationsbereichen der Meisterprüfungsordnung gegliedert. Die Pakete P9 bis P13
bleiben gültig und gehen im Ausbauplan der Meister-App auf, siehe [MEISTERPRUEFUNG-AT.md](MEISTERPRUEFUNG-AT.md).
