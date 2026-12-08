#!/usr/bin/env node
/* Browser-Rauchtest des Trainers (Playwright/Chromium).
 *   node tools/smoke.cjs [--shots <ordner>]
 * Startet einen kleinen statischen Server auf einem freien Port (nur localhost),
 * bedient Labor, Multimeter, Fehlereinbau, Trainingsfall, Fachwerte,
 * Export/Import und prüft den Offline-Betrieb über den Service Worker.
 * Exit-Code 1 bei Laufzeitfehlern oder falschen Messwerten. */
"use strict";
const http = require("http"), fs = require("fs"), path = require("path");
let chromium;
try { ({ chromium } = require("playwright")); } catch (e) { console.error("Playwright fehlt."); process.exit(2); }

const ROOT = path.resolve(__dirname, "..");
const TYPEN = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".webmanifest": "application/manifest+json",
                ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json" };
const shotsIdx = process.argv.indexOf("--shots");
const SHOTS = shotsIdx > 0 ? process.argv[shotsIdx + 1] : null;

const server = http.createServer((req, res) => {
  const url = decodeURIComponent(req.url.split("?")[0]);
  const datei = path.join(ROOT, url === "/" ? "index.html" : url);
  if (!datei.startsWith(ROOT) || !fs.existsSync(datei) || fs.statSync(datei).isDirectory()) { res.writeHead(404); res.end(); return; }
  res.writeHead(200, { "Content-Type": TYPEN[path.extname(datei)] || "application/octet-stream", "Cache-Control": "no-cache" });
  fs.createReadStream(datei).pipe(res);
});

const fehler = [];
function pruefe(bed, text) { console.log((bed ? "  ✓ " : "  ✗ ") + text); if (!bed) fehler.push(text); }

