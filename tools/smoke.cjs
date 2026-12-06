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
    await p.selectOption("#antwort", "diode"); await p.click("#pruefen");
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
    await p.selectOption("#antwort", "D3"); await p.click("#pruefen");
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
    await p.selectOption("#antwort", "unterbrechung"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await txt("#rueck")), "Fall sen-1 gelöst");

    // PWM
    await p.goto(base + "index.html#/thema/pwm/animation"); await p.waitForSelector(".pwm-osz path");
    pruefe(/9,450 V/.test(await txt(".pwm-werte")) && /3,150 V/.test(await txt(".pwm-werte")), "PWM masseseitig 25 %: Messpunkt 9,45 V, Aktor 3,15 V");
    await p.click("[data-art=plus]");
    pruefe(/Multimeter \(V DC\) am Messpunkt: 3,150 V/.test(await txt(".pwm-werte")), "PWM plusseitig 25 %: Messpunkt 3,15 V");
    await shot("pwm.png");
    await p.goto(base + "index.html#/fall/pwm-1"); await p.waitForSelector(".pwm-osz path");
    await p.selectOption("#antwort", "25"); await p.click("#pruefen");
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

    await p.goto(base + "index.html#/fall/gsk-1"); await p.waitForSelector(".lab-svg .el");
    pruefe((await p.$$(".fehler-mark")).length === 0, "Fehler im Trainingsfall verdeckt");
    await p.selectOption("#antwort", "L2"); await p.click("#pruefen");
    pruefe(/Richtig/.test(await p.textContent("#rueck")), "Fall gelöst, Rückmeldung");
    pruefe((await p.$$(".fehler-mark")).length === 1, "Fehler nach Antwort aufgedeckt");
    const gesp = JSON.parse(await p.evaluate(() => localStorage.getItem("kfz-elektronik-trainer.v1")));
    pruefe(gesp.faelle["gsk-1"].richtig === 1, "Ergebnis in localStorage gespeichert");

    await p.goto(base + "index.html#/fakten");
    pruefe((await p.$$(".fakt")).length > 50, "Fachwerte-Seite listet alle FACTS");
    pruefe((await p.$$(".st-TODO-PRUEFEN")).length >= 3, "TODO-PRÜFEN sichtbar gekennzeichnet");
    await shot("fakten.png");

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
    pruefe(/KFZ-Elektronik Trainer/.test(await p.textContent("h1")), "Offline-Start aus dem Service-Worker-Cache");
    await ctx.setOffline(false);
  } catch (e) { fehler.push("Abbruch: " + e.message); }
  await browser.close(); server.close();
  if (fehler.length) { console.error("FEHLGESCHLAGEN:\n  " + fehler.join("\n  ")); process.exit(1); }
  console.log("OK – Rauchtest bestanden");
});