server.listen(0, "127.0.0.1", async () => {
  const base = "http://127.0.0.1:" + server.address().port + "/";
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 400, height: 860 }, acceptDownloads: true });
  const p = await ctx.newPage();
  p.on("pageerror", e => fehler.push("Laufzeitfehler: " + e.message));
  p.on("console", m => { if (m.type() === "error") fehler.push("Konsole: " + m.text()); });
  const txt = async sel => (await p.textContent(sel)).replace(/\u00a0/g, " ");
  // Antwort wählen: Dropdown (Netz-/Generatorfälle) oder Auswahlknöpfe (Auswahlfragen)
  const istSelect = async () => (await p.$eval("#antwort", e => e.tagName)) === "SELECT";
  const waehle = async v => { if (await istSelect()) await p.selectOption("#antwort", v); else await p.check("#antwort input[value='" + v + "']"); };
  const gewaehlt = async () => (await istSelect()) ? p.inputValue("#antwort") : p.$eval("#antwort", e => { const r = e.querySelector("input:checked"); return r ? r.value : ""; });
  const shot = async n => { if (SHOTS) await p.screenshot({ path: path.join(SHOTS, n), fullPage: true }); };
  try {
    await p.goto(base + "index.html", { waitUntil: "networkidle" });
    pruefe(/Grundstromkreis/.test(await p.textContent("main")), "Startseite listet Themen");

    await p.goto(base + "index.html#/thema/grundstromkreis/animation");
    await p.waitForSelector(".lab-svg .el");
    await p.waitForTimeout(400);
    pruefe((await p.$$(".punkte circle")).length > 10, "Stromfluss-Punkte werden gezeichnet");
    await shot("gsk.png");

    await p.click("[data-modus=messen]");
    await p.selectOption("[data-wahl=rot]", "N3");
    await p.selectOption("[data-wahl=schwarz]", "N4");
    const uL = await p.textContent(".mm-wert");
    pruefe(/^12,4\d V$/.test(uL), "Spannung über der Lampe ≈ 12,4 V (" + uL + ")");
    await p.click("[data-aktion=loesen]");
    await p.click("[data-knoten=P] circle.treffer", { force: true });
    await p.click("[data-knoten=M] circle.treffer", { force: true });
    const uPM = await p.textContent(".mm-wert");
    pruefe(/^12,5\d V$/.test(uPM), "Klemmenspannung per Antippen gemessen (" + uPM + ")");
    await p.click("[data-art=I]"); await p.selectOption("[data-wahl=element]", "H1");
    pruefe((await p.textContent(".mm-wert")) === "1,82 A", "Strom durch H1 = 1,82 A");
    await p.click("[data-art=R]"); await p.selectOption("[data-wahl=rot]", "N3"); await p.selectOption("[data-wahl=schwarz]", "N4");
    pruefe(/spannungsfreien/.test(await p.textContent(".mm-info")), "Ohmmessung unter Spannung gesperrt");
    await p.check(".opt-batt");
    pruefe((await p.textContent(".mm-wert")) === "6,86 Ω", "Lampenwiderstand spannungsfrei 6,86 Ω");
    await p.uncheck(".opt-batt");

    await p.click("[data-modus=fehler]");
    await p.selectOption("[data-wahl=fehler]", "L1");
    await p.selectOption("[data-wahl=pin]", "a");
    await p.click("[data-fehler=masseschluss]");
    pruefe(/F1 hat ausgelöst/.test(await p.textContent("#toast")), "Masseschluss: Sicherung F1 löst aus");
    pruefe(await p.isVisible(".opt-sich"), "Knopf „Sicherungen erneuern“ sichtbar");
    await shot("gsk-fehler.png");
    await p.click("[data-aktion=alle-weg]"); await p.click(".opt-sich");
    pruefe(!(await p.isVisible(".opt-sich")), "Sicherung erneuert");
    await p.click("[data-richtung=elektronen]");
    pruefe(/Elektronenfluss/.test(await p.textContent(".richtung-text")), "Umschalter Elektronenfluss");
    await p.click("[data-richtung=technisch]");

    await p.goto(base + "index.html#/thema/relais/animation"); await p.waitForSelector(".lab-svg .el");
    pruefe((await p.$$(".punkte.kreis-last circle")).length === 0, "Relais: ohne Steuerstrom kein Laststrom");
    await p.click("[data-schalter=S1]"); await p.waitForTimeout(300);
    pruefe((await p.$$(".punkte.kreis-steuer circle")).length > 0 && (await p.$$(".punkte.kreis-last circle")).length > 0,
      "Relais: Steuer- und Laststrom getrennt animiert");
    await shot("relais.png");

    // Klemmen: Tabelle und Zündanlassschalter
    await p.goto(base + "index.html#/thema/klemmen/aufbau");
    const kt = await p.textContent(".tabinhalt");
    pruefe(/Kl\. 30/.test(kt) && /Kl\. 50/.test(kt) && /D\+/.test(kt), "Klemmentabelle mit Kl. 30, Kl. 50 und D+");
    await p.goto(base + "index.html#/thema/klemmen/animation"); await p.waitForSelector(".lab-svg .el");
    pruefe(/steht/.test(await p.textContent(".motorstatus")), "Zündschloss Aus: Starter steht");
    await p.click("[data-bedienung=zas][data-stellung='2']"); await p.waitForTimeout(400);
    pruefe(/Starter: dreht/.test(await p.textContent(".motorstatus")), "Stellung Start: Starter dreht");
    pruefe((await p.$$("[data-rotor] .rotor-in")).length >= 1, "Drehrichtungspfeil am Motor");
    await shot("klemmen.png");
    await p.click("[data-element=S50] .treffer", { force: true });
    pruefe(/Stellung unten wählen/.test(await p.textContent("#toast")), "Bediente Schalter nicht einzeln schaltbar");

    // Elektromotoren: Fensterheber mit Wendeschaltung
    await p.goto(base + "index.html#/thema/elektromotoren/animation"); await p.waitForSelector(".lab-svg .el");
    await p.click("[data-bedienung=taster][data-stellung='2']"); await p.waitForTimeout(200);
    const auf = await p.textContent(".motorstatus");
    await p.click("[data-bedienung=taster][data-stellung='0']"); await p.waitForTimeout(200);
    const ab = await p.textContent(".motorstatus");
    pruefe(/: dreht im Uhrzeigersinn/.test(auf) && /gegen den Uhrzeigersinn/.test(ab), "Fensterheber: Auf/Ab kehrt die Drehrichtung um");
    await shot("fensterheber.png");

    // Generator: Labor und Oszillogramm-Fall
    await p.goto(base + "index.html#/thema/generator/animation"); await p.waitForSelector(".gen-schema .gen-d");
    await p.waitForTimeout(300);
    pruefe((await p.$$(".gen-schema .gen-d.leitet")).length === 2, "Generator: genau zwei Dioden leiten gleichzeitig");
    pruefe(/Mittelwert 1,65 Û/.test(await p.textContent(".gen-kenn")), "Generator fehlerfrei: Mittelwert 1,65 Û");
    await p.selectOption("[data-gen=fehler]", "wV");
    pruefe(/Minimum 0,00 Û/.test(await p.textContent(".gen-kenn")) && (await p.$$(".gen-schema .rot")).length === 1,
      "Wicklung V offen: Einbruch auf 0, Wicklung rot markiert");
    await shot("generator.png");
    await p.goto(base + "index.html#/fall/gen-1"); await p.waitForSelector(".gen-osz .gen-aus");
    pruefe(!(await p.$(".gen-schema")), "Generator-Fall zeigt nur das Oszillogramm");
    await waehle("diode"); await p.click("#pruefen");
    const rg = await p.textContent("#rueck");
    pruefe(/Richtig/.test(rg) && /Plusdiode V/.test(rg), "Generator-Fall gelöst, Fehler aufgedeckt");

    // Paket 3: Reihe/Parallel
    await p.goto(base + "index.html#/thema/reihenparallel/animation"); await p.waitForSelector(".lab-svg .el");
    await p.click("[data-modus=messen]"); await p.click("[data-art=I]"); await p.selectOption("[data-wahl=element]", "H1");
    const iReihe = await txt(".mm-wert");
    await p.click("[data-modus=bedienen]"); await p.click("[data-bedienung=art][data-stellung='2']");
    await p.click("[data-modus=messen]"); await p.click("[data-art=I]"); await p.selectOption("[data-wahl=element]", "H1");
    const iPar = await txt(".mm-wert");
    pruefe(iReihe === "916 mA" && iPar === "1,82 A", "Reihe/Parallel: Lampenstrom 916 mA bzw. 1,82 A (" + iReihe + " / " + iPar + ")");
    await shot("reihenparallel.png");

    // Diode mit Freilauf-Labor
    await p.goto(base + "index.html#/thema/diode/animation"); await p.waitForSelector(".lab-svg .el"); await p.waitForSelector(".fl-u path");
    pruefe(/springt im Modell auf −1200 V/.test(await txt(".fl-text")), "Freilauf: ohne Diode Spitze −1200 V (Modell)");
    await p.click("[data-fl='1']");
    pruefe(/−700 mV/.test(await txt(".fl-text")) && /1,54 ms/.test(await txt(".fl-text")), "Freilauf: mit Diode −0,7 V, Abfall nach 1,54 ms");
    await shot("diode.png");
    await p.goto(base + "index.html#/fall/di-1"); await p.waitForSelector(".lab-svg .el");
    await p.click("[data-schalter=S1]");
    pruefe(/F1 hat ausgelöst/.test(await txt("#toast")), "Fall di-1: durchlegierte Freilaufdiode löst F1 aus");
    await waehle("D3"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Fall di-1 gelöst");

    // Sensoren
    await p.goto(base + "index.html#/thema/sensoren/animation"); await p.waitForSelector(".sen-osz path");
    pruefe(/2,781 V/.test(await txt(".sen-wert")), "NTC bei 20 °C: 2,781 V (Rechenmodell)");
    await p.click("[data-sensor=induktiv]"); await p.waitForSelector(".sen-rad line");
    pruefe((await p.$$(".sen-rad .sen-zahn")).length === 58, "Geberrad mit 58 Zähnen (60 − 2)");
    pruefe(/800 Hz/.test(await txt(".sen-wert")), "Induktivgeber 800 1/min: Zahnfrequenz 800 Hz");
    await shot("sensor-induktiv.png");
    await p.click("[data-sensor=lambda]"); await p.waitForSelector(".sen-l2 path");
    pruefe(/450 mV/.test(await txt(".sen-wert")) && /0,00 mA/.test(await txt(".sen-wert")), "Lambda 1: Sprungsonde 450 mV, Pumpstrom 0 mA");
    await p.goto(base + "index.html#/fall/sen-1"); await p.waitForSelector(".sen-osz path");
    pruefe(/5,000 V/.test(await txt(".sen-wert")), "Fall sen-1: Signal auf Referenzspannung 5 V");
    await waehle("unterbrechung"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Fall sen-1 gelöst");

    // PWM
    await p.goto(base + "index.html#/thema/pwm/animation"); await p.waitForSelector(".pwm-osz path");
    pruefe(/9,450 V/.test(await txt(".pwm-werte")) && /3,150 V/.test(await txt(".pwm-werte")), "PWM masseseitig 25 %: Messpunkt 9,45 V, Aktor 3,15 V");
    await p.click("[data-art=plus]");
    pruefe(/Multimeter \(V DC\) am Messpunkt: 3,150 V/.test(await txt(".pwm-werte")), "PWM plusseitig 25 %: Messpunkt 3,15 V");
    await shot("pwm.png");
    await p.goto(base + "index.html#/fall/pwm-1"); await p.waitForSelector(".pwm-osz path");
    await waehle("25"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Fall pwm-1 gelöst");

    // Lade- und Startsystem
    await p.goto(base + "index.html#/thema/ladesystem/animation"); await p.waitForSelector(".lab-svg .el");
    await p.click("[data-bedienung=zm][data-stellung='1']"); await p.waitForTimeout(200);
    await p.click("[data-modus=messen]"); await p.click("[data-art=I]"); await p.selectOption("[data-wahl=element]", "H1");
    const iLL = await txt(".mm-wert");
    pruefe(/^1\d\d mA$/.test(iLL), "Ladekontrollleuchte bei Zündung ein leuchtet (" + iLL + ")");
    await shot("ladesystem.png");
    await p.goto(base + "index.html#/thema/startsystem/animation"); await p.waitForSelector(".lab-svg .el");
    await p.click("[data-bedienung=zas][data-stellung='1']"); await p.waitForTimeout(300);
    await p.click("[data-modus=messen]"); await p.click("[data-art=I]"); await p.selectOption("[data-wahl=element]", "MS");
    pruefe(/^149 A$/.test(await txt(".mm-wert")), "Starterstrom beim Starten 149 A (Rechenbeispiel)");
    await shot("startsystem.png");

    // Paket 4: Bussysteme
    await p.goto(base + "index.html#/thema/can/animation"); await p.waitForSelector("[data-tat='bit']");
    for (let i = 0; i < 3; i++) await p.click("[data-tat='bit']");
    pruefe(/Sender A sendet rezessiv, liest aber dominant/.test(await txt(".can-log")), "CAN-Arbitrierung: 0x2A0 verliert bei Bit 2 gegen 0x1F4");
    await p.fill("[data-can='a']", "0x100"); await p.dispatchEvent("[data-can='a']", "change");
    await p.click("[data-tat='ende']");
    pruefe(/Sender A sendet allein weiter/.test(await txt(".can-log")), "Kleinerer Identifier 0x100 gewinnt");
    await p.click("[data-ansicht='rahmen']"); await p.waitForSelector(".can-werte");
    pruefe(/CRC 0x3EC9 .* 3 Stuff-Bits .* 63 Bits/.test(await txt(".can-werte")), "CAN-Rahmen 0x1A0 [12 34]: CRC, Stuff-Bits, Länge");
    await p.click("[data-ansicht='widerstand']"); await p.waitForSelector(".can-werte");
    pruefe(/60,0 Ω/.test(await txt(".can-werte")), "CAN-Widerstand intakt 60 Ω");
    await p.selectOption("[data-can='rfehler']", "abschluss");
    pruefe(/120,0 Ω/.test(await txt(".can-werte")), "Ein Abschluss fehlt: 120 Ω");
    await p.setInputFiles("[data-ob='datei']", path.join(ROOT, "icons", "icon-192.png"));
    await p.fill("[data-ob='notiz']", "Rauchtest-Bild"); await p.click("[data-ob='speichern']");
    await p.waitForSelector(".bild-liste img", { timeout: 5000 });
    pruefe(/Rauchtest-Bild/.test(await txt(".bild-liste")), "Eigenes Oszi-Referenzbild gespeichert (IndexedDB)");
    p.once("dialog", d => d.accept()); await p.click("[data-weg]");
    await p.waitForFunction(() => !document.querySelector(".bild-liste img"));
    pruefe(true, "Referenzbild gelöscht");
    await p.goto(base + "index.html#/thema/lin/animation"); await p.waitForSelector(".lin-werte");
    pruefe(/PID 0x61 .* Prüfsumme 0x8E/.test(await txt(".lin-werte")), "LIN ID 0x21: PID 0x61, Prüfsumme 0x8E");
    await p.fill("[data-lin='id']", "60"); await p.dispatchEvent("[data-lin='id']", "change");
    pruefe(/PID 0x3C .*klassisch/.test(await txt(".lin-werte")), "LIN ID 60: PID 0x3C, klassische Prüfsumme");
    await p.goto(base + "index.html#/thema/flexray/animation"); await p.waitForSelector(".fr-text");
    await p.check("[data-frid='8']"); await p.fill("[data-fr='ms']", "20"); await p.dispatchEvent("[data-fr='ms']", "input");
    pruefe(/wartet auf den nächsten Zyklus: ID 12/.test(await txt(".fr-text")), "FlexRay: ID 12 wartet bei 20 Minislots");
    await p.goto(base + "index.html#/thema/busvergleich/animation"); await p.waitForSelector(".bv-dlc");
    pruefe(/CAN klassisch: 8 Byte · CAN FD: 32 Byte/.test(await txt(".bv-dlc")), "DLC 13: klassisch 8 Byte, FD 32 Byte");
    await p.goto(base + "index.html#/fall/can-3"); await p.waitForSelector("#antwort");
    pruefe(!(await p.$(".can-welle svg")), "Arbitrierungsfall: Busverlauf vor der Antwort verdeckt");
    await waehle("B"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && !!(await p.$(".can-welle svg")), "Fall can-3 gelöst, Verlauf aufgedeckt");
    await p.goto(base + "index.html#/fall/lin-3"); await p.waitForSelector("#antwort");
    await waehle("slave"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Fall lin-3 gelöst");
    await p.goto(base + "index.html#/fall/bv-1"); await p.waitForSelector("#antwort");
    await waehle("32"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Fall bv-1 (ohne Labor) gelöst");
    await shot("bus.png");

    // Paket 5: Hochvolt
    const HVH = "Die App ersetzt keine HV-Ausbildung. Arbeiten nur mit Qualifikation und nach Herstellervorgabe.";
    for (const id of ["hv-freischalten", "hv-isolation", "hv-potenzial", "hv-pilotlinie"]) {
      for (const teil of ["funktion", "aufbau", "fehler", "animation", "training"]) {
        await p.goto(base + "index.html#/thema/" + id + "/" + teil); await p.waitForSelector(".tabinhalt");
        const t = await txt("main");
        if (!t.includes(HVH) || t.indexOf(HVH) > t.indexOf(await txt("h2")) + 200) fehler.push("HV-Hinweis fehlt oben: " + id + "/" + teil);
      }
    }
    pruefe(!fehler.some(f => f.startsWith("HV-Hinweis")), "HV-Sicherheitshinweis auf allen 20 HV-Seiten oben sichtbar");
    await p.goto(base + "index.html#/thema/hv-freischalten/aufbau"); await p.waitForSelector(".tabinhalt");
    pruefe((await p.$$(".tabinhalt .st-TODO-PRUEFEN")).length === 0 && /HV-3: Produktspezifische Kenntnisse/.test(await txt(".tabinhalt")), "OVE R 19: Stufen mit Wortlaut, kein TODO-PRÜFEN mehr");
    await p.goto(base + "index.html#/thema/hv-freischalten/animation"); await p.waitForSelector(".fs-opt");
    await p.click("[data-schritt='beruehrungslos']");
    pruefe(/berührungslose Prüfer sind zum Nachweis/i.test(await txt(".fs-meldung")), "Freischalten: berührungsloser Prüfer wird abgelehnt");
    for (const id of ["vorbereiten", "freischalten", "warten", "sichern", "testVor", "messen", "testNach", "abdecken"]) await p.click("[data-schritt='" + id + "']");
    pruefe(/Fertig\. .* 1 Fehlgriff/.test(await txt(".fs-meldung")), "Freischalten vollständig, 1 Fehlgriff gezählt");
    await shot("hv-freischalten.png");
    await p.goto(base + "index.html#/thema/hv-isolation/animation"); await p.waitForSelector(".iso-wert");
    pruefe(/16,39 MΩ über dem Mindestwert/.test(await txt(".iso-wert")) && /40,00 kΩ/.test(await txt(".iso-wert")), "Isolation intakt 16,39 MΩ, Mindestwert 40 kΩ (Rechenbeispiel)");
    await p.selectOption("[data-iso='fehler']", "ptc:komponente");
    pruefe(/29,95 kΩ unter dem Mindestwert/.test(await txt(".iso-wert")), "PTC-Fehler: 29,95 kΩ unter Mindestwert");
    await p.selectOption("[data-zweig='ptc']", "1");
    pruefe(/19,61 MΩ/.test(await txt(".iso-wert")) && (await p.$$(".iso-log li")).length === 2, "PTC abgesteckt: 19,61 MΩ, Protokoll");
    await shot("hv-isolation.png");
    await p.goto(base + "index.html#/fall/iso-2"); await p.waitForSelector(".iso-wert");
    pruefe((await p.$$(".iso-fehler, .iso-fehler-box")).length === 0, "Isolationsfall: Fehlerort verdeckt");
    await p.selectOption("[data-zweig='klima']", "1");
    pruefe(/unter dem Mindestwert/.test(await txt(".iso-wert")), "iso-2: Abstecken an der Komponente hilft nicht");
    await p.selectOption("[data-zweig='klima']", "2");
    pruefe(/über dem Mindestwert/.test(await txt(".iso-wert")), "iso-2: Trennen am Verteiler beseitigt den Fehler");
    await waehle("leitung"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && (await p.$$(".iso-fehler")).length === 1, "Fall iso-2 gelöst, Leitung aufgedeckt");
    await p.goto(base + "index.html#/thema/hv-potenzial/animation"); await p.waitForSelector(".pa-schema");
    await p.selectOption("[data-pa='punkt']", "klima"); await p.click("[data-verf='2']"); await p.click("[data-pa='messen']");
    await p.click("[data-verf='4']"); await p.click("[data-pa='messen']");
    const pa = await txt(".pa-log");
    pruefe(/144 mΩ28,8 mV bei 0,2 Aüber Grenzwert.*24 mΩ4,8 mV bei 0,2 Aunter Grenzwert/.test(pa), "Potenzialausgleich: Zweileiter 144 mΩ, Vierleiter 24 mΩ / 4,8 mV");
    await shot("hv-potenzial.png");
    await p.goto(base + "index.html#/thema/hv-pilotlinie/animation"); await p.waitForSelector(".hvil-schema");
    pruefe(/geschlossen/.test(await txt(".hvil-status")) && (await p.$$(".hvil-fluss")).length > 0, "Pilotlinie geschlossen, Fluss animiert");
    await p.click("[data-el='klima']");
    pruefe(/unterbrochen \(HV-Stecker Klimakompressor\)/.test(await txt(".hvil-status")) && (await p.$$(".hvil-fluss")).length === 0, "Klimakompressor offen: Pilotlinie unterbrochen");
    await p.selectOption("[data-hv='a']", "0"); await p.selectOption("[data-hv='b']", "3"); await p.click("[data-hv='pruefen']");
    await p.selectOption("[data-hv='a']", "3"); await p.selectOption("[data-hv='b']", "4"); await p.click("[data-hv='pruefen']");
    pruefe(/P0 – P3: Durchgang.*P3 – P4: kein Durchgang/.test(await txt(".hvil-log")), "Durchgangsprüfung grenzt den offenen Stecker ein");
    await shot("hv-pilotlinie.png");
    await p.goto(base + "index.html#/fall/hvil-1"); await p.waitForSelector(".hvil-schema");
    pruefe((await p.$$(".hvil-el.offen")).length === 0 && !/Klimakompressor\)/.test(await txt(".hvil-status")), "Pilotlinienfall: Fehlerort verdeckt");
    await waehle("klima"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && (await p.$$(".hvil-el.offen")).length === 1, "Fall hvil-1 gelöst, Stecker aufgedeckt");
    await p.goto(base + "index.html#/fall/hv-1"); await p.waitForSelector("#antwort");
    pruefe((await txt("main")).includes(HVH), "HV-Hinweis auch auf der Fallseite");
    await waehle("offen"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Fall hv-1 (ohne Labor) gelöst");

    await p.goto(base + "index.html#/fall/gsk-1"); await p.waitForSelector(".lab-svg .el");
    pruefe((await p.$$(".fehler-mark")).length === 0, "Fehler im Trainingsfall verdeckt");
    await waehle("L2"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await p.textContent("#rueck")), "Fall gelöst, Rückmeldung");
    pruefe((await p.$$(".fehler-mark")).length === 1, "Fehler nach Antwort aufgedeckt");
    const gesp = JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1")));
    pruefe(gesp.faelle["gsk-1"].richtig === 1, "Ergebnis in localStorage gespeichert");

    // Paket 7: Bordnetz und Messen
    for (const id of ["starterbatterie", "ruhestrom", "spannungsfall", "leitungen"]) {
      for (const teil of ["funktion", "aufbau", "fehler"]) {
        await p.goto(base + "index.html#/thema/" + id + "/" + teil);
        await p.waitForFunction(t => document.querySelector(".brot") && document.querySelector(".brot").textContent.includes(t), id === "leitungen" ? "Leitungen" : id === "starterbatterie" ? "Starterbatterie" : id === "ruhestrom" ? "Ruhestrom" : "Spannungsfall");
      }
    }
    pruefe(!/undefined|NaN/.test(await txt("main")), "Paket 7: Thementexte ohne undefined/NaN");
    // Starterbatterie
    await p.goto(base + "index.html#/thema/starterbatterie/animation"); await p.waitForSelector(".bt-befund");
    await p.$eval("[data-bt='U']", e => { e.value = "12.25"; e.dispatchEvent(new Event("input", { bubbles: true })); });
    pruefe(/ca\. 55 %/.test(await txt(".bt-befund")), "Batterie konventionell 12,25 V → ca. 55 %");
    await p.click("[data-art='agm']");
    pruefe(/Ladezustand nach Tabelle \(AGM\): 50 %/.test(await txt(".bt-befund")) && (await p.$$(".bt-aktiv")).length === 1, "AGM 12,25 V → 50 %, Tabellenzeile markiert");
    await p.click("[data-zeit='fahrt']");
    pruefe(/nicht aussagekräftig/.test(await txt(".bt-befund")) && /12,50 V/.test(await txt(".bt-schema")), "Messung direkt nach der Fahrt: Anzeige höher, nicht aussagekräftig");
    await p.click("[data-zeit='ruhe']"); await p.click("[data-bt='zelle']");
    pruefe(/10,50 V/.test(await txt(".bt-schema")) && (await p.$$(".bt-defekt")).length === 1 && /Laden hilft hier nicht/.test(await txt(".bt-befund")), "Kurzgeschlossene Zelle: 5 × 2,1 V");
    await shot("batterie.png");
    await p.goto(base + "index.html#/fall/batt-5"); await p.waitForSelector(".bt-befund");
    pruefe((await p.$$(".bt-defekt")).length === 0 && /Bewerte die Anzeige selbst/.test(await txt(".bt-befund")), "Batteriefall: Befund verdeckt");
    await waehle("zelle"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Batteriefall lösbar");
    // Ruhestrom
    await p.goto(base + "index.html#/thema/ruhestrom/animation"); await p.waitForSelector(".rs-schema .rs-sich");
    await p.click("[data-rs='messen']");
    const ruheWach = await txt(".rs-log tr:last-child td:nth-child(3) b");
    await p.click("[data-rs='w30']"); await p.click("[data-rs='messen']");
    pruefe(/A$/.test(ruheWach) && /18,0 mA/.test(await txt(".rs-log tr:last-child")), "Ruhestrom: erst Wachstrom (" + ruheWach + "), nach 30 min 18,0 mA");
    await p.selectOption("[data-rs='fehler']", "F31-zubehoer"); await p.click("[data-rs='w30']"); await p.click("[data-rs='messen']");
    pruefe(/138 mA/.test(await txt(".rs-log")), "Fehler Zubehör: 138 mA");
    await p.click("[data-sich='F31']");
    pruefe(/0 min/.test(await txt(".rs-uhr")) && /wecken/.test(await txt(".rs-uhr")), "Sicherung ziehen weckt die Steuergeräte");
    await p.click("[data-rs='w30']"); await p.click("[data-rs='messen']");
    pruefe(/F31/.test(await txt(".rs-log tr:last-child")) && /18,0 mA/.test(await txt(".rs-log tr:last-child")), "F31 gezogen: Strom fällt auf den Normalwert");
    await p.click("[data-meth='zange']"); await p.click("[data-rs='messen']");
    pruefe(/20,0 mA/.test(await txt(".rs-log tr:last-child")) && /Stromzange/.test(await txt(".rs-log tr:last-child")), "Stromzange zeigt gerundet (Auflösung 10 mA)");
    await p.click("[data-meth='ohne']");
    pruefe(/0 min/.test(await txt(".rs-uhr")), "Ohne Überbrückung angeklemmt: geweckt");
    pruefe(/Tagen/.test(await txt(".rs-stand")), "Standzeit-Rechnung angezeigt");
    await shot("ruhestrom.png");
    await p.goto(base + "index.html#/fall/rs-3"); await p.waitForSelector(".rs-uhr");
    pruefe(!/schlafen alle/.test(await txt(".rs-uhr")) && /3 min/.test(await txt(".rs-uhr")), "Ruhestromfall startet nach 3 min, Einschlafzeit verdeckt");
    // Spannungsfall
    await p.goto(base + "index.html#/thema/spannungsfall/animation"); await p.waitForSelector(".sf-schema circle");
    await p.selectOption("[data-sf='fehler']", "masse");
    await p.selectOption("[data-sf='a']", "motor"); await p.selectOption("[data-sf='b']", "bminus"); await p.click("[data-sf='messen']");
    pruefe(/0,0 mV/.test(await txt(".sf-log tr:last-child")) && /ohne Last nicht aussagekräftig/.test(await txt(".sf-log tr:last-child")), "Spannungsfall ohne Last: 0 mV");
    await p.click("[data-sf='last']"); await p.click("[data-sf='messen']");
    pruefe(/über 200 mV/.test(await txt(".sf-log tr:last-child")), "Massekabel mit Übergangswiderstand: über 0,2 V");
    await p.selectOption("[data-sf='a']", "bplus"); await p.selectOption("[data-sf='b']", "anschluss"); await p.click("[data-sf='messen']");
    pruefe(/in Ordnung/.test(await txt(".sf-log tr:last-child")), "Plusleitung in Ordnung");
    pruefe((await p.$$(".sf-schema .sf-fluss")).length >= 3 && (await p.$$(".sf-schema .sf-fehler")).length === 1, "Stromfluss animiert, Fehlerstelle markiert");
    await shot("spannungsfall.png");
    await p.click("[data-kreis='generator']");
    pruefe(/Generator lädt/.test(await txt("[data-sf='last']")) && (await p.$$(".sf-log tr")).length === 0, "Generatorkreis umschaltbar");
    await p.goto(base + "index.html#/fall/sf-3"); await p.waitForSelector(".sf-schema circle");
    pruefe((await p.$$(".sf-schema .sf-fehler")).length === 0 && !(await p.$("[data-sf='fehler']")), "Spannungsfall-Fall: Fehler verdeckt");
    await p.click("[data-sf='last']"); await p.selectOption("[data-sf='a']", "gehaeuse"); await p.selectOption("[data-sf='b']", "motor"); await p.click("[data-sf='messen']");
    pruefe(/über 100 mV/.test(await txt(".sf-log")), "Generatorbefestigung über 0,1 V");
    await waehle("flansch"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && (await p.$$(".sf-schema .sf-fehler")).length === 1, "Fall gelöst, Fehlerstelle aufgedeckt");
    // Leitungen
    await p.goto(base + "index.html#/thema/leitungen/animation"); await p.waitForSelector(".lt-tab tr");
    await p.$eval("[data-lt='l']", e => { e.value = "5"; e.dispatchEvent(new Event("input", { bubbles: true })); });
    pruefe(/862 mV/.test(await txt(".lt-tab")) && /eingehalten/.test(await txt(".lt-tab")), "Leitung 5 m, 1,5 mm², 15 A → 862 mV");
    await p.$eval("[data-lt='I']", e => { e.value = "25"; e.dispatchEvent(new Event("input", { bubbles: true })); });
    pruefe(/überschritten/.test(await txt(".lt-tab")), "25 A auf 1,5 mm²: Dauerstrom überschritten");
    await p.click("[data-fuse='7']");
    pruefe(/blau: 15 A/.test(await txt(".lt-sich-txt")), "Sicherung blau = 15 A");
    await shot("leitungen.png");
    await p.goto(base + "index.html#/fakten"); await p.waitForSelector(".fakt");
    pruefe(/Starterbatterie/.test(await txt("main")) && /Flachstecksicherungen/.test(await txt("main")) && /Spannungsfall \(HELLA/.test(await txt("main")), "Fachwerte-Seite zeigt Paket-7-Gruppen");
    for (const w of [360, 390]) {
      await p.setViewportSize({ width: w, height: 800 });
      for (const r of ["thema/starterbatterie/animation", "thema/ruhestrom/animation", "thema/spannungsfall/animation", "thema/leitungen/animation", "thema/leitungen/aufbau", "thema/spannungsfall/aufbau"]) {
        await p.goto(base + "index.html#/" + r); await p.waitForSelector("main h2, main .labor");
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        pruefe(sw <= w, "Breite " + w + " px ohne Querscrollen: " + r + " (" + sw + ")");
      }
    }
    await p.setViewportSize({ width: 400, height: 860 });
    // Paket 8: Grundlagen
    const P8 = { kondensator: "Kondensator", spule: "Spule", transistor: "Transistor", ledzdiode: "LED und Z-Diode", oszilloskop: "Oszilloskop", rechnen: "Rechentraining" };
    for (const id of Object.keys(P8)) for (const teil of ["funktion", "aufbau", "fehler"]) {
      await p.goto(base + "index.html#/thema/" + id + "/" + teil);
      await p.waitForFunction(t => document.querySelector(".brot") && document.querySelector(".brot").textContent.includes(t), P8[id]);
      pruefe(!/undefined|NaN/.test(await txt("main")), "Paket 8: " + id + "/" + teil + " ohne undefined/NaN");
    }
    const setzeRange = async (sel, v) => p.$eval(sel, (e, v) => { e.value = String(v); e.dispatchEvent(new Event("input", { bubbles: true })); }, v);
    // Kondensator
    await p.goto(base + "index.html#/thema/kondensator/animation"); await p.waitForSelector(".zl-tab tr");
    pruefe(/100 ms/.test(await txt(".zl-tab")) && (await p.$$(".zl-a .zl-tau")).length === 5, "RC: τ = 1 kΩ · 100 µF = 100 ms, 5 τ-Marken");
    await setzeRange("[data-zl='t']", 100);
    pruefe(/7,58\d V/.test(await txt(".zl-tab")) && /63,2 %/.test(await txt(".zl-tab")), "RC: nach 1 τ 63 % von 12 V");
    await p.click("[data-modus='entladen']"); await setzeRange("[data-zl='t']", 100);
    pruefe(/4,41\d V/.test(await txt(".zl-tab")) && /−/.test(await txt(".zl-tab")), "RC entladen: nach 1 τ 37 %, Strom negativ");
    await shot("kondensator.png");
    await p.goto(base + "index.html#/fall/rc-3"); await p.waitForSelector(".zl-tab tr");
    pruefe(/aus der Kurve bestimmen/.test(await txt(".zl-tab")) && (await p.$$(".zl-tau")).length === 0, "RC-Fall: Kapazität und τ verdeckt");
    await setzeRange("[data-zl='t']", 94);
    pruefe(/470 ms/.test(await txt(".zl-tab")) && /7,58\d V/.test(await txt(".zl-tab")), "RC-Fall: bei 470 ms 63 % ablesbar");
    await waehle("470u"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && (await p.$$(".zl-tau")).length > 0, "RC-Fall gelöst, τ aufgedeckt");
    // Spule
    await p.goto(base + "index.html#/thema/spule/animation"); await p.waitForSelector(".zl-tab tr");
    pruefe(/2 ms/.test(await txt(".zl-tab")) && /150 mA/.test(await txt(".zl-tab")), "RL: τ = 160 mH / 80 Ω = 2 ms, Endstrom 150 mA");
    await setzeRange("[data-zl='t']", 500);
    pruefe(/1,78 mJ/.test(await txt(".zl-tab")), "RL: Energie bei Endstrom ≈ 1,8 mJ");
    await shot("spule.png");
    // Transistor
    await p.goto(base + "index.html#/thema/transistor/animation"); await p.waitForSelector(".tr-mess tr");
    pruefe(/Nicht voll durchgeschaltet/.test(await txt(".tr-ausw")) && /4,3 mA/.test(await txt(".tr-mess")), "NPN mit 1 kΩ an 21-W-Lampe: nicht voll durchgeschaltet");
    await p.selectOption("[data-trw='RB']", "220");
    pruefe(/Durchgeschaltet/.test(await txt(".tr-ausw")) && /200 mV/.test(await txt(".tr-mess")), "R_B 220 Ω: durchgeschaltet, U_CE = U_CE(sat)");
    await shot("transistor.png");
    await p.click("[data-tr='mosfet']");
    pruefe(/Durchgeschaltet/.test(await txt(".tr-ausw")) && /RDS\(on\)/.test(await txt(".tr-ausw")), "MOSFET mit 10 V durchgeschaltet");
    await p.click("[data-ugs='0']");
    pruefe(/sperrt/.test(await txt(".tr-ausw")) && /12,00 V/.test(await txt(".tr-mess")), "MOSFET ohne U_GS sperrt");
    await p.goto(base + "index.html#/fall/tr-1"); await p.waitForSelector(".tr-mess tr");
    pruefe(/selbst aus/.test(await txt(".tr-ausw")) && await p.$eval("[data-trw='RB']", e => e.disabled), "Transistorfall: Auswertung verdeckt, Bedienung gesperrt");
    await waehle("ib"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && /Nicht voll/.test(await txt(".tr-ausw")), "Transistorfall gelöst, Auswertung aufgedeckt");
    // PNP und P-Kanal als High-Side-Schalter
    await p.goto(base + "index.html#/thema/transistor/animation"); await p.waitForSelector(".tr-mess tr");
    await p.click("[data-tr='pnp']"); await p.selectOption("[data-trw='RB']", "220");
    pruefe(/High-Side/.test(await txt(".tr-seite")) && /Durchgeschaltet/.test(await txt(".tr-ausw")) && /−700 mV/.test(await txt(".tr-mess")) && /11,80 V/.test(await txt(".tr-mess")), "PNP mit Pegelwandler: durchgeschaltet, U_BE −0,7 V, 11,8 V am Verbraucher");
    await shot("transistor-pnp.png");
    await p.click("[data-uan='12']");
    pruefe(/sperrt/.test(await txt(".tr-ausw")) && /0,0 mV/.test(await txt(".tr-mess")), "PNP mit Basis auf 12 V sperrt");
    await p.click("[data-uan='5']");
    pruefe(/nicht abschalten/.test(await txt(".tr-ausw")), "PNP mit 5 V direkt: lässt sich nicht abschalten");
    await p.click("[data-tr='pmos']");
    pruefe(/nicht abgeschaltet/.test(await txt(".tr-ausw")) && /−7,000 V/.test(await txt(".tr-mess")) && /unbekannt/.test(await txt(".tr-mess")) && !/undefined|NaN/.test(await txt(".labor")), "P-Kanal mit 5 V am Gate: U_GS −7 V, nicht abgeschaltet");
    await p.click("[data-uan='0']");
    pruefe(/Durchgeschaltet/i.test(await txt(".tr-ausw")) && /−12,00 V/.test(await txt(".tr-mess")) && /maximale U_GS/.test(await txt(".tr-ausw")), "P-Kanal mit Gate auf Masse leitet, Hinweis max. U_GS");
    await shot("transistor-pmos.png");
    await p.goto(base + "index.html#/fall/tr-6"); await p.waitForSelector(".tr-mess tr");
    pruefe(/selbst aus/.test(await txt(".tr-ausw")) && await p.$eval("[data-uan='0']", e => e.disabled) && /6,3 mA/.test(await txt(".tr-mess")), "PNP-Fall: Basisstrom 6,3 mA sichtbar, Bedienung gesperrt");
    await waehle("pegel"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && /nicht abschalten/.test(await txt(".tr-ausw")), "PNP-Fall gelöst");
    await p.goto(base + "index.html#/fall/tr-7"); await p.waitForSelector(".tr-mess tr");
    pruefe(/0,0 mV/.test(await txt(".tr-mess")) && /12,00 V/.test(await txt(".tr-mess")), "P-Kanal-Fall: U_GS 0 V, U_SD 12 V");
    // LED und Z-Diode
    await p.goto(base + "index.html#/thema/ledzdiode/animation"); await p.waitForSelector(".lz-tab tr");
    pruefe(/510,0 Ω/.test(await txt(".lz-ausw")) && /560,0 Ω/.test(await txt(".lz-ausw")) && /18,2 mA/.test(await txt(".lz-ausw")), "LED rot 12 V 20 mA: 510 Ω → E12 560 Ω, 18,2 mA");
    await p.check("[data-lzw='verpolt']");
    pruefe(/Verpolt/.test(await txt(".lz-ausw")) && /0,00 A/.test(await txt(".lz-tab")), "LED verpolt: kein Strom");
    await shot("led.png");
    await p.click("[data-lz='z']");
    pruefe(/Stabilisiert/.test(await txt(".lz-ausw")) && /5,100 V/.test(await txt(".lz-ztab")), "Z-Diode ohne Last stabilisiert 5,1 V");
    await p.selectOption("[data-lzw='Rl']", "100");
    pruefe(/Nicht stabilisiert/.test(await txt(".lz-ausw")) && /3,750 V/.test(await txt(".lz-ztab")), "Z-Diode mit 100 Ω Last: Spannungsteiler 3,75 V");
    await shot("zdiode.png");
    await p.goto(base + "index.html#/fall/ld-2"); await p.waitForSelector(".lz-tab tr");
    pruefe(/0,0 mV/.test(await txt(".lz-tab")) && /12,00 V/.test(await txt(".lz-tab")) && !(await p.$("[data-lz]")), "LED-Fall: 0 V am Widerstand, 12 V an der LED");
    await p.goto(base + "index.html#/fall/ld-3"); await p.waitForSelector(".lz-ztab tr");
    pruefe(/2,105 V/.test(await txt(".lz-ztab")) && /selbst aus/.test(await txt(".lz-ausw")), "Z-Dioden-Fall: Ausgang 2,1 V, Auswertung verdeckt");
    await waehle("last"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && /Nicht stabilisiert/.test(await txt(".lz-ausw")), "Z-Dioden-Fall gelöst");
    // Oszilloskop
    await p.goto(base + "index.html#/thema/oszilloskop/animation"); await p.waitForSelector(".os-schirm .os-spur");
    pruefe(/Getriggert/.test(await txt(".os-status")), "Oszilloskop: Rechteck getriggert");
    await p.click("[data-os='ausw']");
    pruefe(/100 Hz/.test(await txt(".os-ausw")) && /10 ms/.test(await txt(".os-ausw")) && /25 %/.test(await txt(".os-ausw")), "Auswertung: T = 10 ms, f = 100 Hz, Tastgrad 25 %");
    await shot("oszi.png");
    await setzeRange("[data-os='level']", 400);
    pruefe(/Kein Trigger/.test(await txt(".os-status")) && /Trig\?/.test(await txt(".os-schirm")), "Pegel über dem Signal: kein Trigger");
    await p.waitForTimeout(400);
    await p.selectOption("[data-os='signal']", "welligkeit"); await p.click("[data-ko='ac']"); await p.selectOption("[data-os='vdiv']", "0.1"); await setzeRange("[data-os='level']", 0);
    pruefe(/Getriggert/.test(await txt(".os-status")) && /400 mV/.test(await txt(".os-ausw")), "Welligkeit mit AC und 0,1 V/div: 0,4 V Spitze-Spitze");
    await shot("oszi-ac.png");
    await p.goto(base + "index.html#/fall/os-2"); await p.waitForSelector(".os-schirm .os-spur");
    pruefe(await p.$eval("[data-os='ausw']", e => e.hidden) && /unbekannt/.test(await txt(".labor")), "Oszi-Fall: Signal und Auswertung verdeckt");
    await p.click("[data-of='10']");
    await waehle("faktor"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && /12,00 V/.test(await txt(".os-ausw")), "Oszi-Fall gelöst, mit Faktor 10 × stimmt die Anzeige");
    // Rechentraining
    await p.goto(base + "index.html#/thema/rechnen/animation"); await p.waitForSelector(".re-karte[data-seed]");
    for (let i = 0; i < 3; i++) {
      const l = await p.$eval(".re-karte", e => { const a = window.KERN.rechenAufgabe(e.dataset.typ, +e.dataset.seed); return window.KERN.zahl(+a.loesung.toPrecision(3)); });
      await p.fill("[data-re='wert']", l); await p.click("[data-re='pruefen']");
      pruefe(/Richtig/.test(await txt(".re-rueck")), "Rechenaufgabe " + (i + 1) + " mit Eingabe " + l + " als richtig erkannt");
      await p.click("[data-re='neu']");
    }
    await p.fill("[data-re='wert']", "999999"); await p.click("[data-re='pruefen']");
    pruefe(/Noch nicht richtig/.test(await txt(".re-rueck")) && /3 von 4/.test(await txt(".re-stand")), "Falsche Eingabe erkannt, Zähler 3 von 4");
    await p.fill("[data-re='wert']", "zwölf"); await p.click("[data-re='pruefen']");
    pruefe(/Bitte eine Zahl/.test(await txt(".re-rueck")), "Ungültige Eingabe abgefangen");
    await shot("rechnen.png");
    await p.goto(base + "index.html#/fakten"); await p.waitForSelector(".fakt");
    pruefe(/Normreihe E12/.test(await txt("main")) && /Z-Diode/.test(await txt("main")) && /Tastkopf 10:1/.test(await txt("main")), "Fachwerte-Seite zeigt Paket-8-Gruppen");
    for (const w of [360, 390]) {
      await p.setViewportSize({ width: w, height: 800 });
      for (const r of ["thema/kondensator/animation", "thema/spule/animation", "thema/transistor/animation", "thema/ledzdiode/animation", "thema/oszilloskop/animation", "thema/rechnen/animation", "thema/ledzdiode/aufbau"]) {
        await p.goto(base + "index.html#/" + r); await p.waitForSelector("main h2, main .labor");
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        pruefe(sw <= w, "Breite " + w + " px ohne Querscrollen: " + r + " (" + sw + ")");
      }
      await p.goto(base + "index.html#/thema/transistor/animation"); await p.waitForSelector(".tr-mess tr");
      for (const t of ["pnp", "pmos"]) {
        await p.click("[data-tr='" + t + "']");
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        pruefe(sw <= w, "Breite " + w + " px ohne Querscrollen: Transistor " + t + " (" + sw + ")");
      }
    }
    await p.setViewportSize({ width: 400, height: 860 });
    // Paket 9: Beleuchtung und Signale
    const P9 = { beleuchtung: "Schaltplan lesen", blinker: "Blinker", scheinwerfer: "Scheinwerfer", anhaenger: "Anhängersteckdose" };
    for (const id of Object.keys(P9)) for (const teil of ["funktion", "aufbau", "fehler"]) {
      await p.goto(base + "index.html#/thema/" + id + "/" + teil);
      await p.waitForFunction(t => document.querySelector(".brot") && document.querySelector(".brot").textContent.includes(t), P9[id]);
      pruefe(!/undefined|NaN/.test(await txt("main")), "Paket 9: " + id + "/" + teil + " ohne undefined/NaN");
    }
    await p.goto(base + "index.html#/thema/beleuchtung/training"); await p.waitForSelector(".karten");
    pruefe((await p.$$(".tabinhalt .karte")).length === 17, "Beleuchtung: 7 Messfälle, 6 Verständnisfragen, 4 Praxisaufgaben");
    const duenn = await p.evaluate(() => { const T = window.TRAINER; return T.THEMEN.filter(t => T.faelleVon(t).length < 6).map(t => t.id + ":" + T.faelleVon(t).length); });
    pruefe(duenn.length === 0, "Jedes Thema hat mindestens 6 Fälle" + (duenn.length ? " (zu wenig: " + duenn.join(", ") + ")" : ""));
    await p.goto(base + "index.html#/thema/klemmen/training"); await p.waitForSelector(".karten");
    pruefe((await p.$$(".tabinhalt .karte")).length === 9, "Klemmen: 4 Messfälle, 4 Verständnisfragen, 1 Schaltplanaufgabe");
    {
      const vs = p.viewportSize(); await p.setViewportSize({ width: 390, height: 844 });
      await p.goto(base + "index.html#/fall/sen-v3"); await p.waitForSelector("#antwort input");
      const breit = await p.evaluate(() => Math.max(document.documentElement.scrollWidth, ...[...document.querySelectorAll(".wahl-opt")].map(e => e.getBoundingClientRect().right)));
      pruefe((await p.$$("#antwort input[type=radio]")).length === 4 && breit <= 390, "Lange Antworten als Auswahlknöpfe, 390 px ohne Querscrollen (" + Math.round(breit) + ")");
      const reihen = new Set();
      for (let i = 0; i < 6; i++) { await p.goto(base + "index.html#/fall/sen-v3?r=" + i); await p.waitForSelector("#antwort input"); reihen.add((await p.$$eval("#antwort input", e => e.map(x => x.value))).join()); }
      pruefe(reihen.size > 1, "Antwortreihenfolge wird gemischt");
      await p.setViewportSize(vs);
    }
    // Paket 10: freie Zahleneingabe, Reihenfolge, Messgerät anschließen, Messprotokoll, Schaltplan lesen, Rückmeldung je Antwort.
    // Eigener Browser-Kontext: die absichtlich falschen Antworten sollen die Lernkartei der späteren Prüfungen nicht verändern.
    {
      const ctx10 = await browser.newContext({ viewport: { width: 400, height: 860 } });
      const p = await ctx10.newPage();
      p.on("pageerror", e => fehler.push("Laufzeitfehler: " + e.message));
      p.on("console", m => { if (m.type() === "error") fehler.push("Konsole: " + m.text()); });
      const txt = async sel => (await p.textContent(sel)).replace(/\u00a0/g, " ");
      const waehle = async v => p.check("#antwort input[value='" + v + "']");
      await p.goto(base + "index.html", { waitUntil: "networkidle" });
      await p.goto(base + "index.html#/fall/sw-7"); await p.waitForSelector("#zahlWert");
      pruefe(!(await p.$("#antwort input[type=radio]")) && /A/.test(await txt(".zahl-einheit")), "Rechenfall: Eingabefeld statt Auswahl");
      await p.fill("#zahlWert", "4,17"); await p.click("#pruefen");
      pruefe(/Nicht ganz/.test(await txt("#rueck")) && /Typischer Fehler/.test(await txt("#rueck")) && /13,2/.test(await txt("#rueck")), "Rechenfall: Fehlbild erkannt und erklärt");
      await p.goto(base + "index.html#/fall/sw-7?n=2"); await p.waitForSelector("#zahlWert");
      await p.fill("#zahlWert", "4,6"); await p.press("#zahlWert", "Enter");
      pruefe(/Richtig/.test(await txt("#rueck")), "Rechenfall: 4,6 A richtig (Eingabetaste)");
      await p.goto(base + "index.html#/fall/sw-7?n=3"); await p.waitForSelector("#zahlWert");
      await p.fill("#zahlWert", "vier"); await p.click("#pruefen");
      pruefe((await txt("#rueck")) === "", "Rechenfall: ungültige Eingabe wird nicht gewertet");

      await p.goto(base + "index.html#/fall/gsk-s1"); await p.waitForSelector(".reihe li");
      pruefe(!!(await p.$(".labor-host .lab-svg")) && !(await p.isVisible(".labor-host [data-modus=messen]")), "Schaltplan lesen: Plan ohne Messgerät");
      const soll = ["f1", "s1", "l1", "h1", "l2", "l3"];
      for (let i = 0; i < soll.length; i++) {   // mit den Pfeilen sortieren
        for (let n = 0; n < soll.length; n++) {   // begrenzt: bewegt der Knopf nichts, schlägt die Prüfung unten fehl statt zu hängen
          const ids = await p.$$eval(".reihe li", e => e.map(x => x.dataset.id)), j = ids.indexOf(soll[i]);
          if (j === i) break;
          await p.click(".reihe li[data-id=" + soll[i] + "] [data-schieb='-1']");
        }
      }
      await p.click("#pruefen");
      pruefe(/Richtig/.test(await txt("#rueck")), "Reihenfolge: mit Pfeilen sortiert und richtig gewertet");

      await p.goto(base + "index.html#/fall/gsk-a2"); await p.waitForSelector("main .labor svg");
      await p.click("#pruefen");
      pruefe((await txt("#rueck")) === "", "Messgerät anschließen: ohne Messstelle keine Wertung");
      await p.click("[data-modus=messen]"); await p.selectOption("[data-wahl=rot]", "N2"); await p.selectOption("[data-wahl=schwarz]", "M");
      await p.click("#pruefen");
      pruefe(/Nicht ganz/.test(await txt("#rueck")) && /N2 \(rot\)/.test(await txt("#rueck")), "Messgerät anschließen: falsche Messstelle erkannt");
      await p.goto(base + "index.html#/fall/gsk-a2?n=2"); await p.waitForSelector("main .labor svg");
      await p.click("[data-modus=messen]"); await p.selectOption("[data-wahl=rot]", "N3"); await p.selectOption("[data-wahl=schwarz]", "N2");
      await p.click("#pruefen");
      pruefe(/Richtig/.test(await txt("#rueck")), "Messgerät anschließen: Spannungsfall über L1 richtig");

      await p.goto(base + "index.html#/fall/gsk-p1"); await p.waitForSelector(".protokoll");
      const prot = await txt(".protokoll");
      pruefe(/1,6\d\d V/.test(prot) && !/undefined|NaN/.test(prot), "Messprotokoll mit Werten aus dem Modell (" + prot.replace(/\s+/g, " ").slice(0, 90) + ")");
      await waehle("masse"); await p.click("#pruefen");
      pruefe(/Deine Antwort/.test(await txt("#rueck")) && /Millivolt/.test(await txt("#rueck")), "Rückmeldung zur gewählten falschen Antwort");
      await p.goto(base + "index.html#/fall/gsk-v2"); await p.waitForSelector("#zahlWert");
      pruefe(true, "Alter Auswahlfall gsk-v2 jetzt als Rechenfall");
      await p.goto(base + "index.html#/thema/grundstromkreis/training"); await p.waitForSelector(".karten");
      pruefe(/Grundwissen/.test(await txt(".karten")) && /Meister|Anwenden/.test(await txt(".karten")), "Fallübersicht zeigt Stufen");
      // Wissensthema aus den geprüften Lerninhalten: keine Animation, Quellenliste, Fälle
      await p.goto(base + "index.html#/thema/xenonled"); await p.waitForSelector(".tabs");
      pruefe(!/Animation/.test(await txt(".tabs")) && /Quellen dieses Themas/.test(await txt("details.quellen summary")), "Wissensthema: Text-Tabs ohne Animation, Quellenliste");
      await p.goto(base + "index.html#/fall/xl-8"); await p.waitForSelector("#zahlWert");
      await p.fill("#zahlWert", "20"); await p.click("#pruefen");
      pruefe(/Richtig/.test(await txt("#rueck")), "Wissensthema: Rechenfall Kennzahl");
      await p.goto(base + "index.html#/fakten"); await p.waitForSelector("main h3");
      pruefe(/Bereich 5: KFZ-Elektrik/.test(await txt("main")) && /Fundstelle: „/.test(await txt("main")), "Fachwerte: Gruppe der Lerninhalte mit Fundstelle");
      await ctx10.close();
    }
    await p.goto(base + "index.html#/thema/beleuchtung/animation"); await p.waitForSelector("main .labor svg");
    pruefe(/Lichtschalter/.test(await txt("main")) && /Lenkstockschalter/.test(await txt("main")), "Beleuchtung: Labor mit Licht- und Lenkstockschalter");
    await shot("beleuchtung.png");
    await p.goto(base + "index.html#/fall/lv-1"); await p.waitForSelector("#antwort");
    pruefe(!(await p.$(".labor-host .labor")) && /Kl\. 56b/.test(await txt("#antwort")), "Verständnisfrage im Netzthema: ohne Labor, eigene Antworten");
    await waehle("56b"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && /Zur Fallübersicht/.test(await txt("#rueck")), "Verständnisfrage gelöst");
    await p.goto(base + "index.html#/fall/bel-7"); await p.waitForSelector("main .labor svg");
    pruefe(/Fehlerhaftes Element/.test(await txt(".antwort")), "Messfall Beleuchtung bleibt Netzfall");
    // Blinker
    await p.goto(base + "index.html#/thema/blinker/animation"); await p.waitForSelector(".bl-diagramm rect.bl-hell");
    pruefe(/75 Perioden pro Minute/.test(await txt(".bl-befund")) && (await p.$$(".bl-diagramm rect.bl-hell")).length > 10, "Blinker: 0,8 s → 75 pro Minute, Zeitdiagramm");
    await p.click("[data-bl='ausfall']");
    pruefe(/150 Perioden pro Minute/.test(await txt(".bl-befund")) && /dunkel/.test(await txt(".bl-diagramm")), "Blinker: Lampenausfall verdoppelt die Frequenz");
    await p.click("[data-bl='ausfall']"); await p.click("[data-bl='versatz']");
    pruefe(/nicht synchron/.test(await txt(".bl-befund")), "Blinker: versetzte Leuchte wird erkannt");
    await shot("blinker.png");
    await p.goto(base + "index.html#/fall/bl-4"); await p.waitForSelector(".bl-diagramm rect.bl-hell");
    pruefe(!/Perioden pro Minute/.test(await txt(".bl-befund")), "Blinker-Fall: Bewertung verdeckt");
    await waehle("spaet"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && /1,2 s/.test(await txt(".bl-befund")), "Blinker-Fall gelöst, Ansprechzeit aufgedeckt");
    // Scheinwerfer
    await p.goto(base + "index.html#/thema/scheinwerfer/animation"); await p.waitForSelector(".sw-befund b");
    pruefe(/−1,2 %/.test(await txt(".sw-befund")) && /Grundeinstellung/.test(await txt(".sw-befund")) && !!(await p.$(".sw-grund")), "Scheinwerfer: 12 cm auf 10 m = −1,2 %, Grundeinstellung");
    await setzeRange("[data-sw='cm']", 3);
    pruefe(/zu hoch/.test(await txt(".sw-befund")), "Scheinwerfer: 3 cm ist zu hoch");
    await setzeRange("[data-sw='h']", 0.9);
    pruefe(await p.$eval(".sw-var", e => !e.hidden), "Scheinwerfer: Herstellervariante bei 0,8–1,0 m wählbar");
    await shot("scheinwerfer.png");
    await p.goto(base + "index.html#/fall/sw-3"); await p.waitForSelector(".sw-befund p");
    pruefe(!/%/.test(await txt(".sw-befund")) && !(await p.$(".sw-grund")), "Scheinwerfer-Fall: Neigung und Grenzwerte verdeckt");
    await waehle("grenz"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")) && /−2,2 %/.test(await txt(".sw-befund")), "Scheinwerfer-Fall gelöst, Neigung aufgedeckt");
    // Anhängersteckdose
    await p.goto(base + "index.html#/thema/anhaenger/animation"); await p.waitForSelector(".an-dose [data-pin]");
    await p.click(".an-dose [data-pin='7']");
    pruefe(/gegen Pin 3: 12,6/.test(await txt(".an-anzeige")), "Anhänger: Pin 7 bei Standlicht 12,6 V gegen Pin 3");
    await p.click(".an-dose [data-pin='3']");
    pruefe(/Massepin/.test(await txt(".an-anzeige")) && (await p.$$(".an-tab tbody tr")).length === 13, "Anhänger: Massepin und Belegungstabelle");
    await shot("anhaenger.png");
    await p.goto(base + "index.html#/fall/an-3"); await p.waitForSelector(".an-dose [data-pin]");
    await p.click(".an-dose [data-pin='1']");
    pruefe(/kein definierter Wert/.test(await txt(".an-anzeige")), "Anhänger-Fall: Masse offen → kein definierter Wert gegen Pin 3");
    await p.click("[data-anb='fahrzeug']"); await p.click(".an-dose [data-pin='1']");
    pruefe(/Fahrzeugmasse: 12,6/.test(await txt(".an-anzeige")), "Anhänger-Fall: gegen Fahrzeugmasse normal");
    await waehle("masse"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Anhänger-Fall gelöst");
    await p.goto(base + "index.html#/"); await p.waitForSelector(".karten");
    pruefe(/Beleuchtung und Signale/.test(await txt("main")), "Startseite zeigt das Gebiet Beleuchtung und Signale");
    await p.goto(base + "index.html#/fakten"); await p.waitForSelector(".fakt");
    pruefe(/Beleuchtung und Lichtsignale \(UN R48\)/.test(await txt("main")) && /Anhängersteckdose 13-polig/.test(await txt("main")) && /Stromlaufplan/.test(await txt("main")), "Fachwerte-Seite zeigt Paket-9-Gruppen");
    for (const w of [360, 390]) {
      await p.setViewportSize({ width: w, height: 800 });
      for (const r of ["thema/beleuchtung/animation", "thema/blinker/animation", "thema/scheinwerfer/animation", "thema/anhaenger/animation", "thema/beleuchtung/funktion", "thema/anhaenger/funktion", "thema/scheinwerfer/funktion", "fall/lv-2"]) {
        await p.goto(base + "index.html#/" + r); await p.waitForSelector("main h2");
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        pruefe(sw <= w, "Breite " + w + " px ohne Querscrollen: " + r + " (" + sw + ")");
      }
    }
    await p.setViewportSize({ width: 400, height: 860 });
    // Paket 6: Lernsystem
    const loesung = id => p.evaluate(id => {
      const K = window.KERN;
      for (const n of Object.values(K.NETZE)) for (const f of (n.faelle || [])) if (f.id === id) return f.loesung;
      for (const l of Object.values(K.SIGNAL_FAELLE)) for (const f of l) if (f.id === id) return f.loesung;
      for (const l of Object.values(K.VERSTAENDNIS)) for (const f of l) if (f.id === id) return f.loesung;
      for (const l of Object.values(K.AUFGABEN)) for (const f of l) if (f.id === id && f.loesung) return f.loesung;
      const g = K.GEN_FAELLE.find(f => f.id === id); return g ? K.genFehler(g.fehler).kategorie : null;
    }, id);
    const falscheWahl = async () => {
      const id = await p.getAttribute("#antwort", "data-fall"), l = await loesung(id);
      // Rechen- und Reihenfolgefälle (seit P16 auch in der Lernkartei): falsche Zahl bzw. Startreihenfolge (nie richtig)
      if (await p.$("#zahlWert")) { await p.fill("#zahlWert", "987654"); return id; }
      if (await p.$(".reihe-ein")) return id;
      const v = await p.$$eval("#antwort option, #antwort input", (o, l) => o.map(x => x.value).find(x => x && x !== l), l);
      await waehle(v); return id;
    };
    const P6 = () => p.evaluate(() => JSON.parse(localStorage.getItem("kfz-elektronik-trainer.v1")));
    await p.goto(base + "index.html#/lernen"); await p.waitForSelector(".kartei");
    const vorher = await P6();
    pruefe(Object.keys(vorher.sr).length >= 10 && Object.values(vorher.sr).every(x => x.fach === 2), "Gelöste Fälle liegen in Fach 2 der Lernkartei");
    await p.click("#wdhStart"); await p.waitForSelector("#antwort[data-fall]");
    const wId = await falscheWahl(); await p.click("#pruefen");
    pruefe(/Nicht ganz/.test(await txt("#rueck")) && /Fach 1 von 5/.test(await txt("#rueck")), "Wiederholung: falsche Antwort → Fach 1");
    pruefe((await P6()).sr[wId].fach === 1, "Lernkartei gespeichert");
    const brot1 = await txt(".brot");
    await p.click("#rueck a.btn"); await p.waitForFunction(() => /2 von/.test(document.querySelector(".brot").textContent));
    pruefe(/1 von 5/.test(brot1) && /2 von 6/.test(await txt(".brot")), "Falsch beantworteter Fall kommt in der Sitzung noch einmal");
    await p.goto(base + "index.html#/lernen"); await p.waitForSelector("#prStart");
    for (const c of await p.$$(".prGebiet")) if ((await c.getAttribute("value")) !== "KFZ-Elektronik: Bussysteme") await c.uncheck();
    await p.selectOption("#prAnzahl", "10"); await p.click("#prStart"); await p.waitForSelector("#uhr");
    pruefe(/Restzeit 1[45]:\d\d/.test(await txt("#uhr")), "Prüfung läuft mit Zeitlimit 15 min");
    let pr = await p.evaluate(() => JSON.parse(sessionStorage.getItem("kfz-elektronik-trainer.pruefung")));
    pruefe(pr.fragen.length === 10 && pr.fragen.every(q => q.gebiet === "KFZ-Elektronik: Bussysteme") && new Set(pr.fragen.map(q => q.id)).size === 10, "10 verschiedene Fragen aus dem gewählten Gebiet");
    // Die Ziehung ist zufällig: Fragen mit Auswahlantwort nach vorn, damit die folgenden Klickschritte immer passen
    const mitAuswahl = [];
    for (const q of pr.fragen) mitAuswahl.push(q.id && (await loesung(q.id)) != null);
    pr.fragen = pr.fragen.map((q, i) => [q, mitAuswahl[i]]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    pruefe(mitAuswahl.filter(Boolean).length >= 3, "Prüfung enthält Auswahlfragen");
    await p.evaluate(x => sessionStorage.setItem("kfz-elektronik-trainer.pruefung", JSON.stringify(x)), pr);
    await p.reload(); await p.waitForSelector("#uhr");
    pruefe(!(await p.$("#pruefen")) && !/Richtig!/.test(await txt("main")), "Prüfung: keine Lösung vor der Abgabe");
    const l1 = await loesung(pr.fragen[0].id); await waehle(l1);
    const frage = n => p.waitForFunction(n => new RegExp("Frage " + n + " von").test(document.querySelector(".brot").textContent), n);
    await p.click("#weiter"); await frage(2); await p.click("#zurueck"); await frage(1);
    pruefe((await gewaehlt()) === l1, "Antwort bleibt beim Zurückblättern erhalten");
    await p.click("#weiter"); await frage(2);
    await falscheWahl();
    await p.evaluate(() => { const k = "kfz-elektronik-trainer.pruefung", x = JSON.parse(sessionStorage.getItem(k)); x.ende = Date.now() + 1500; sessionStorage.setItem(k, JSON.stringify(x)); });
    await p.reload(); await p.waitForSelector(".pr-ergebnis", { timeout: 8000 });
    pruefe(/1 von 10 richtig \(10 %\) · 8 nicht beantwortet/.test(await txt(".pr-ergebnis")), "Zeitablauf: automatische Abgabe, 1/10, 8 offen");
    pruefe((await p.$$(".pr-liste li")).length === 10 && /Bussysteme/.test(await txt(".tab")), "Ergebnis mit Einzelfragen und Gebietstabelle");
    const nach = await P6();
    pruefe(nach.pruefungen.length === 1 && nach.pruefungen[0].richtig === 1 && nach.sr[pr.fragen[0].id].fach >= 2 && nach.sr[pr.fragen[2].id].fach === 1, "Prüfung gespeichert, Lernkartei aktualisiert (offen = Fach 1)");
    await p.goto(base + "index.html#/pruefung/3"); await p.waitForSelector(".pr-ergebnis");
    pruefe(!(await p.$("#antwort")), "Abgegebene Prüfung lässt sich nicht weiter bearbeiten");
    await p.goto(base + "index.html#/fortschritt"); await p.waitForSelector(".ga-tab");
    const gaTabs = await p.$$(".ga-tab");
    const bZeilen = await gaTabs[0].$$("tbody tr"), lZeilen = await gaTabs[1].$$("tbody tr"), bTxt = await gaTabs[0].textContent(), lTxt = await gaTabs[1].textContent();
    const nLeer = await p.evaluate(() => window.KERN.MEISTER_BEREICHE.filter(b => !b.themen.length).length);
    pruefe(bZeilen.length === 8 && /5\. KFZ-Elektrik/.test(bTxt) && (nLeer === 0 || /noch keine Inhalte – geplant in Paket/.test(bTxt)) && !/Ohne Zuordnung/.test(bTxt), "Auswertung nach den 8 Qualifikationsbereichen (leere sichtbar)");
    pruefe(lZeilen.length >= 8 && /KFZ-Elektronik: Bussysteme/.test(lTxt) && /KFZ-Elektrik: Hochvolt/.test(lTxt) && /KFZ-Elektrik: Beleuchtung und Signale/.test(lTxt), "Auswertung nach Lerngebieten");
    pruefe(/Prüfungen/.test(await txt("main")) && /1 \/ 10/.test(await txt("main")), "Prüfungsverlauf auf der Fortschrittsseite");
    await shot("lernen-fortschritt.png");
    const norm = await p.evaluate(() => {
      const n = window.TRAINER.normalisiere({ app: "kfz-elektronik-trainer", version: 1, faelle: {}, sr: { a: { fach: 9, faellig: 1 }, b: { fach: 3, faellig: 5 }, "x y": { fach: 1, faellig: 1 } }, pruefungen: [{ datum: "2026-01-01", n: 5, richtig: 9 }] });
      const alt = window.TRAINER.normalisiere({ app: "kfz-elektronik-trainer", version: 1, faelle: {} });
      return { sr: n.sr, pr: n.pruefungen[0], alt: [alt.sr, alt.pruefungen] };
    });
    pruefe(JSON.stringify(norm.sr) === '{"b":{"fach":3,"faellig":5}}' && norm.pr.richtig === 5 && JSON.stringify(norm.alt) === "[{},[]]", "Import prüft Lernkartei/Prüfungen; alte Dateien ohne diese Felder gehen");

    // Paket M0: Meisterprüfung
    await p.goto(base + "index.html#/"); await p.waitForSelector("main h3");
    const startTxt = await txt("main");
    pruefe(/5\. KFZ-Elektrik/.test(startTxt) && /7\. KFZ-Elektronik/.test(startTxt) && (nLeer === 0 || /Weitere Bereiche der Meisterprüfung/.test(startTxt)) && (await p.$$("a.karte[href^='#/meister/']")).length === nLeer, "Startseite nach Qualifikationsbereichen, leere Bereiche verlinkt");
    pruefe(await p.evaluate(() => window.TRAINER.THEMEN.every(t => window.KERN.meisterBereichVon(t.id))), "Jedes Thema ist einem Qualifikationsbereich zugeordnet");
    pruefe(await p.evaluate(() => { const ids = []; window.KERN.MEISTER_BEREICHE.forEach(b => b.themen.forEach(t => ids.push(t))); return new Set(ids).size === ids.length && ids.every(id => window.TRAINER.THEMEN.some(t => t.id === id)); }), "Bereichszuordnung ohne Doppelte und ohne unbekannte Themen");
    await p.goto(base + "index.html#/meister"); await p.waitForSelector(".mp-noten");
    pruefe((await p.$$(".mp-bereich")).length === 8 && /Modul 5: Unternehmerprüfung/.test(await txt(".mp-tab")) && /Ende nach 17 h/.test(await txt(".mp-tab")), "Meister-Seite: 8 Bereiche, 5 Module mit Zeiten");
    pruefe((await p.$$("select[data-mpn]")).length === 11, "Ohne Anrechnung: 11 Gegenstände im Notenrechner");
    await p.selectOption("#mpAnr", "lap"); await p.waitForFunction(() => document.querySelectorAll("select[data-mpn]").length === 9);
    pruefe(/angerechnet, wenn die Prüfungsstelle zustimmt/.test(await txt(".mp-tab")), "Lehrabschluss: Teil A als angerechnet markiert");
    for (const [k, v] of [["m1b1", "1"], ["m1b2", "1"], ["m2b", "2"], ["m3ft", "1"], ["m3pz", "2"], ["m3fk", "1"], ["m3sk", "2"], ["m4", "bestanden"]]) await p.selectOption("select[data-mpn='" + k + "']", v);
    pruefe(/offen/.test(await txt(".mp-ergebnis")), "Notenrechner: ohne Modul 5 offen");
    await p.selectOption("select[data-mpn='m5']", "bestanden");
    const erg = await txt(".mp-ergebnis");
    pruefe(/Modul 1\s*mit Auszeichnung/.test(erg) && /Modul 3\s*mit Auszeichnung/.test(erg) && /Meisterprüfung\s*bestanden/.test(erg) && /nicht ausdrücklich/.test(erg), "Notenrechner: Teil A angerechnet, B mit Sehr gut → Modul 1 mit Auszeichnung; Modul 2 mit Gut → gesamt bestanden mit Hinweis");
    const mGesp = await P6();
    pruefe(mGesp.meister.anrechnung === "lap" && mGesp.meister.noten.m5 === "bestanden" && mGesp.meister.noten.m1b1 === 1, "Ausgangslage und Noten gespeichert");
    await p.selectOption("select[data-mpn='m2b']", "5");
    pruefe(/nicht bestanden/.test(await txt(".mp-ergebnis")) && /negativ bewerteten/.test(await txt(".mp-ergebnis")), "Note 5 → nicht bestanden mit Wiederholungshinweis");
    await p.goto(base + "index.html#/meister/fahrwerk"); await p.waitForSelector("#b-fahrwerk");
    pruefe(!!(await p.$("#b-fahrwerk a[href='#/thema/fw-57a']")), "Direktlink auf einen Bereich mit seinen Themen");
    const mnorm = await p.evaluate(() => window.TRAINER.normalisiere({ app: "kfz-elektronik-trainer", version: 1, meister: { anrechnung: "toString", noten: { m1a: 6, m1b1: 2, m3ft: "1", m4: "ja", m5: "nicht", fremd: 1 } } }).meister);
    pruefe(JSON.stringify(mnorm) === '{"anrechnung":"keine","noten":{"m1b1":2,"m5":"nicht"},"termin":null}', "Import prüft Meister-Daten");
    for (const w of [360, 390]) {
      await p.setViewportSize({ width: w, height: 800 });
      for (const r of ["meister", "", "lernen", "fortschritt"]) {
        await p.goto(base + "index.html#/" + r); await p.waitForSelector("main h2, main h3");
        const sw = await p.evaluate(() => document.documentElement.scrollWidth);
        pruefe(sw <= w, "Breite " + w + " px ohne Querscrollen: #/" + r + " (" + sw + ")");
      }
    }
    await shot("meister.png");
    await p.setViewportSize({ width: 400, height: 860 });

    await p.goto(base + "index.html#/fakten");
    pruefe((await p.$$(".fakt")).length > 50, "Fachwerte-Seite listet alle FACTS");
    pruefe((await p.$$(".fakt .st-TODO-PRUEFEN")).length === 0 && (await p.$$(".fakt .st-nominal")).length > 0, "Keine offenen TODO-PRÜFEN mehr bei den Fachwerten (Legende ausgenommen)");
    await shot("fakten.png");

    // Paket M8: Fachgespräch-Trainer, Probeprüfungen Modul 3, Zeichenaufgabe, „Wo misst du als Nächstes?“
    const prWeg = () => p.evaluate(() => sessionStorage.setItem("kfz-elektronik-trainer.pruefung", "null"));
    await p.goto(base + "index.html#/fachgespraech"); await p.waitForSelector("#fgB");
    await p.selectOption("#fgAnzahl", "10"); await p.click("#fgB"); await p.waitForSelector(".le-text");
    pruefe(/Lernergebnis § 11 Abs\. 3 Z \d+/.test(await txt("h2")) && /Gesprächszeit 0:0\d · mindestens 45 min/.test(await txt("#fgUhr")), "Fachgespräch B: Lernergebnis nach § 11 Abs. 3 und Gesprächsuhr");
    pruefe((await p.$$(".fg-krit")).length === 5 && /Zusatzfrage:/.test(await txt(".fg-fragen")), "Fachgespräch B: fünf Kriterien mit Konflikt-Zusatzfrage");
    await p.check(".fg-krit:nth-of-type(1) input[value='2']");
    await p.click("#fgEnde"); await p.waitForSelector("table");
    pruefe(/kürzer als die Mindestdauer von 45 Minuten/.test(await txt("main")) && /keine Note/.test(await txt("main")), "Fachgespräch: Auswertung mit Zeitprüfung, keine Note");
    await shot("fachgespraech.png");
    await p.goto(base + "index.html#/fachgespraech"); await p.click("#fgA"); await p.waitForSelector(".le-text");
    pruefe((await p.$$(".fg-krit")).length === 3 && / von 5/.test(await txt(".pr-kopf")), "Fachgespräch A: fünf Lernergebnisse, drei Kriterien");
    await prWeg();
    await p.goto(base + "index.html#/probe"); await p.reload(); await p.waitForSelector(".probe-start");
    pruefe((await p.$$(".probe-start")).length === 4, "Probeprüfungen: vier Gegenstände von Modul 3");
    await p.click(".probe-start[data-probe='m3ft']"); await p.waitForSelector("#weiter");
    const prFt = await p.evaluate(() => JSON.parse(sessionStorage.getItem("kfz-elektronik-trainer.pruefung")));
    pruefe(prFt.les.length === 15 && prFt.les.filter(l => l.wahl).length === 3 && new Set(prFt.fragen.map(f => f.id)).size === prFt.fragen.length,
      "Fachtechnologie: 12 + 3 Lernergebnisse, kein Fall doppelt");
    pruefe(/Restzeit 1(40:00|39:5\d) · geplant 120 min/.test(await txt("#uhr")), "Fachtechnologie: Ende nach 140 min, geplant 120 min");
    await p.goto(base + "index.html#/pruefung/abgabe"); await p.click("#abgeben"); await p.waitForSelector("text=Nach Lernergebnis");
    pruefe(/Nach Lernergebnis \(§ 13\)/.test(await txt("main")) && /rechnet Prozent nicht in Noten um/.test(await txt("main")), "Probeprüfung: Auswertung je Lernergebnis, kein Notenschlüssel");
    await prWeg();
    await p.goto(base + "index.html#/probe"); await p.reload(); await p.waitForSelector(".probe-start");
    await p.click(".probe-start[data-probe='m3pz']"); await p.waitForSelector(".le-text");
    pruefe(/Zeichenaufgabe:/.test(await txt("h2")), "Planung und Zeichnen: beginnt mit der Zeichenaufgabe");
    await p.click("text=Weiter zu Frage 1"); await p.waitForSelector("#zurueck");
    await p.goto(base + "index.html#/pruefung/abgabe"); await p.click("#abgeben"); await p.waitForSelector("#zCheck");
    await p.check("#zCheck input[data-pp='0']");
    pruefe(/1 von \d+ Prüfpunkten erfüllt/.test(await txt("#zStand")), "Zeichenaufgabe: Selbstkontrolle nach § 14 Abs. 2 nach der Abgabe");
    const pz = await p.evaluate(() => JSON.parse(localStorage.getItem("kfz-elektronik-trainer.v1")).pruefungen[0]);
    pruefe(pz.art === "m3pz" && pz.zeichnen && pz.zeichnen.erfuellt === 1, "Probeprüfung und Zeichen-Selbstkontrolle gespeichert");
    await shot("probe-zeichnen.png");
    await prWeg();
    await p.goto(base + "index.html#/fall/gsk-w1"); await p.reload(); await p.waitForSelector("[data-mp='N2']");
    await p.click("[data-mp='N2']"); await p.click("[data-mp='N1']"); await p.check("input[value='s1']"); await p.click("#pruefen");
    pruefe(/Richtig!/.test(await txt("#rueck")) && /12,60 V/.test(await txt("#nxProt")), "Wo misst du als Nächstes? N2 → N1 findet S1, Werte aus dem Modell");
    await p.goto(base + "index.html#/fall/gsk-w2"); await p.waitForSelector("[data-mp='N1']");
    await p.click("[data-mp='N1']"); await p.check("input[value='h1']"); await p.click("#pruefen");
    pruefe(/nicht bewiesen/.test(await txt("#rueck")), "Wo misst du als Nächstes? Richtiger Befund ohne Beweismessung zählt nicht");


    // P13: Hochvolt-Themen aus inhalte/hochvolt.json, Labore Vorladung und Ladesignal
    for (const id of ["hv-batterie", "hv-schuetz-vorladung", "hv-antrieb", "hv-dcdc-nebenaggregate", "hv-laden", "hv-hybrid"]) {
      for (const teil of ["funktion", "fehler", "training"]) {
        await p.goto(base + "index.html#/thema/" + id + "/" + teil); await p.waitForSelector(".tabinhalt");
        const t = await txt("main");
        if (!t.includes(HVH) || t.indexOf(HVH) > t.indexOf(await txt("h2")) + 200) fehler.push("HV-Hinweis fehlt oben: " + id + "/" + teil);
      }
    }
    pruefe(!fehler.some(f => f.startsWith("HV-Hinweis")), "P13: HV-Sicherheitshinweis auf allen neuen HV-Seiten oben sichtbar");
    await p.goto(base + "index.html#/thema/hv-schuetz-vorladung/animation"); await p.waitForSelector(".vl-tab td");
    pruefe(/Zeitkonstante/.test(await txt(".vl-tab")) && /50 ms/.test(await txt(".vl-tab")) && /HV-Ausbildung/.test(await txt("main")), "Vorladung: Labor im Inhaltsthema, τ = 50 ms, HV-Hinweis");
    await p.selectOption("[data-vl='Rp']", "500");
    pruefe(/nie erreicht/.test(await txt(".vl-befund")), "Vorladung: Leckpfad 500 Ω – Schwelle wird nie erreicht");
    await p.click("[data-vlm='ohne']");
    pruefe(/verschweißt/.test(await txt(".vl-befund")) && /4\.?000 A|4 000 A|4000 A/.test(await txt(".vl-tab")), "Vorladung: ohne Vorladung Einschaltstrom U / Ri");
    await shot("vorladung.png");
    await p.goto(base + "index.html#/thema/hv-laden/animation"); await p.waitForSelector(".cp-tab td");
    pruefe(/B2/.test(await txt(".cp-tab")) && /keine Energie an/.test(await txt(".cp-befund")), "Ladesignal: eingesteckt, Station bietet an – Zustand B2");
    await p.click("[data-cpfz='C']");
    pruefe(/15,0 A/.test(await txt(".cp-befund")) && /10,4 kW/.test(await txt(".cp-tab")) && /\+5,99\d V/.test(await txt(".cp-tab")), "Ladesignal: 25 % → 15 A, dreiphasig 10,4 kW, oberer Pegel ≈ 6 V");
    await p.selectOption("[data-cp='pp']", "1500");
    pruefe(/höchstens 13,0 A/.test(await txt(".cp-befund")), "Ladesignal: 13-A-Kabel begrenzt");
    await p.selectOption("[data-cp='fehler']", "diode");
    pruefe(/Diode fehlt/.test(await txt(".cp-befund")) && !/kW/.test(await txt(".cp-tab")), "Ladesignal: fehlende Diode erkannt, kein Laden");
    await p.selectOption("[data-cp='fehler']", "kurz");
    pruefe(/Zustand E/.test(await txt(".cp-befund")), "Ladesignal: Kurzschluss CP–PE = Zustand E");
    await p.selectOption("[data-cp='fehler']", "keiner");
    await p.$eval("[data-cp='d']", e => { e.value = "5"; e.dispatchEvent(new Event("input", { bubbles: true })); });
    pruefe(/digitale Kommunikation/.test(await txt(".cp-befund")) && !/undefined|NaN/.test(await txt(".labor")), "Ladesignal: 5 % = digitale Kommunikation");
    await shot("ladesignal.png");
    for (const id of ["mt-egas-gluehen", "ek-parkbremse-sitzheizung", "mt-motorsensoren", "ek-infotainment-dwa"]) {
      await p.goto(base + "index.html#/thema/" + id + "/funktion"); await p.waitForSelector(".tabinhalt");
      pruefe(!/undefined|NaN/.test(await txt("main")) && (await txt("main")).length > 1500, "Neues Thema " + id + " wird angezeigt");
    }

    // M9: Meisterarbeit-Trainer (Modul 1 Teil B)
    await p.goto(base + "index.html#/meisterarbeit"); await p.waitForSelector("#maB");
    pruefe(/4 bis 7/.test(await txt("main")) && /16 Stunden/.test(await txt("main")) && /keine Note/.test(await txt("main")), "Meisterarbeit: Start nennt Wahl 4 bis 7, 16 h und Grenze der App");
    await p.selectOption("#maAnzahl", "5"); await p.click("#maB"); await p.waitForSelector(".ma-plan");
    pruefe((await p.$$(".ma-plan .ma-min")).length === 15 && (await p.$$(".ma-plan .badge")).length === 5, "Meisterarbeit KFZ-Technik: 10 Pflicht- und 5 Wahl-Lernergebnisse");
    pruefe(/§ 8 Abs\. 1 Z 1/.test(await txt(".ma-plan")) && /§ 8 Abs\. 1 Z 10/.test(await txt(".ma-plan")), "Meisterarbeit: Lernergebnisse mit Fundstelle");
    pruefe(/15 Aufträge noch ohne Zeit/.test(await txt("#maZeit")), "Zeitplan: noch leer");
    const mins = await p.$$(".ma-min");
    for (const m of mins) await m.fill("70");
    pruefe(/Zu lang/.test(await txt("#maZeit")) && /17:00 h/.test(await txt("#maZeit")), "Zeitplan: 15 × 70 min = 17:30 h ist länger als das Ende nach 17 h");
    for (const m of mins) await m.fill("60");
    pruefe(/Plan passt/.test(await txt("#maZeit")) && /Reserve 1:00 h/.test(await txt("#maZeit")), "Zeitplan: 15 × 60 min passt, Reserve 1 h");
    await shot("meisterarbeit-plan.png");
    await p.goto(base + "index.html#/meisterarbeit/7"); await p.waitForSelector(".ma-karte");
    pruefe(/HV-Ausbildung/.test(await txt("main")) && (await txt("main")).indexOf("HV-Ausbildung") < (await txt("main")).indexOf("Er/Sie ist in der Lage"), "Meisterarbeit Z 7 (Laden für Elektrofahrzeuge): HV-Hinweis oben");
    pruefe((await p.$$(".ma-karte textarea")).length === 6 && (await p.$$(".fg-krit")).length === 6, "Auftrag: Arbeitskarte mit 6 Feldern, Selbstkontrolle mit 6 Kriterien");
    await p.fill("[data-feld='befund']", "Ruhestrom gemessen\nSollwert laut Herstellerunterlage");
    await p.check(".fg-krit input[value='2']");
    await p.reload(); await p.waitForSelector(".ma-karte");
    pruefe((await p.inputValue("[data-feld='befund']")).startsWith("Ruhestrom gemessen") && await p.isChecked(".fg-krit input[value='2']"), "Arbeitskarte und Selbstkontrolle bleiben nach dem Neuladen erhalten");
    await shot("meisterarbeit-auftrag.png");
    await p.goto(base + "index.html#/meisterarbeit/ende"); await p.waitForSelector("#maBeenden");
    await p.click("#maBeenden"); await p.waitForSelector(".ma-druck");
    pruefe(/1 von 15 ausgefüllt/.test(await txt("main")) && /Ruhestrom gemessen/.test(await txt(".ma-druck")) && /keine Note/.test(await txt("main")), "Meisterarbeit: Auswertung mit Arbeitskarten, ohne Note");
    pruefe(!/undefined|NaN/.test(await txt("main")), "Meisterarbeit: Auswertung ohne undefined/NaN");
    await p.goto(base + "index.html#/meisterarbeit/3"); await p.waitForSelector(".ma-karte");
    pruefe(await p.isDisabled(".ma-karte textarea"), "Nach dem Beenden gesperrt");
    const lsP = async () => JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1")));
    pruefe((await lsP()).meisterarbeit.art === "m1b2" && (await lsP()).meisterarbeit.fertig === true, "Meisterarbeit steht im Fortschritt (Export, Import, Löschen)");
    await p.setViewportSize({ width: 360, height: 800 });
    await p.goto(base + "index.html#/meisterarbeit/ende"); await p.waitForSelector(".ma-druck");
    pruefe(await p.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "Meisterarbeit-Auswertung bei 360 px ohne waagrechtes Scrollen");
    await p.setViewportSize({ width: 400, height: 860 });
    await p.emulateMedia({ media: "print" });
    pruefe(await p.evaluate(() => [...document.querySelectorAll(".ma-druck .karte-block")].filter((e) => e.offsetParent !== null).length) === 1, "Druckansicht: nur ausgefüllte Arbeitskarten");
    pruefe(await p.evaluate(() => getComputedStyle(document.body).color) === "rgb(0, 0, 0)", "Druckansicht: schwarze Schrift");
    await p.emulateMedia({ media: "screen" });
    await p.goto(base + "index.html#/meisterarbeit"); await p.waitForSelector("#maA");
    await p.click("#maA"); await p.waitForTimeout(200);   // Rückfrage ohne Zustimmung: nichts wird ersetzt
    pruefe(!(await p.$(".ma-plan")) && (await lsP()).meisterarbeit.art === "m1b2", "Neue Meisterarbeit ersetzt eine ausgefüllte erst nach Rückfrage");
    p.once("dialog", (d) => d.accept());
    await p.click("#maA"); await p.waitForSelector(".ma-plan");
    pruefe((await p.$$(".ma-plan .ma-min")).length === 2 && /§ 7 Abs\. 1 Z 2/.test(await txt(".ma-plan")), "Meisterarbeit Verarbeitungs- und Verbindungstechniken: 2 Lernergebnisse nach § 7");
    pruefe((await p.getAttribute(".ma-min", "max")) === "540", "§ 7: Minutenfeld höchstens bis zum Ende nach 9 h");
    await p.fill(".ma-min", "5000"); await p.press(".ma-min", "Tab");
    pruefe((await p.inputValue(".ma-plan .ma-min")) === "540" && /Knapp/.test(await txt("#maZeit")) && /1 Auftrag noch ohne Zeit/.test(await txt("#maZeit")), "§ 7: Eingabe 5000 wird auf 540 min gekappt und so angezeigt; offener Auftrag genannt");
    await p.goto(base + "index.html#/meisterarbeit/1"); await p.waitForSelector(".ma-karte");
    pruefe(!/§ 8 Abs/.test(await txt(".ma-karte")) && /Anlage 1, Endabnahme/.test(await txt(".ma-karte")), "§ 7-Auftrag: keine Fundstellen aus § 8, Endabnahme ohne Doppelklammer");
    await p.fill("[data-feld='kunde']", "Schweißnaht <prüfen> & dokumentieren");
    await p.reload(); await p.waitForSelector(".ma-karte");
    pruefe((await p.inputValue("[data-feld='kunde']")) === "Schweißnaht <prüfen> & dokumentieren", "Arbeitskarte: Text mit < und & bleibt unverändert");
    // Kaputter oder fremder Stand stürzt nicht ab
    await p.evaluate(() => { const d = JSON.parse(localStorage.getItem("kfz-elektronik-trainer.v1")); d.meisterarbeit = { art: "constructor", les: [] }; localStorage.setItem("kfz-elektronik-trainer.v1", JSON.stringify(d)); });
    await p.evaluate(() => history.replaceState(null, "", "#/meisterarbeit/plan")); await p.reload(); await p.waitForSelector("#maB");
    pruefe(!(await p.$(".ma-plan")), "Unbrauchbarer Meisterarbeit-Stand wird verworfen, Startseite erscheint");
    const maLes = await p.evaluate(() => window.KERN.leAufbauen("m1b1", window.KERN.MEISTERARBEIT.m1b1, 0, 0).map((l) => l.id));
    await p.evaluate((id) => { const d = JSON.parse(localStorage.getItem("kfz-elektronik-trainer.v1")); d.meisterarbeit = { art: "m1b1", les: [{ id: id }, { id: "gibtsnicht" }], plan: "x", karte: null }; localStorage.setItem("kfz-elektronik-trainer.v1", JSON.stringify(d)); }, maLes[0]);
    await p.evaluate(() => history.replaceState(null, "", "#/meisterarbeit/plan")); await p.reload(); await p.waitForSelector(".ma-plan");
    pruefe((await p.$$(".ma-plan .ma-min")).length === 1 && !/undefined|NaN/.test(await txt("main")), "Teilweise kaputter Stand: nur bekannte Lernergebnisse, ohne Plan und Karten, kein Absturz");
    // Erste Fassung von M9 speicherte getrennt: einmalige Übernahme
    await p.evaluate((id) => {
      const d = JSON.parse(localStorage.getItem("kfz-elektronik-trainer.v1")); delete d.meisterarbeit; localStorage.setItem("kfz-elektronik-trainer.v1", JSON.stringify(d));
      localStorage.setItem("kfz-elektronik-trainer.meisterarbeit", JSON.stringify({ art: "m1b1", les: [{ id: id }], plan: {}, karte: {}, bewertung: {}, anlass: {}, start: 1 }));
    }, maLes[1]);
    await p.reload(); await p.waitForSelector("main h2");
    pruefe((await lsP()).meisterarbeit.les[0].id === maLes[1] && (await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.meisterarbeit"))) === null, "Alte, getrennt gespeicherte Meisterarbeit wird übernommen");
    await p.goto(base + "index.html#/meisterarbeit"); await p.waitForSelector("#maVerwerfen");
    p.once("dialog", (d) => d.accept()); await p.click("#maVerwerfen"); await p.waitForSelector("#maB");
    pruefe((await lsP()).meisterarbeit === null && (await p.evaluate(() => document.activeElement && document.activeElement.id)) === "app", "Verwerfen löscht die Meisterarbeit, Fokus bleibt im Inhalt");

    // P16: Offene Prüfungsfragen, Fachbegriffe und Formeln
    await p.goto(base + "index.html#/offen"); await p.waitForSelector("#offZufall");
    const offN = await p.evaluate(() => window.KERN.OFFEN.length);
    pruefe(offN >= 12 && (await p.$$("a.karte[href^='#/offen/']")).length === offN, "Offene Fragen: alle " + offN + " Fragen in der Liste");
    const offId = await p.evaluate(() => window.KERN.OFFEN.find((o) => o.thema === "sv-wartung").id);
    await p.goto(base + "index.html#/offen/" + offId); await p.waitForSelector("#offText");
    await p.click("#offZeigen");
    pruefe(!(await p.$(".off-haken")) && /eigene Antwort/.test(await p.textContent("#toast")), "Offene Frage: Musterlösung erst nach eigener Antwort");
    await p.fill("#offText", "Wartung erhält den Sollzustand, zum Beispiel Ölwechsel. Inspektion stellt den Istzustand fest.");
    await p.click("#offZeigen"); await p.waitForSelector(".off-haken");
    const offE = await p.evaluate((id) => window.KERN.OFFEN.find((o) => o.id === id).erwartung.length, offId);
    pruefe((await p.$$(".off-haken")).length === offE && await p.evaluate(() => document.getElementById("offText").readOnly), "Offene Frage: Erwartungspunkte zum Abhaken, Antwort gesperrt");
    const haken = await p.$$(".off-haken"); await haken[0].check(); await haken[1].check();
    await p.click("#offSpeichern"); await p.waitForSelector("#offErgebnis");
    const offP = JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1"))).offen[offId];
    pruefe(offP && offP.erfuellt === 2 && offP.n === offE && /Ölwechsel/.test(offP.text) && new RegExp("2 von " + offE + " Punkten").test(await txt("#offErgebnis")), "Offene Frage: Selbstbewertung gespeichert");
    pruefe(!/undefined|NaN/.test(await txt("main")), "Offene Frage: ohne undefined/NaN");
    await p.goto(base + "index.html#/thema/sv-wartung/offen"); await p.waitForSelector(".tabinhalt .karten");
    pruefe(/Prüfungsfragen/.test(await txt(".tabs")) && /zuletzt 2 von/.test(await txt(".tabinhalt")), "Thema: Reiter Prüfungsfragen mit Stand");
    await p.goto(base + "index.html#/thema/sv-wartung/funktion"); await p.waitForSelector(".tabinhalt article");
    pruefe(/Fachbegriffe \(\d+\)/.test(await txt(".tabinhalt")) && /Formeln \(\d+\)/.test(await txt(".tabinhalt")), "Thema: Fachbegriffe und Formeln");
    await p.goto(base + "index.html#/thema/grundstromkreis/offen"); await p.waitForSelector(".tabinhalt");
    pruefe(!/Prüfungsfragen/.test(await txt(".tabs")), "Thema ohne offene Fragen: kein Reiter");
    await p.goto(base + "index.html#/offen/gibtsnicht"); await p.waitForSelector("main h2");
    pruefe(/nicht gefunden/.test(await txt("main")), "Offene Frage: unbekannte ID");

    // P17: strenge Probeprüfung mit offenen Aufgaben, Seite „Meine Prüfung“
    await p.goto(base + "index.html#/probe"); await p.waitForSelector(".probe-start");
    pruefe(await p.isChecked("#probeStreng"), "Probeprüfung: streng ist voreingestellt");
    await p.click(".probe-start[data-probe='m3sk']"); await p.waitForSelector("#antwort, .pr-kopf");
    const prS = await p.evaluate(() => JSON.parse(sessionStorage.getItem("kfz-elektronik-trainer.pruefung")));
    const stufen = await p.evaluate((ids) => ids.map((id) => { const x = window.KERN.INHALTE.flatMap((d) => d.themen).flatMap((t) => t.faelle).find((f) => f.id === id); return x ? (x.stufe || 2) : 2; }), prS.fragen.map((q) => q.id));
    pruefe(prS.streng === true && Array.isArray(prS.offen) && prS.offen.length <= 1 && /\(streng\)/.test(await txt("nav.brot")), "Streng: Kennzeichen und höchstens eine offene Aufgabe (Schadenskalkulation)");
    pruefe(stufen.filter((s) => s >= 2).length >= stufen.length / 2, "Streng: überwiegend Stufe 2 und 3 (" + stufen.join(",") + ")");
    // zwei offene Aufgaben fest einsetzen, um den Ablauf zu prüfen
    await p.evaluate(() => { const k = "kfz-elektronik-trainer.pruefung", x = JSON.parse(sessionStorage.getItem(k)); x.offen = window.KERN.OFFEN.slice(0, 2).map((o) => o.id); sessionStorage.setItem(k, JSON.stringify(x)); });
    await p.evaluate(() => history.replaceState(null, "", "#/pruefung/" + JSON.parse(sessionStorage.getItem("kfz-elektronik-trainer.pruefung")).fragen.length)); await p.reload();
    await p.waitForSelector("#weiter"); await p.click("#weiter"); await p.waitForSelector("#offText");
    pruefe(/Offene Aufgabe 1 von 2/.test(await txt(".pr-kopf")) && !(await p.$(".off-haken, .off-pr-haken")), "Streng: nach der letzten Frage folgt die offene Aufgabe, ohne Musterlösung");
    await p.fill("#offText", "Meine Antwort mit Fachbegriffen und Begründung, ausführlich formuliert.");
    pruefe(/Fachbegriffen/.test(await p.evaluate(() => JSON.parse(sessionStorage.getItem("kfz-elektronik-trainer.pruefung")).offenText[window.KERN.OFFEN[0].id])), "Streng: offene Antwort wird laufend gesichert");
    await p.click("#weiter"); await p.waitForSelector("#offText"); await p.click("#weiter"); await p.waitForSelector("#abgeben");
    pruefe(/Offene Aufgabe 1 geschrieben/.test(await txt("main")) && /Offene Aufgabe 2 leer/.test(await txt("main")), "Abgabe: offene Aufgaben mit Stand");
    await p.click("#abgeben"); await p.waitForSelector("#strengBox");
    const secs = await p.$$(".off-pr");
    pruefe(secs.length === 2 && /nicht erreicht/.test(await txt("#strengBox")) && /keine Note/.test(await txt("#strengBox")), "Ergebnis: strenger Maßstab der App mit Hinweis keine Note");
    pruefe(await p.evaluate(() => { const s = document.querySelectorAll(".off-pr")[1]; return s.querySelector(".off-pr-haken").disabled && /0 von/.test(s.textContent) && !s.querySelector(".off-pr-speichern"); }), "Ergebnis: leere offene Antwort zählt sofort als 0 Punkte");
    await p.evaluate(() => document.querySelectorAll(".off-pr")[0].querySelectorAll(".off-pr-haken").forEach((c) => { c.checked = true; }));
    await p.click(".off-pr-speichern");
    const pS = JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1")));
    const o0 = await p.evaluate(() => window.KERN.OFFEN[0]);
    pruefe(pS.offen[o0.id] && pS.offen[o0.id].erfuellt === o0.erwartung.length && pS.pruefungen[0].streng === true && pS.pruefungen[0].erreicht === false && /vollständig/.test(await txt(".off-pr")), "Ergebnis: Selbstbewertung gespeichert, Prüfung als streng vermerkt");
    pruefe(!/undefined|NaN/.test(await txt("main")), "Strenge Probeprüfung: ohne undefined/NaN");
    await p.goto(base + "index.html#/fortschritt"); await p.waitForSelector("main h2");
    pruefe(/\(streng\)/.test(await txt("main")) && /Strenger Maßstab: nicht erreicht/.test(await txt("main")), "Fortschritt: strenge Probeprüfung gekennzeichnet");
    await p.evaluate(() => { const k = "kfz-elektronik-trainer.v1", x = JSON.parse(localStorage.getItem(k)); x.meister.anrechnung = "keine"; localStorage.setItem(k, JSON.stringify(x)); });
    await p.evaluate(() => history.replaceState(null, "", "#/meinepruefung")); await p.reload(); await p.waitForSelector("details.mp-gegenstand");
    const mpN = (await p.$$("details.mp-gegenstand")).length;
    pruefe(mpN === 9 && /Jetzt üben/.test(await txt("main")) && (await p.$$(".ampel")).length >= 9 && /keine Note/.test(await txt("main")), "Meine Prüfung: 9 Gegenstände mit Ampel, Jetzt üben, Hinweis keine Note (" + mpN + ")");
    pruefe(!/undefined|NaN/.test(await txt("main")), "Meine Prüfung: ohne undefined/NaN");
    await p.evaluate(() => { const k = "kfz-elektronik-trainer.v1", x = JSON.parse(localStorage.getItem(k)); x.meister.anrechnung = "lap"; localStorage.setItem(k, JSON.stringify(x)); });
    await p.reload(); await p.waitForSelector("main h2");
    pruefe((await p.$$("details.mp-gegenstand")).length === 7 && /angerechnet/.test(await txt("main")), "Meine Prüfung: Anrechnung LAP blendet 1 A und 2 A aus");
    await p.evaluate(() => { const k = "kfz-elektronik-trainer.v1", x = JSON.parse(localStorage.getItem(k)); x.meister.anrechnung = "lap"; localStorage.setItem(k, JSON.stringify(x)); });   // Stand wie vor dem Block
    // P18: Lernplan, Formelsammlung, Glossar, Suche, erst selbst formulieren, nächster Fall
    await p.goto(base + "index.html#/meinepruefung"); await p.waitForSelector("#mpTermin");
    const inT = await p.evaluate(() => { const d = new Date(Date.now() + 40 * 864e5); return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); });
    await p.fill("#mpTermin", inT); await p.dispatchEvent("#mpTermin", "change");
    pruefe(/Noch 40 Tage/.test(await txt("#mpPlan")) && /täglich \d+ neue/.test(await txt("#mpPlan")) && JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1"))).meister.termin === inT, "Lernplan: Termin gespeichert, Tage und Fälle je Tag");
    await p.goto(base + "index.html#/"); await p.waitForSelector("main h2");
    pruefe(/Heute/.test(await txt(".heute")) && /Noch 40 Tage/.test(await txt(".heute")), "Startseite: Karte Heute mit Tagen bis zur Prüfung");
    await p.goto(base + "index.html#/formeln"); await p.waitForSelector("dl.formeln");
    pruefe((await p.$$("dl.formeln dt")).length === await p.evaluate(() => window.KERN.FORMELN.length) && /Rechenbeispiel/.test(await txt("main")), "Formelsammlung: alle Formeln mit Rechenbeispiel");
    await p.goto(base + "index.html#/glossar"); await p.waitForSelector("#glListe dt");
    const glN = (await p.$$("#glListe dt")).length; await p.fill("#glFilter", "Thermostat");
    pruefe(glN === await p.evaluate(() => window.KERN.BEGRIFFE.length) && (await p.$$("#glListe dt")).length >= 1 && (await p.$$("#glListe dt")).length < glN, "Glossar: alle Begriffe, Filter wirkt");
    await p.goto(base + "index.html#/suche/D-Wert"); await p.waitForSelector("#suErg h3");
    pruefe(/Formeln/.test(await txt("#suErg")) && /Fälle/.test(await txt("#suErg")) && !/undefined|NaN/.test(await txt("main")), "Suche: D-Wert findet Formeln und Fälle");
    await p.fill("#suFeld", "x"); pruefe(/Mindestens zwei Zeichen/.test(await txt("#suErg")), "Suche: zu kurze Eingabe");
    await p.fill("#suFeld", "qqqzzz"); pruefe(/Nichts gefunden/.test(await txt("#suErg")), "Suche: kein Treffer");
    pruefe(await p.$("header.top a[href='#/suche']") !== null, "Kopfzeile: Suche");
    // erst selbst formulieren
    await p.goto(base + "index.html#/lernen"); await p.waitForSelector("#selbstZuerst");
    await p.check("#selbstZuerst");
    const svFall = await p.evaluate(() => window.KERN.INHALTE.flatMap((d) => d.themen).find((t) => t.id === "sv-wartung").faelle.find((f) => !f.typ || f.typ === "auswahl").id);
    await p.goto(base + "index.html#/fall/" + svFall); await p.waitForSelector("#selbstText");
    pruefe(await p.evaluate(() => document.querySelector("fieldset.wahl#antwort").hidden && document.getElementById("pruefen").hidden), "Erst selbst: Antworten verdeckt");
    await p.click("#selbstZeigen"); pruefe(await p.evaluate(() => document.querySelector("fieldset.wahl#antwort").hidden), "Erst selbst: ohne eigenen Text bleiben die Antworten verdeckt");
    await p.fill("#selbstText", "Ich würde zuerst prüfen und dann nach Herstellervorgabe entscheiden."); await p.click("#selbstZeigen");
    pruefe(await p.evaluate(() => !document.querySelector("fieldset.wahl#antwort").hidden && document.getElementById("selbstText").readOnly), "Erst selbst: nach eigener Antwort sichtbar, Text gesperrt");
    await p.check("fieldset.wahl#antwort input"); await p.click("#pruefen"); await p.waitForSelector("#rueck .rueck");
    pruefe(/Nächster Fall/.test(await txt("#rueck")), "Training: Knopf Nächster Fall");
    await p.goto(base + "index.html#/lernen"); await p.waitForSelector("#selbstZuerst"); await p.uncheck("#selbstZuerst");
    // P18: Modul 1 A im Meisterarbeit-Trainer (§ 5)
    const maAlt = await p.evaluate(() => JSON.parse(localStorage.getItem("kfz-elektronik-trainer.v1")).meisterarbeit);
    await p.evaluate(() => { const k = "kfz-elektronik-trainer.v1", x = JSON.parse(localStorage.getItem(k)); x.meisterarbeit = null; localStorage.setItem(k, JSON.stringify(x)); });
    await p.evaluate(() => history.replaceState(null, "", "#/meisterarbeit")); await p.reload(); await p.waitForSelector("#maC");
    pruefe(/Sauberkeit und Ordnung am Arbeitsplatz/.test(await txt("main")) && /3,5 Stunden/.test(await txt("main")), "Modul 1 A: Kriterien und Zeit nach § 5");
    await p.click("#maC"); await p.waitForSelector(".ma-plan");
    pruefe(/§ 5 Abs. 2 Z 3/.test(await txt("main")) && !/undefined|NaN/.test(await txt("main")), "Modul 1 A: Prüfauftrag mit drei Lernergebnissen");
    await p.evaluate((alt) => { const k = "kfz-elektronik-trainer.v1", x = JSON.parse(localStorage.getItem(k)); x.meisterarbeit = alt; localStorage.setItem(k, JSON.stringify(x)); }, maAlt);
    await p.evaluate(() => history.replaceState(null, "", "#/")); await p.reload(); await p.waitForSelector("main h2");
    // P19: Skizzen – jede Skizze erscheint im richtigen Reiter, mit Kästen, ohne leere Werte und ohne Fehler in der Konsole
    const skListe = await p.evaluate(() => Object.keys(window.KERN.SKIZZEN).flatMap((id) => window.KERN.SKIZZEN[id].map((x) => [id, x.teil, x.knoten.length])));
    for (const [skId, skTeil, skN] of skListe) {
      await p.goto(base + "index.html#/thema/" + skId + "/" + skTeil); await p.waitForSelector(".skizze svg");
      const skOk = await p.evaluate((n) => { const f = [...document.querySelectorAll(".skizze")]; const r = f[0].querySelector("svg").getBoundingClientRect();
        return f.some((x) => x.querySelectorAll("rect.sk-box").length === n) && r.width > 200 && r.height > 50 && !f.some((x) => /NaN|undefined/.test(x.outerHTML)); }, skN);
      pruefe(skOk, "Skizze " + skId + " (" + skTeil + ") gezeichnet");
    }
    // M10: Lange Prüfungsfälle Modul 3
    await p.goto(base + "index.html#/langfall"); await p.waitForSelector(".karten");
    pruefe((await p.$$("a.karte[href^='#/langfall/']")).length === 5, "Lange Prüfungsfälle: 5 Fälle in der Liste");
    const lfLoesung = async (id) => p.evaluate((x) => { const f = window.KERN.LANGFAELLE.flatMap((l) => l.schritte).find((s) => s.id === x); return f.typ === "zahl" ? String(f.wert).replace(".", ",") : f.loesung; }, id);
    const lfSchritt = async (richtig) => {
      const id = await p.getAttribute("#antwort", "data-fall"), w = await lfLoesung(id);
      if (await p.$("#zahlWert")) await p.fill("#zahlWert", richtig ? w : "1");
      else if (richtig) await p.check("#antwort input[value='" + w + "']");
      else await p.check("#antwort input:not([value='" + w + "'])");
      await p.click("#pruefen"); await p.waitForSelector("#lfWeiter");
      return id;
    };
    await p.goto(base + "index.html#/langfall/lf-laden"); await p.waitForSelector("#pruefen");
    const lfText = await txt("main");
    pruefe(/HV-Ausbildung/.test(lfText) && lfText.indexOf("HV-Ausbildung") < lfText.indexOf("Ausgangslage"), "Langfall Laden: HV-Hinweis über der Ausgangslage");
    pruefe(/Schritt 1 von 5/.test(lfText) && /Messung/.test(await txt(".lf-schritt")), "Langfall: Schritt und Phase sichtbar");
    await p.fill("#zahlWert", "13,0"); await p.click("#pruefen"); await p.waitForSelector("#lfWeiter");
    pruefe(/Richtig!/.test(await txt("#rueck")) && /Belegt durch/.test(await txt("#rueck")) && (await p.$$(".lf-belege a[href^='http']")).length > 0, "Langfall: 13,0 A richtig, Belege mit Quelle");
    await shot("langfall-schritt.png");
    await p.reload(); await p.waitForSelector("#lfWeiter");
    pruefe(await p.isDisabled("#pruefen") && (await p.inputValue("#zahlWert")) === "13,0", "Langfall: beantworteter Schritt bleibt nach dem Neuladen erhalten");
    await p.click("#lfWeiter"); await p.waitForSelector(".lf-verlauf");
    pruefe(/Schritt 2 von 5/.test(await txt("main")) && /Ausgangslage/.test(await txt("main")), "Langfall: Ausgangslage bleibt bei Schritt 2 oben");
    await lfSchritt(true); await p.click("#lfWeiter");
    await lfSchritt(false); pruefe(/Nicht ganz/.test(await txt("#rueck")) && (await p.$$("#rueck .warum")).length === 1, "Langfall: falsche Antwort mit Begründung"); await p.click("#lfWeiter");
    await lfSchritt(true); await p.click("#lfWeiter");
    await lfSchritt(true); await p.click("#lfWeiter"); await p.waitForSelector("#lfNeu");
    pruefe(/4 von 5/.test(await txt("main")) && /HV-Ausbildung/.test(await txt("main")) && !/undefined|NaN/.test(await txt("main")), "Langfall: Auswertung 4 von 5, ohne undefined/NaN");
    pruefe(JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1"))).langfaelle["lf-laden"].richtig === 4, "Langfall: Ergebnis im Fortschritt gespeichert");
    for (const id of ["lf-ruhestrom", "lf-bremse", "lf-totalschaden", "lf-partikelfilter"]) {
      await p.goto(base + "index.html#/langfall/" + id); await p.waitForSelector("#pruefen");
      let ok = !/HV-Ausbildung/.test(await txt("main")), n = 0;
      while (await p.$("#pruefen")) {
        await lfSchritt(true); n++;
        ok = ok && /Richtig!/.test(await txt("#rueck")) && !/undefined|NaN/.test(await txt("main"));
        await p.click("#lfWeiter"); await p.waitForTimeout(30);
      }
      pruefe(ok && n >= 4 && new RegExp(n + " von " + n).test(await txt("main")), "Langfall " + id + ": alle " + n + " Schritte mit der Lösung richtig");
    }
    await p.goto(base + "index.html#/fortschritt"); await p.waitForSelector(".ga-tab");
    pruefe(/Lange Prüfungsfälle/.test(await txt("main")), "Fortschritt zeigt lange Prüfungsfälle");
    await p.goto(base + "index.html#/langfall/lf-laden"); await p.waitForSelector("#lfNeu");
    await p.click("#lfNeu"); await p.waitForSelector("#pruefen");
    pruefe(/Schritt 1 von 5/.test(await txt("main")), "Langfall: noch einmal von vorn");
    await p.goto(base + "index.html#/langfall/gibtsnicht"); await p.waitForSelector("main h2");
    pruefe(/nicht gefunden/.test(await txt("main")), "Langfall: unbekannte ID");
    await p.evaluate(() => sessionStorage.clear());
    // M10: Stand prüfen, gesperrter sessionStorage, Fokus
    const lfVorher = JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1"))).langfaelle["lf-laden"];
    await p.evaluate(() => sessionStorage.setItem("kfz-elektronik-trainer.langfall", JSON.stringify({ faelle: { "lf-laden": { i: 99, antworten: { "fremd": "a", "lf-laden-1": 5 } } } })));
    await p.evaluate(() => history.replaceState(null, "", "#/langfall/lf-laden")); await p.reload(); await p.waitForSelector("#pruefen");
    const lfNachher = JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1"))).langfaelle["lf-laden"];
    pruefe(/Schritt 1 von 5/.test(await txt("main")) && JSON.stringify(lfVorher) === JSON.stringify(lfNachher), "Langfall: manipulierter Stand springt nicht zur Auswertung und überschreibt kein Ergebnis");
    await p.evaluate(() => { sessionStorage.clear(); Storage.prototype._set = Storage.prototype.setItem; Storage.prototype.setItem = function (k, v) { if (this === window.sessionStorage) throw new Error("gesperrt"); return this._set(k, v); }; });
    await p.goto(base + "index.html#/langfall/lf-ruhestrom"); await p.waitForSelector("#pruefen");
    await lfSchritt(true); await p.click("#lfWeiter"); await p.waitForSelector(".lf-verlauf");
    pruefe(/Schritt 2 von/.test(await txt("main")) && (await p.evaluate(() => document.activeElement && document.activeElement.id)) === "app", "Langfall läuft ohne sessionStorage weiter, Fokus nach „Weiter“ im Inhalt");
    await p.evaluate(() => { Storage.prototype.setItem = Storage.prototype._set; delete Storage.prototype._set; sessionStorage.clear(); });


    await p.goto(base + "index.html#/fortschritt");
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click("#exp")]);
    const exp = JSON.parse(fs.readFileSync(await dl.path(), "utf8"));
    pruefe(exp.app === "kfz-elektronik-trainer" && exp.faelle["gsk-1"], "Export als JSON");
    exp.faelle["gsk-1"].richtig = 7;
    const tmp = path.join(require("os").tmpdir(), "kfz-trainer-import-test.json");
    fs.writeFileSync(tmp, JSON.stringify(exp));
    p.once("dialog", d => d.accept());
    await p.setInputFiles("#imp", tmp); await p.waitForTimeout(300);
    pruefe(JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1"))).faelle["gsk-1"].richtig === 7, "Import übernimmt Fortschritt");
    fs.writeFileSync(tmp, JSON.stringify({ app: "fremd" }));
    await p.setInputFiles("#imp", tmp); await p.waitForTimeout(300);
    pruefe(/Import fehlgeschlagen/.test(await p.textContent("#toast")), "Fremde Datei wird abgelehnt");
    fs.unlinkSync(tmp);

    await p.goto(base + "index.html", { waitUntil: "load" });
    await p.evaluate(() => navigator.serviceWorker.ready);
    await p.reload({ waitUntil: "load" });
    await ctx.setOffline(true);
    await p.reload({ waitUntil: "load" });
    pruefe(/KFZ-Meister Trainer/.test(await p.textContent("h1")), "Offline-Start aus dem Service-Worker-Cache");
    await ctx.setOffline(false);
  } catch (e) { fehler.push("Abbruch: " + e.message); }
  await browser.close(); server.close();
  if (fehler.length) { console.error("FEHLGESCHLAGEN:\n  " + fehler.join("\n  ")); process.exit(1); }
  console.log("OK – Rauchtest bestanden");
});
