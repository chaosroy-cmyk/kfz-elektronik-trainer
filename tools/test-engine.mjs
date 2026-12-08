#!/usr/bin/env node
/* Prüft FACTS, Netzlisten und die Schaltungs-Engine gegen Handrechnungen.
 *   node --test tools/test-engine.mjs
 * Der Kern wird aus index.html (<script id="kern">) gelesen,
 * damit genau der ausgelieferte Code getestet wird. */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const dir = path.dirname(fileURLToPath(import.meta.url));
const html = readFileSync(path.join(dir, "..", "index.html"), "utf8");
const m = html.match(/<script id="kern">([\s\S]*?)<\/script>/);
if (!m) throw new Error('<script id="kern"> nicht gefunden');
const ctx = { globalThis: null };
ctx.globalThis = ctx;
vm.runInNewContext(m[1], ctx);
const K = ctx.KERN;
/** Zahlfall: Wert, Einheit, Toleranz; Fehlbilder außerhalb der Toleranz und mit Begründung (Paket 10) */
function pruefeZahlFall(f) {
  assert.ok(typeof f.wert === "number" && isFinite(f.wert) && f.wert !== 0, f.id + ": wert");
  assert.ok(f.einheit, f.id + ": einheit"); assert.ok(!f.antworten, f.id + ": Zahlfall ohne Auswahl");
  const tol = f.toleranz || K.RECHNEN.toleranz;
  assert.ok(K.fallBewerten(f, String(f.wert)).ok, f.id + ": exakter Wert richtig");
  assert.ok(f.fehlbilder && f.fehlbilder.length, f.id + ": Fehlbilder");
  for (const b of f.fehlbilder) {
    assert.ok(Math.abs(b.wert - f.wert) > tol * Math.abs(f.wert), f.id + ": Fehlbild " + b.wert + " in der Toleranz");
    assert.ok(b.warum && b.warum.length > 15, f.id + ": Fehlbild ohne Begründung");
    if (b.wert !== 0) assert.equal(K.fallBewerten(f, b.wert.toFixed(12)).fehlbild, b, f.id + ": Fehlbild " + b.wert + " wird erkannt");
  }
}
const nah = (ist, soll, tol = 1e-6, msg) =>
  assert.ok(Math.abs(ist - soll) <= tol * Math.max(1, Math.abs(soll)), `${msg || ""} ist ${ist}, soll ${soll}`);

const GSK = K.NETZE.grundstromkreis;
const REL = K.NETZE.relais;
const rhoCu = 1 / 58;

/* ---------------- FACTS ---------------- */
test("FACTS: jeder Eintrag hat Status und Quelle", () => {
  const STATUS = ["belegt", "nominal", "herstellerabhaengig", "sekundaer", "TODO-PRUEFEN"];
  let n = 0;
  (function walk(o, p) {
    if (Array.isArray(o)) return o.forEach((x, i) => walk(x, p + "." + i));
    if (o && typeof o === "object") {
      if ("v" in o || "text" in o) {
        n++;
        assert.ok(STATUS.includes(o.s), `${p}: Status fehlt/ungültig (${o.s})`);
        assert.ok(typeof o.q === "string" && o.q.length > 10, `${p}: Quelle fehlt`);
        if ("v" in o) assert.equal(typeof o.v, "number", `${p}: v keine Zahl`);
        return;
      }
      Object.keys(o).forEach(k => walk(o[k], p ? p + "." + k : k));
    }
  })(K.FACTS, "");
  assert.ok(n > 50, "zu wenige Fachwerte: " + n);
});

test("FACTS: Vorgabewerte (Dezember 2026) exakt", () => {
  const F = K.FACTS;
  assert.equal(F.hv.dcUnten.v, 60); assert.equal(F.hv.dcOben.v, 1500);
  assert.equal(F.hv.acUnten.v, 30); assert.equal(F.hv.acOben.v, 1000);
  assert.equal(F.hv.isoDc.v, 100); assert.equal(F.hv.isoAc.v, 500);
  assert.equal(F.hv.paMax.v, 0.1); assert.equal(F.hv.paStrom.v, 0.2);
  assert.equal(F.hv.entladeU.v, 60); assert.equal(F.hv.entladeT.v, 5);
  assert.equal(F.ove.ausgabe.text, "2024-12-01");
  assert.equal(F.ove.stufen[0].id, "HV-0");
  assert.match(F.ove.stufen.find(s => s.id === "HV-2").text, /Spannungsfreischaltung.*keine Arbeiten unter Spannung/);
  assert.match(F.ove.stufen.find(s => s.id === "HV-3").text, /^Produktspezifische Kenntnisse/);
  assert.equal(F.ove.stufen.map(s => s.id).sort().join(","), "HV-0,HV-1,HV-2,HV-3,HV-A");
  // Paket M8: keine offenen TODO-PRÜFEN mehr in FACTS (OVE R 19, CAN-Pegel und Anhänger-Pin 12 belegt)
  assert.ok(!JSON.stringify(F).includes("TODO-PRUEFEN"), "FACTS ohne TODO-PRÜFEN");
  const c = F.can.hs;
  assert.equal(c.rezessiv.v, 2.5); assert.equal(c.domHigh.v, 3.5); assert.equal(c.domLow.v, 1.5);
  assert.equal(c.diff.v, c.domHigh.v - c.domLow.v);
  assert.equal(c.abschluss.v, 120); assert.equal(c.messGesamt.v, 60); assert.equal(c.messEinFehlt.v, 120);
  assert.equal(c.messGesamt.v, c.abschluss.v / 2, "2 × 120 Ω parallel = 60 Ω");
  assert.equal(c.vwZentral.v, 66); assert.equal(c.vwZentral.s, "herstellerabhaengig");
  assert.match(c.domHigh.n, /zulässig 2,75 bis 4,5 V/); assert.match(c.domHigh.q, /TJA1042/);
  assert.deepEqual([F.can.klassisch.bytes.v, F.can.klassisch.rate.v], [8, 1]);
  assert.deepEqual([F.can.fd.bytes.v, F.can.fd.rate.v], [64, 8]);
  assert.deepEqual([F.can.xl.bytes.v, F.can.xl.rate.v], [2048, 20]);
  const l = F.lin;
  assert.deepEqual([l.master.v, l.teilnehmer.v, l.rateMin.v, l.rateMax.v, l.pullMaster.v, l.pullSlave.v, l.breakBits.v], [1, 16, 1, 20, 1, 30, 13]);
  const fr = F.flexray;
  assert.deepEqual([fr.rate.v, fr.ruhe.v, fr.datenHoch.v, fr.datenTief.v, fr.abschlussMin.v, fr.abschlussMax.v], [10, 2.5, 3.5, 1.5, 80, 110]);
  assert.equal(F.hv.schuetzReihenfolge.s, "herstellerabhaengig");
});

test("FACTS sind unveränderlich", () => {
  assert.ok(Object.isFrozen(K.FACTS.can.hs.rezessiv));
  assert.throws(() => { "use strict"; K.FACTS.can.hs.rezessiv.v = 3; });
});

test("fv/zahl: deutsche Schreibweise", () => {
  assert.equal(K.fv("can.hs.rezessiv"), "2,5 V");
  assert.equal(K.fv("hv.paMax"), "0,1 Ω");
  assert.equal(K.fv("hv.dcOben"), "1500 V");
  assert.equal(K.fv("can.xl.bytes"), "2048 Byte");
  assert.equal(K.fv("ove.ausgabe"), "2024-12-01");
  assert.equal(K.zahl(-1.25, 2), "−1,25");
  assert.throws(() => K.fact("gibt.es.nicht"));
});

/* ---------------- Netzlisten ---------------- */
test("Netzlisten sind strukturell gültig", () => {
  for (const id of Object.keys(K.NETZE)) {
    const e = K.pruefeNetz(K.NETZE[id]);
    assert.equal(e.length, 0, id + ": " + e.join("; "));
  }
});

test("pruefeNetz erkennt Fehler", () => {
  const kaputt = { knoten: [{ id: "A", x: 0, y: 0 }], bauteile: [{ id: "X", typ: "lampe", a: "A", b: "B" }] };
  const e = K.pruefeNetz(kaputt);
  assert.ok(e.some(s => /Masse/.test(s)));
  assert.ok(e.some(s => /unbekanntem Knoten B/.test(s)));
  assert.ok(e.some(s => /Un fehlt/.test(s)));
});

/* ---------------- Engine: Grundstromkreis ---------------- */
function rGesamtGSK() {
  return 0.02 + K.MODELL.rSicherung + K.MODELL.rKontakt + rhoCu * 2 / 1 + 12 * 12 / 21 + rhoCu * 0.5 / 1 + rhoCu * 0.4 / 25;
}

test("Grundstromkreis: Strom = U / R_gesamt (Reihenschaltung)", () => {
  const z = K.neuerZustand(GSK);
  const r = K.loese(GSK, z);
  const I = 12.6 / rGesamtGSK();
  assert.ok(r.konvergiert);
  for (const id of ["G1", "F1", "S1", "L1", "H1", "L2", "L3"]) nah(r.I[id], I, 1e-6, id);
  nah(r.U.H1, I * 144 / 21, 1e-6, "U Lampe");
  nah(r.V.P, 12.6 - I * 0.02, 1e-6, "Klemmenspannung");
  // Maschenregel: Summe der Teilspannungen = Klemmenspannung
  const summe = r.U.F1 + r.U.S1 + r.U.L1 + r.U.H1 + r.U.L2 + r.U.L3;
  nah(summe, r.V.P, 1e-9, "Maschenregel");
});

test("Schalter offen: kein Strom, Spannung über dem Schalter ≈ Batteriespannung", () => {
  const z = K.neuerZustand(GSK); z.schalter.S1 = false;
  const r = K.loese(GSK, z);
  assert.ok(Math.abs(r.I.H1) < 1e-9);
  const u = K.messeU(GSK, z, "N1", "N2");
  nah(u.wert, 12.6, 1e-4, "U über offenem Schalter");
  const u2 = K.messeU(GSK, z, "N3", "M");
  assert.ok(Math.abs(u2.wert) < 1e-3, "Lampe Pin 1 gegen Masse ≈ 0 V");
});

test("Unterbrechung Masseleitung: beide Lampenpins auf Plus, Lampe spannungslos", () => {
  const z = K.neuerZustand(GSK); z.fehler.L2 = { typ: "unterbrechung" };
  const r = K.loese(GSK, z);
  assert.ok(Math.abs(r.I.H1) < 1e-6);
  nah(K.messeU(GSK, z, "N3", "M").wert, 12.6, 1e-4);
  nah(K.messeU(GSK, z, "N4", "M").wert, 12.6, 1e-4);
  assert.ok(Math.abs(K.messeU(GSK, z, "N3", "N4").wert) < 1e-3);
  nah(K.messeU(GSK, z, "N4", "K").wert, 12.6, 1e-4, "volle Spannung über der Unterbrechung");
});

test("Übergangswiderstand: Strom sinkt, Spannungsfall = I · R_ü", () => {
  const z = K.neuerZustand(GSK); z.fehler.L1 = { typ: "uebergang", pin: "b", R: 3 };
  const r = K.loese(GSK, z);
  const I = 12.6 / (rGesamtGSK() + 3);
  nah(r.I.H1, I, 1e-6);
  nah(K.messeU(GSK, z, "N2", "N3").wert, I * (rhoCu * 2 + 3), 1e-4, "Spannungsfall über L1 inkl. Stecker");
});

test("Kurzschluss nach Masse vor der Lampe: Sicherung löst aus", () => {
  const z = K.neuerZustand(GSK); z.fehler.L1 = { typ: "masseschluss", pin: "a" };
  const r = K.loese(GSK, z);
  assert.equal(z.sicherungDefekt.F1, true);
  assert.ok(r.ereignisse.some(t => /F1 hat ausgelöst/.test(t)));
  assert.ok(Math.abs(r.I.H1) < 1e-6);
  assert.ok(Math.abs(r.I.F1) < 1e-6);
  nah(K.messeU(GSK, z, "N1", "M").wert, 0, 1e-3);
  nah(K.messeU(GSK, z, "P", "N1").wert, 12.6, 1e-4, "Spannung über ausgelöster Sicherung");
});

test("Kurzschluss nach Plus auf der Masseseite: Lampe überbrückt, hoher Strom ohne Sicherung", () => {
  const z = K.neuerZustand(GSK); z.fehler.H1 = { typ: "plusschluss", pin: "b" };
  const r = K.loese(GSK, z);
  assert.ok(!z.sicherungDefekt.F1, "F1 liegt nicht im Fehlerstromweg");
  const Inenn = 12.6 / rGesamtGSK();
  assert.ok(Math.abs(r.I.H1) < 0.2 * Inenn, "Lampe weitgehend überbrückt: " + r.I.H1);
  assert.ok(Math.abs(r.I.L2) > 100, "sehr hoher Strom über die Masseleitung");
  assert.ok(r.V.P < 8, "Batteriespannung bricht unter dem Kurzschlussstrom ein: " + r.V.P);
});

test("Schwebende Knoten werden erkannt", () => {
  const z = K.neuerZustand(GSK); z.schalter.S1 = false; z.fehler.L2 = { typ: "unterbrechung" };
  const r = K.loese(GSK, z);
  assert.ok(r.schwebend.N2 && r.schwebend.N3 && r.schwebend.N4);
  assert.ok(!r.schwebend.P && !r.schwebend.N1 && !r.schwebend.K);
});

test("Ohmmessung: gesperrt unter Spannung, Werte spannungsfrei", () => {
  const z = K.neuerZustand(GSK);
  assert.equal(K.messeR(GSK, z, "N3", "N4").gesperrt, true);
  z.batterieAb = true;
  nah(K.messeR(GSK, z, "N3", "N4").wert, 144 / 21, 1e-5, "Lampenwiderstand");
  nah(K.messeR(GSK, z, "N2", "N3").wert, rhoCu * 2, 1e-4, "Leitung L1");
  z.schalter.S1 = false;
  assert.equal(K.messeR(GSK, z, "N1", "N2").OL, true, "offener Schalter = OL");
  z.fehler.H1 = { typ: "unterbrechung" };
  assert.equal(K.messeR(GSK, z, "N3", "N4").OL, true, "durchgebrannte Lampe = OL");
  const r = K.loese(GSK, z);
  assert.ok(Math.abs(r.I.H1) < 1e-9, "abgeklemmt: kein Strom");
});

test("Strommessung in Reihe", () => {
  const z = K.neuerZustand(GSK);
  nah(K.messeI(GSK, z, "H1").wert, 12.6 / rGesamtGSK(), 1e-6);
});

/* ---------------- Engine: Relais ---------------- */
test("Relais: Schalter aus – kein Steuer- und kein Laststrom", () => {
  const z = K.neuerZustand(REL);
  const r = K.loese(REL, z);
  assert.ok(Math.abs(r.I.K1S) < 1e-9 && Math.abs(r.I.M1) < 1e-6);
  assert.ok(!z.relaisAn.K1S);
});

test("Relais: Schalter ein – Spule zieht an, Laststrom fließt", () => {
  const z = K.neuerZustand(REL); z.schalter.S1 = true;
  const r = K.loese(REL, z);
  assert.ok(z.relaisAn.K1S, "Relais angezogen");
  assert.ok(r.I.K1S > 0.1 && r.I.K1S < 0.2, "Steuerstrom ~ U/80 Ω: " + r.I.K1S);
  assert.ok(r.I.M1 > 8 && r.I.M1 < 11, "Laststrom ~ U/1,2 Ω: " + r.I.M1);
  nah(r.I.F2, r.I.M1, 1e-9, "Laststrom über F2");
  nah(r.I.F1, r.I.K1S, 1e-9, "Steuerstrom über F1");
  assert.ok(!z.sicherungDefekt.F2);
});

test("Relais: Spulenmasse unterbrochen – Relais zieht nicht an", () => {
  const z = K.neuerZustand(REL); z.schalter.S1 = true; z.fehler.L4 = { typ: "unterbrechung" };
  const r = K.loese(REL, z);
  assert.ok(!z.relaisAn.K1S);
  assert.ok(Math.abs(r.I.M1) < 1e-6);
});

test("Relais: Übergangswiderstand an Kl. 86 unterhalb Abfallspannung – Relais fällt ab", () => {
  const z = K.neuerZustand(REL); z.schalter.S1 = true;
  K.loese(REL, z); assert.ok(z.relaisAn.K1S);
  z.fehler.K1S = { typ: "uebergang", pin: "a", R: 400 };   // Spule bekommt ~12,6·80/480 ≈ 2,1 V < Uab
  K.loese(REL, z); assert.ok(!z.relaisAn.K1S);
});

/* ---------------- Diode ---------------- */
test("Diode: Durchlass- und Sperrrichtung", () => {
  const mk = (a, b) => ({
    id: "d", titel: "d", werte: "rechenbeispiel", ansicht: { w: 100, h: 100 },
    knoten: [{ id: "M", x: 0, y: 0, masse: true }, { id: "P", x: 0, y: 50 }, { id: "X", x: 50, y: 50 }],
    bauteile: [
      { id: "G", typ: "batterie", a: "M", b: "P", U: 12, Ri: 0.01 },
      { id: "D", typ: "diode", a, b },
      { id: "R", typ: "widerstand", a: "X", b: "M", R: 100 }
    ]
  });
  const vorw = mk("P", "X");
  assert.equal(K.pruefeNetz(vorw).length, 0);
  let z = K.neuerZustand(vorw), r = K.loese(vorw, z);
  const I = (12 - 0.7) / (100 + 0.05 + 0.01);
  nah(r.I.D, I, 1e-4, "Durchlassstrom");
  const rueck = mk("X", "P");
  z = K.neuerZustand(rueck); r = K.loese(rueck, z);
  assert.ok(Math.abs(r.I.D) < 1e-9, "Sperrstrom ≈ 0");
  z.batterieAb = true;
  assert.equal(K.messeR(vorw, Object.assign(K.neuerZustand(vorw), { batterieAb: true }), "X", "P").OL, true, "Ohm in Sperrrichtung OL");
});

/* ---------------- Formatierung ---------------- */
test("Anzeigeformat Multimeter", () => {
  assert.equal(K.formatU(12.5432), "12,54 V");
  assert.equal(K.formatU(0.183), "183 mV");
  assert.equal(K.formatU(0), "0,0 mV");
  assert.equal(K.formatI(1.8188), "1,82 A");
  assert.equal(K.formatI(0.157), "157 mA");
  assert.equal(K.formatR(6.857), "6,86 Ω");
  assert.equal(K.formatR(null), "OL");
});

/* ---------------- Zündanlassschalter (Kl. 30/15/X/50) ---------------- */
const ZS = K.NETZE.zuendschloss;
test("Zündanlassschalter: Stellungen schalten 15, X und 50 richtig", () => {
  const z = K.neuerZustand(ZS);
  let r = K.loese(ZS, z);
  assert.ok(Math.abs(r.I.R15) < 1e-9 && Math.abs(r.I.MX1) < 1e-9 && Math.abs(r.I.MS) < 1e-9, "0 Aus: alles stromlos");
  K.setzeStellung(ZS, z, "zas", 1); r = K.loese(ZS, z);
  assert.ok(r.I.R15 > 0.9 && r.I.MX1 > 5, "Zündung ein: Kl. 15 und Kl. X versorgt");
  assert.ok(Math.abs(r.I.MS) < 1e-6, "Zündung ein: Starter steht");
  K.setzeStellung(ZS, z, "zas", 2); r = K.loese(ZS, z);
  assert.ok(z.relaisAn.K50S, "Start: Magnetschalter zieht an");
  assert.ok(Math.abs(r.I.MX1) < 1e-6, "Start: Kl. X (Gebläse) entlastet");
  assert.ok(r.I.R15 > 0.5, "Start: Kl. 15 bleibt");
  assert.ok(r.I.MS > 100, "Start: hoher Starterstrom " + r.I.MS);
  assert.ok(r.V.P < 11, "Batteriespannung sinkt beim Starten: " + r.V.P);
});
test("Zündanlassschalter-Fälle: Unterbrechung Kl. 50 und Masseband", () => {
  let z = K.neuerZustand(ZS); K.setzeStellung(ZS, z, "zas", 2); z.fehler.L50 = { typ: "unterbrechung" };
  let r = K.loese(ZS, z);
  assert.ok(!z.relaisAn.K50S && Math.abs(r.I.MS) < 1e-6);
  nah(K.messeU(ZS, z, "K50", "M").wert, r.V.P, 1e-3, "Kl. 50 am Schalter");
  assert.ok(Math.abs(K.messeU(ZS, z, "C50", "M").wert) < 1e-3, "Kl. 50 am Magnetschalter 0 V");
  const ok = K.neuerZustand(ZS); K.setzeStellung(ZS, ok, "zas", 2); const r0 = K.loese(ZS, ok);
  z = K.neuerZustand(ZS); K.setzeStellung(ZS, z, "zas", 2); z.fehler.LMB = { typ: "uebergang", pin: "b", R: 0.05 };
  r = K.loese(ZS, z);
  assert.ok(r.I.MS < 0.8 * r0.I.MS, "weniger Starterstrom");
  assert.ok(r.U.MS < 0.8 * r0.U.MS, "weniger Spannung am Starter");
  assert.ok(K.messeU(ZS, z, "SG", "M").wert > 2, "großer Spannungsfall Masseseite: " + K.messeU(ZS, z, "SG", "M").wert);
});

/* ---------------- Fensterheber (Wendeschaltung) ---------------- */
const FH = K.NETZE.fensterheber;
test("Fensterheber: Auf/Aus/Ab kehrt die Stromrichtung im Motor um", () => {
  const z = K.neuerZustand(FH);
  let r = K.loese(FH, z);
  assert.ok(Math.abs(r.I.M1) < 1e-6, "Aus: Motor steht");
  K.setzeStellung(FH, z, "taster", 2); r = K.loese(FH, z);
  assert.ok(r.I.M1 > 5, "Auf: Strom Pin 1 → Pin 2: " + r.I.M1);
  K.setzeStellung(FH, z, "taster", 0); r = K.loese(FH, z);
  assert.ok(!z.relaisAn.K1S && z.relaisAn.K2S, "Ab: nur K2 angezogen");
  assert.ok(r.I.M1 < -5, "Ab: Strom Pin 2 → Pin 1: " + r.I.M1);
  assert.deepEqual([...K.pinNamen(K.elementById(FH, "K1B"))], ["30", "87a"]);
});
test("Fensterheber-Fälle", () => {
  let z = K.neuerZustand(FH); z.fehler.K1S = { typ: "unterbrechung" };
  K.setzeStellung(FH, z, "taster", 2); let r = K.loese(FH, z);
  assert.ok(Math.abs(r.I.M1) < 1e-6, "fh-1: Auf ohne Funktion");
  K.setzeStellung(FH, z, "taster", 0); r = K.loese(FH, z);
  assert.ok(r.I.M1 < -5, "fh-1: Ab funktioniert");
  z = K.neuerZustand(FH); z.fehler.LGM = { typ: "unterbrechung" };
  for (const st of [0, 2]) {
    K.setzeStellung(FH, z, "taster", st); r = K.loese(FH, z);
    assert.ok(Math.abs(r.I.M1) < 1e-6, "fh-2: keine Bewegung in Stellung " + st);
    assert.ok(z.relaisAn.K1S || z.relaisAn.K2S, "fh-2: Relais ziehen an");
  }
  assert.ok(Math.abs(K.messeU(FH, z, "A1", "A2").wert) < 1e-3, "fh-2: keine Spannung über dem Motor");
});
test("Bedienung: Prüfung erkennt falsche Schalter", () => {
  const net = JSON.parse(JSON.stringify(FH));
  net.bedienung[0].stellungen[0].schalter.XX = true;
  assert.ok(K.pruefeNetz(net).some(e => /XX ist kein Schalter/.test(e)));
});

/* ---------------- Generator: B6-Gleichrichter ---------------- */
test("Gleichrichter ideal: 6-Puls-Gleichspannung 1,5…√3 Û, Mittelwert 3√3/π Û", () => {
  const k = K.gleichrichterKennwerte("ok");
  nah(k.min, 1.5, 1e-3, "Minimum"); nah(k.max, Math.sqrt(3), 1e-4, "Maximum");
  nah(k.mittel, 3 * Math.sqrt(3) / Math.PI, 1e-3, "Mittelwert");
});
test("Gleichrichter: unterbrochene Diode → Einbruch einmal je Periode, Wicklung → zweimal", () => {
  const einbrueche = id => { let n = 0, unter = false; const N = 3600;
    for (let i = 0; i < N; i++) { const a = K.gleichrichter(2 * Math.PI * i / N, id).aus; if (a < 1.0 && !unter) { n++; unter = true; } if (a >= 1.0) unter = false; }
    if (K.gleichrichter(0, id).aus < 1.0 && K.gleichrichter(2 * Math.PI * (N - 1) / N, id).aus < 1.0) n--; return n; };
  assert.equal(einbrueche("ok"), 0);
  for (const id of ["pU", "pV", "pW", "mU", "mV", "mW"]) assert.equal(einbrueche(id), 1, id);
  for (const id of ["wU", "wV", "wW"]) assert.equal(einbrueche(id), 2, id);
  assert.ok(K.gleichrichterKennwerte("pV").mittel < K.gleichrichterKennwerte("ok").mittel);
  // leitende Dioden: bei θ = 90° ist U maximal → Plusdiode U leitet
  const g = K.gleichrichter(Math.PI / 2, "ok"); assert.equal(g.plus, 0);
});
test("Generator-Fälle verweisen auf gültige Fehler", () => {
  for (const f of K.GEN_FAELLE) assert.ok(K.genFehler(f.fehler));
});

/* ---------------- Paket 3: Fehlerart Kurzschluss, neue Netzlisten ---------------- */
function fallZustand(net, f) {
  const z = K.neuerZustand(net);
  for (const k in (f.stellung || {})) K.setzeStellung(net, z, k, f.stellung[k]);
  for (const fe of f.fehler || []) z.fehler[fe.element] = { typ: fe.typ, pin: fe.pin, R: fe.R };
  return z;
}
const RP = K.NETZE.reihenparallel, DI = K.NETZE.diode, LA = K.NETZE.ladesystem, ST = K.NETZE.startsystem;
const fallVon = (net, id) => net.faelle.find(f => f.id === id);
const rLampe21 = 12 * 12 / 21;

test("Kurzschluss: Bauteil wird überbrückt (zweigF)", () => {
  const z = K.neuerZustand(RP); z.fehler.H1 = { typ: "kurzschluss" };
  const zw = K.zweigF(K.elementById(RP, "H1"), z, false);
  nah(zw.g, 1 / K.MODELL.rKurzschluss, 1e-9, "Leitwert");
  assert.equal(zw.src, 0);
  assert.ok(K.FEHLER.kurzschluss && K.TYPEN.lampe.fehler.includes("kurzschluss"));
  assert.ok(!K.TYPEN.leitung.fehler.includes("kurzschluss"), "Leitung kennt keinen Bauteilkurzschluss");
});

test("Reihen-/Parallelschaltung: I = U/(R1+R2) bzw. Summe der Zweigströme", () => {
  const z = K.neuerZustand(RP); K.setzeStellung(RP, z, "art", 1); let r = K.loese(RP, z);
  nah(r.I.H1, 12.6 / (2 * rLampe21), 0.01, "Reihe");
  nah(r.I.H1, r.I.H2, 1e-9, "Reihe: gleicher Strom");
  nah(r.U.H1 + r.U.H2, r.V.P, 0.01, "Maschenregel");
  K.setzeStellung(RP, z, "art", 2); r = K.loese(RP, z);
  nah(r.I.H1, 12.6 / rLampe21, 0.01, "Parallel H1");
  nah(r.I.G1, r.I.H1 + r.I.H2, 1e-6, "Knotenregel");
  K.setzeStellung(RP, z, "art", 0); r = K.loese(RP, z);
  assert.ok(Math.abs(r.I.G1) < 1e-6, "Aus");
});
test("Reihen-/Parallel-Fälle", () => {
  let z = fallZustand(RP, fallVon(RP, "rp-1")), r = K.loese(RP, z);
  assert.ok(Math.abs(r.I.G1) < 1e-6, "rp-1 stromlos");
  nah(K.messeU(RP, z, "C", "D").wert, 12.6, 0.01, "rp-1: Spannung an der Unterbrechung");
  const ok = K.neuerZustand(RP); K.setzeStellung(RP, ok, "art", 2); const r0 = K.loese(RP, ok);
  z = fallZustand(RP, fallVon(RP, "rp-2")); r = K.loese(RP, z);
  assert.ok(r.I.H2 < 0.8 * r.I.H1, "rp-2: H2 schwächer");
  nah(r.I.H1, r0.I.H1, 0.01, "rp-2: H1 unbeeinflusst");
  z = fallZustand(RP, fallVon(RP, "rp-3")); r = K.loese(RP, z);
  assert.ok(Math.abs(r.U.H1) < 0.01, "rp-3: kein Spannungsfall über H1");
  nah(r.I.H2, 12.6 / rLampe21, 0.01, "rp-3: Strom wie bei einer Lampe");
});

test("Diode: Durchlass, Sperrrichtung und Freilaufdiode im Gleichstromfall", () => {
  const z = K.neuerZustand(DI); z.schalter.S1 = true; const r = K.loese(DI, z);
  assert.ok(r.konvergiert);
  assert.ok(r.I.H1 > 0.3, "D1 leitet");
  assert.ok(r.U.D1 > 0.6 && r.U.D1 < 0.9, "Durchlassspannung " + r.U.D1);
  assert.ok(Math.abs(r.I.H2) < 1e-4, "D2 sperrt");
  assert.ok(Math.abs(r.I.D3) < 1e-4, "Freilaufdiode sperrt im Betrieb");
  assert.ok(z.relaisAn.K1S, "Relais zieht an");
});
test("Diode-Fälle: durchlegierte Freilaufdiode löst die Sicherung aus", () => {
  let z = fallZustand(DI, fallVon(DI, "di-1")); z.schalter.S1 = true; K.loese(DI, z);
  assert.ok(z.sicherungDefekt.F1, "di-1: F1 ausgelöst");
  assert.ok(!z.relaisAn.K1S, "di-1: K1 zieht nicht an");
  z = fallZustand(DI, fallVon(DI, "di-2")); z.schalter.S1 = true; const r = K.loese(DI, z);
  assert.ok(Math.abs(r.I.H1) < 1e-4 && z.relaisAn.K1S, "di-2: H1 dunkel, K1 zieht an");
});

test("Ladesystem: Kontrollleuchte bei Zündung ein, Ladespannung bei laufendem Motor", () => {
  const z = K.neuerZustand(LA); K.setzeStellung(LA, z, "zm", 1); let r = K.loese(LA, z);
  nah(r.I.H1, 0.166, 0.03, "Kontrollleuchte ≈ 2 W / 12 V");
  K.setzeStellung(LA, z, "zm", 2); r = K.loese(LA, z);
  assert.ok(Math.abs(r.I.H1) < 0.005, "Motor läuft: Leuchte aus");
  assert.ok(r.V.P > 13.8 && r.V.P < 14.4, "Batterie wird geladen: " + r.V.P);
  assert.ok(r.I.G1 < 0, "Batteriestrom negativ = Ladestrom");
});
test("Ladesystem-Fälle", () => {
  const ok = K.neuerZustand(LA); K.setzeStellung(LA, ok, "zm", 2); const r0 = K.loese(LA, ok);
  for (const id of ["la-1", "la-2"]) {
    const z = fallZustand(LA, fallVon(LA, id)), r = K.loese(LA, z);
    assert.ok(r.V.P < r0.V.P - 0.5, id + ": Batteriespannung zu niedrig " + r.V.P);
  }
  const z1 = fallZustand(LA, fallVon(LA, "la-1")), r1 = K.loese(LA, z1);
  assert.ok(r1.V.BP - r1.V.P > 0.5, "la-1: Spannungsfall über der Ladeleitung");
  const z3 = fallZustand(LA, fallVon(LA, "la-3")), r3 = K.loese(LA, z3);
  assert.ok(Math.abs(r3.I.H1) < 1e-6, "la-3: Leuchte bleibt dunkel");
});

test("Startsystem: hoher Starterstrom, Spannungseinbruch, Fälle mit Übergangswiderständen", () => {
  const ok = K.neuerZustand(ST); K.setzeStellung(ST, ok, "zas", 1); const r0 = K.loese(ST, ok);
  assert.ok(ok.relaisAn.K50S && r0.I.MS > 140, "Start: " + r0.I.MS);
  assert.ok(r0.V.P < 10, "Batteriespannung bricht ein: " + r0.V.P);
  for (const id of ["st-1", "st-2", "st-3"]) {
    const r = K.loese(ST, fallZustand(ST, fallVon(ST, id)));
    assert.ok(r.I.MS < 0.8 * r0.I.MS, id + ": weniger Starterstrom " + r.I.MS);
  }
});

test("Alle Netz-Fälle: gültige Fehler, Lösung ist ein Element, Rechnung konvergiert", () => {
  for (const id of Object.keys(K.NETZE)) {
    const net = K.NETZE[id];
    for (const f of net.faelle || []) {
      const err = []; for (const fe of f.fehler) K.pruefeFehler(net, fe, err, f.id);
      assert.equal(err.length, 0, err.join("; "));
      assert.ok(K.elementById(net, f.loesung), f.id + ": Lösung " + f.loesung);
      const z = fallZustand(net, f); for (const e of K.elemente(net)) if (e.typ === "schalter" && !(net.bedienung || []).length) z.schalter[e.id] = true;
      assert.ok(K.loese(net, z).konvergiert, f.id + " konvergiert");
    }
  }
});

/* ---------------- Paket 3: Freilauf, Sensoren, PWM ---------------- */
test("Freilauf: Abschaltspitze −I0·Rp ohne Diode, −Uf mit Diode; Abfallzeiten", () => {
  const p = K.FREILAUF, I0 = p.U / p.R, uf = K.MODELL.diodeUf;
  nah(K.freilauf(0, false).u86, -I0 * p.Rp, 1e-9, "ohne Diode");
  nah(K.freilauf(0, true).u86, -uf, 1e-9, "mit Diode");
  nah(K.freilauf(-1, true).i, I0, 1e-9, "vor dem Abschalten");
  const tMit = K.freilaufAbfall(true), tOhne = K.freilaufAbfall(false);
  nah(tMit, (p.L / p.R) * Math.log((I0 + uf / p.R) / (p.Uab / p.R + uf / p.R)), 1e-9);
  nah(tOhne, p.L / (p.R + p.Rp) * Math.log(4), 1e-9);
  assert.ok(tMit > 50 * tOhne, "Diode verzögert den Abfall deutlich");
  nah(K.freilauf(tMit, true).i, p.Uab / p.R, 1e-6, "Strom an der Abfallschwelle");
  // −1200 V liegt im Bereich der Abschaltspannungen nach TE (FACTS.diode.abschaltspannung)
  assert.ok(-K.freilauf(0, false).u86 >= 1000 && -K.freilauf(0, false).u86 <= 1500);
});

test("NTC: R25, R80 ≈ 300 Ω, fallende Kennlinie, Fehlerbilder", () => {
  nah(K.ntcR(25), 2500, 1e-9);
  const r80 = K.ntcR(80); assert.ok(r80 > 250 && r80 < 350, "R80 = " + r80);
  for (let T = -20; T < 120; T += 10) assert.ok(K.ntcR(T + 10) < K.ntcR(T) && K.ntcU(T + 10) < K.ntcU(T));
  assert.equal(K.ntcU(90, "unterbrechung"), K.SENSOR.ntc.Uref);
  assert.equal(K.ntcU(90, "masseschluss"), 0);
  const u = K.ntcU(25); nah(u, 2.5, 1e-9, "Spannungsteiler bei R = Rv");
});

test("Geberrad 60−2: 58 Zähne, Induktiv- und Hallsignal", () => {
  const N = 6000; let zaehne = 0, flanken = 0, alt = K.hallU(-1e-9);
  const lueckeIdx = new Set();
  for (let i = 0; i < N; i++) {
    const th = 2 * Math.PI * i / N, p = K.radPosition(th);
    if (p.luecke) { lueckeIdx.add(p.k); assert.equal(K.induktivU(th, 1000, 0.5), 0); }
    const h = K.hallU(th); if (h > alt) flanken++; alt = h;
    if (i % (N / 60) === 0 && !p.luecke) zaehne++;
  }
  assert.equal(zaehne, 58); assert.equal(flanken, 58);
  assert.deepEqual([...lueckeIdx].sort(), [58, 59]);
  const amp = (n, s) => Math.max(...Array.from({ length: 2400 }, (_, i) => K.induktivU(2 * Math.PI * i / 2400, n, s)));
  nah(amp(2000, 0.5), 2 * amp(1000, 0.5), 1e-3, "Amplitude ∝ Drehzahl");
  assert.ok(amp(200, 1.5) < amp(200, 0.5) / 2, "großer Luftspalt → schwächer");
  nah(amp(1000, 0), K.SENSOR.induktiv.kAmp * 1000, 1e-6, "Spalt 0 → Bezugsspalt");
  assert.equal(K.hallU(0.1, "versorgung"), 0);
  assert.equal(K.induktivU(0.1, 1000, 0.5, "unterbrechung"), 0);
});

test("Lambdasonde: 450 mV und Pumpstrom 0 bei λ = 1, Vorzeichen fett/mager", () => {
  nah(K.lambdaU(1), 0.45, 0.002);
  assert.ok(K.lambdaU(0.9) > 0.88 && K.lambdaU(1.1) < 0.12, "fett ≈ 0,9 V, mager ≈ 0,1 V");
  assert.equal(K.lambdaIp(1), 0);
  assert.ok(K.lambdaIp(0.8) < 0 && K.lambdaIp(1.2) > 0);
  assert.equal(K.FACTS.sensor.lambdaRef.s, "belegt");
});

test("PWM: Mittelwert = Ub·D, an der masseseitigen Steuerleitung Ub·(1 − D)", () => {
  const Ub = K.PWM.Ub;
  let k = K.pwmKennwerte(0.25, "masse", null);
  nah(k.mittelMess, Ub * 0.75, 1e-9); nah(k.uAktor, Ub * 0.25, 1e-9);
  nah(k.iMittel, Ub * 0.25 / K.PWM.R, 1e-9); nah(k.pMittel, 0.25 * Ub * Ub / K.PWM.R, 1e-9);
  nah(K.pwmKennwerte(0.25, "plus", null).mittelMess, Ub * 0.25, 1e-9);
  for (const art of ["masse", "plus"]) for (const f of [null, "endstufe", "plus"]) for (const D of [0.1, 0.5, 0.8]) {
    let s = 0; const N = 1000; for (let i = 0; i < N; i++) s += K.pwmMesspunkt((i + 0.5) / N, D, art, f);
    nah(s / N, K.pwmKennwerte(D, art, f).mittelMess, 1e-9, `${art}/${f}/${D}: Zeitmittel`);
  }
  k = K.pwmKennwerte(0.5, "masse", "endstufe"); assert.equal(k.mittelMess, Ub); assert.equal(k.uAktor, 0);
  k = K.pwmKennwerte(0.5, "masse", "plus"); assert.equal(k.mittelMess, 0); assert.equal(k.iMittel, 0);
});

test("Signalfälle: Lösung unter den Antworten, eindeutige IDs, Fehler im Modell bekannt", () => {
  const ids = new Set();
  const FEHLER_OK = { ntc: [null, "ok", "unterbrechung", "masseschluss"], induktiv: [null, "ok", "unterbrechung"], hall: [null, "ok", "versorgung"] };
  for (const [thema, liste] of Object.entries(K.SIGNAL_FAELLE)) for (const f of liste) {
    assert.ok(!ids.has(f.id), "doppelt: " + f.id); ids.add(f.id);
    if (f.typ === "zahl") { pruefeZahlFall(f); continue; }
    assert.ok(f.antworten.some(a => a.id === f.loesung), f.id + ": Lösung fehlt in Antworten");
    assert.equal(new Set(f.antworten.map(a => a.id)).size, f.antworten.length, f.id + ": Antwort-IDs doppelt");
    if (thema === "sensoren") assert.ok(FEHLER_OK[f.sensor].includes(f.fehler), f.id + ": Fehler " + f.fehler);
    if (thema === "pwm") assert.ok([null, "endstufe", "plus"].includes(f.fehler), f.id);
    assert.ok(K.NETZE[thema] === undefined, "Signalfall-Thema ist kein Netz: " + thema);
  }
  // pwm-1: Multimeter zeigt 75 % von Ub, richtig ist 25 % Einschaltdauer
  const p1 = K.SIGNAL_FAELLE.pwm.find(f => f.id === "pwm-1");
  nah(K.pwmKennwerte(p1.setup.D, p1.setup.art, p1.fehler).mittelMess / K.PWM.Ub, 0.75, 1e-9);
});

/* ---------------- Paket 4: Bussysteme ---------------- */
// Arrays aus dem vm-Kontext haben einen fremden Prototyp → für deepEqual über JSON kopieren
const gleich = (ist, soll, msg) => assert.deepEqual(JSON.parse(JSON.stringify(ist)), JSON.parse(JSON.stringify(soll)), msg);
// unabhängige Gegenrechnung: CRC als Polynomdivision über GF(2) (Bits · x^15 mod g(x))
function crcPolydivision(bits) {
  const g = [1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1];   // x^15+x^14+x^10+x^8+x^7+x^4+x^3+1
  const r = bits.concat(new Array(15).fill(0));
  for (let i = 0; i < bits.length; i++) if (r[i]) for (let j = 0; j < 16; j++) r[i + j] ^= g[j];
  return r.slice(-15).reduce((a, b) => a * 2 + b, 0);
}
test("CAN CRC-15: Prüfwert 0x059E für „123456789“ und Gegenrechnung per Polynomdivision", () => {
  const bits = [..."123456789"].flatMap(c => K.bitsVon(c.charCodeAt(0), 8));
  assert.equal(K.canCrc15(bits), 0x059e);
  for (let n = 0; n < 200; n++) {
    const zuf = Array.from({ length: 19 + (n % 64) }, (_, i) => ((i * 7 + n * 13) % 5) < 2 ? 1 : 0);
    assert.equal(K.canCrc15(zuf), crcPolydivision(zuf));
  }
});
test("CAN-Rahmen: Feldlängen, Bitstuffing, feste Felder ohne Stuffing", () => {
  for (const [id, daten] of [[0x000, []], [0x7ff, [0xff, 0xff]], [0x123, [0x11, 0x22, 0x33]], [0x555, [0, 0, 0, 0, 0, 0, 0, 0]], [0x0f0, [0xaa]]]) {
    const r = K.canRahmen(id, daten), roh = r.roh;
    assert.equal(roh.length, 1 + 11 + 3 + 4 + 8 * daten.length + 15, "ungestopfte Länge");
    assert.equal(r.bits.length, roh.length + r.stuffBits + 3 + 7, "gestopfte Länge");
    assert.ok(K.canLaengsteFolge(r.bits) <= 5, "nie 6 gleiche Bits");
    // Entstopfen ergibt wieder die Originalbits
    const ent = r.bits.filter(x => !x.stuff && ["crcDel", "ack", "ackDel", "eof"].indexOf(x.feld) < 0).map(x => x.b);
    gleich(ent, roh.map(x => x.b));
    assert.equal(r.bits[0].b, 0, "SOF dominant");
    gleich(r.bits.slice(-7).map(x => x.b), [1, 1, 1, 1, 1, 1, 1], "EOF 7 rezessiv");
    assert.equal(r.bits.find(x => x.feld === "ack").b, 0, "ACK von Empfängern dominant");
    assert.equal(r.crc, crcPolydivision(roh.slice(0, roh.length - 15).map(x => x.b)));
  }
  assert.equal(K.canRahmen(0x123, [], { ohneAck: true }).bits.find(x => x.feld === "ack").b, 1);
  // 0x000: SOF + 11 × 0 → Stuff-Bit nach dem 5. dominanten Bit
  const z = K.canRahmen(0, []);
  assert.equal(z.bits[5].stuff, true); assert.equal(z.bits[5].b, 1);
  assert.throws(() => K.canRahmen(0x800, [])); assert.throws(() => K.canRahmen(1, new Array(9).fill(0)));
});
test("CAN-Arbitrierung: kleinster Identifier gewinnt, Verlust im Arbitrierungsfeld", () => {
  let n = 0;
  for (let a = 0; a < 0x800; a += 97) for (let b = 5; b < 0x800; b += 131) {
    if (a === b) continue;
    const r = K.canArbitrierung({ id: a, daten: [1] }, { id: b, daten: [2, 3] });
    assert.equal(r.gewinner, a < b ? "A" : "B", a + "/" + b);
    assert.ok(r.feld === "id", "Verlust im Identifier");
    const sieger = a < b ? r.rahmenA : r.rahmenB;
    gleich(r.bus, sieger.bits.map(x => x.b), "Sieger sendet ungestört");
    n++;
  }
  assert.ok(n > 200);
  assert.throws(() => K.canArbitrierung({ id: 5 }, { id: 5 }));
  const p = K.canPegel(0), q = K.canPegel(1);
  nah(p.h - p.l, K.FACTS.can.hs.diff.v, 1e-9, "dominant 2 V Differenz"); nah(q.h - q.l, 0, 1e-9, "rezessiv 0 V");
});
test("CAN: Widerstand 60/120/0 Ω, DLC-Tabellen", () => {
  assert.equal(K.canBusR(null), 60); assert.equal(K.canBusR("abschluss"), 120); assert.equal(K.canBusR("kurz"), 0);
  assert.equal(K.canBusR(null), K.FACTS.can.hs.messGesamt.v); assert.equal(K.canBusR("abschluss"), K.FACTS.can.hs.messEinFehlt.v);
  gleich([9, 10, 11, 12, 13, 14, 15].map(K.canFdBytes), [12, 16, 20, 24, 32, 48, 64]);
  assert.equal(K.canFdBytes(15), K.FACTS.can.fd.bytes.v);
  assert.equal(K.canKlassikBytes(13), 8); assert.equal(K.canKlassikBytes(5), 5);
});
test("LIN: PID-Parität (0x3C → 0x3C, 0x3D → 0x7D), Prüfsumme mit Übertrag", () => {
  assert.equal(K.linPid(0x3c), 0x3c); assert.equal(K.linPid(0x3d), 0x7d);
  for (let id = 0; id < 64; id++) {
    const p = K.linPid(id), b = i => (p >> i) & 1;
    assert.equal(p & 0x3f, id);
    assert.equal(b(6), b(0) ^ b(1) ^ b(2) ^ b(4)); assert.equal(b(7), 1 - (b(1) ^ b(3) ^ b(4) ^ b(5)));
  }
  assert.throws(() => K.linPid(64));
  assert.equal(K.linPruefsumme([0x01], 0, false), 0xfe);
  assert.equal(K.linPruefsumme([0xff, 0x01], 0, false), 0xfe, "Übertrag wird addiert");
  // Probe: Summe aller Bytes inkl. Prüfsumme (mit Übertrag) = 0xFF
  const d = [0x4a, 0x55, 0x93, 0xe5], pid = K.linPid(0x21), cs = K.linPruefsumme(d, pid, true);
  let s = pid; for (const x of d.concat(cs)) { s += x; if (s >= 256) s -= 255; }
  assert.equal(s, 0xff);
});
test("LIN-Rahmen: Kopf vom Master, Antwort vom Slave, Fehlerbilder", () => {
  const r = K.linRahmen(0x21, [0x10, 0x20]);
  const teile = [...new Set(r.bits.map(x => x.teil))];
  gleich(teile, ["ruhe", "break", "delimiter", "sync", "pid", "daten1", "daten2", "pruefsumme"]);
  assert.equal(r.bits.filter(x => x.teil === "break").length, K.FACTS.lin.breakBits.v);
  assert.ok(r.bits.filter(x => x.teil === "break").every(x => x.b === 0));
  gleich(r.bits.filter(x => x.teil === "sync").map(x => x.b), [0, 1, 0, 1, 0, 1, 0, 1, 0, 1], "0x55 mit Start/Stopp, LSB zuerst");
  assert.ok(r.bits.filter(x => x.von === "master").every(x => /break|delimiter|sync|pid/.test(x.teil)));
  assert.equal(K.linRahmen(0x3c, [1], {}).erweitert, false, "ID 60 klassisch");
  assert.ok(K.linRahmen(0x21, [1], { fehler: "masse" }).bits.every(x => x.b === 0));
  assert.ok(K.linRahmen(0x21, [1], { fehler: "stumm" }).bits.every(x => x.b === 1));
  const sl = K.linRahmen(0x21, [1], { fehler: "slave" });
  assert.ok(sl.bits.filter(x => x.von === "slave").every(x => x.b === 1) && sl.bits.some(x => x.b === 0));
  assert.equal(K.linPegel(1), K.LIN_MODELL.Urez); assert.equal(K.linPegel(0), K.LIN_MODELL.Udom);
});
test("FlexRay dynamisches Segment: Minislots, Priorität nach Frame-ID, Warten", () => {
  const M = K.FR_MODELL, start = M.statisch.length + 1;
  const r = K.flexrayDynamisch(M.dynamisch, M.minislots, start);
  // 7 belegt 0–6, 8 leer → 7, 9 belegt 7–12, 10, 11 leer → 14, 12 braucht 8: 14 + 8 = 22 ≤ 24 passt
  gleich(r.belegt.map(b => [b.id, b.von, b.bis]), [[7, 0, 6], [9, 7, 12], [12, 14, 22]]);
  gleich(r.wartet, []);
  const eng = K.flexrayDynamisch(M.dynamisch, 18, start);
  gleich(eng.belegt.map(b => b.id), [7, 9]); gleich(eng.wartet, [12], "höchste ID wartet");
  const alle = M.dynamisch.concat([{ id: 8, laenge: 4 }]);
  gleich(K.flexrayDynamisch(alle, M.minislots, start).wartet, [12], "zusätzliche Botschaft verdrängt niedrige Priorität");
});
test("Bus-Fälle passen zu den Modellen", () => {
  const SF = K.SIGNAL_FAELLE;
  for (const f of SF.can.filter(x => x.setup.ansicht === "widerstand")) {
    const R = K.canBusR(f.fehler);
    assert.equal(f.loesung, R === 60 ? "ok" : R === 120 ? "abschluss" : "kurz", f.id);
  }
  const c3 = SF.can.find(f => f.id === "can-3");
  assert.equal(K.canArbitrierung({ id: c3.setup.a }, { id: c3.setup.b }).gewinner, c3.loesung);
  const c4 = SF.can.find(f => f.id === "can-4");
  assert.equal(K.canRahmen(c4.setup.id, c4.setup.daten, { ohneAck: c4.setup.ohneAck }).bits.find(x => x.feld === "ack").b, 1);
  for (const f of SF.lin) {
    assert.equal(f.loesung, f.fehler || "ok", f.id);
    assert.ok(K.linRahmen(f.setup.id, f.setup.daten, { fehler: f.fehler }).bits.length > 30);
  }
  const fr2 = SF.flexray.find(f => f.id === "fr-2"), M = K.FR_MODELL;
  const w = M.dynamisch.concat(fr2.setup.extra ? [{ id: 8, laenge: 4 }] : []);
  gleich(K.flexrayDynamisch(w, fr2.setup.minislots, M.statisch.length + 1).wartet, [12], "fr-2: ID 12 wartet");
  assert.equal(SF.busvergleich.find(f => f.id === "bv-1").loesung, String(K.canFdBytes(13)));
  assert.equal(SF.busvergleich.find(f => f.id === "bv-2").loesung, String(K.canKlassikBytes(13)));
});

/* ---------------- Hochvolt (Paket 5) ---------------- */
test("HV: Mindest-Isolationswiderstand nach UN R100 (Rechenbeispiel)", () => {
  assert.equal(K.FACTS.hv.isoDc.v, 100); assert.equal(K.FACTS.hv.isoAc.v, 500);
  assert.equal(K.hvIsoMin(400), 40000, "400 V × 100 Ω/V = 40 kΩ");
  assert.equal(K.hvIsoMin(800, K.FACTS.hv.isoAc.v), 400000, "800 V × 500 Ω/V = 400 kΩ");
});
test("HV: Isolationswiderstand als Parallelschaltung, Fehlersuche durch Abstecken", () => {
  const M = K.HV_MODELL, n = K.HV_ZWEIGE.length;
  nah(K.parallelR([100, 100]), 50); nah(K.parallelR([1e6, 1e6, 1e6, 1e6]), 250e3);
  const gesund = 1 / (1 / M.rIsoVerteiler + n / M.rIsoLeitung + n / M.rIsoKomponente);
  nah(K.hvIsolation({}, null), gesund, 1e-9, "intakte Anlage");
  assert.ok(K.hvIsolation({}, null) > 100 * K.hvIsoMin(M.Unenn), "intakt weit über dem Mindestwert");
  const f = { zweig: "ptc", teil: "komponente" };
  const mitFehler = K.hvIsolation({}, f);
  assert.ok(mitFehler < M.rIsoFehler && mitFehler < K.hvIsoMin(M.Unenn), "Fehler bestimmt den Gesamtwert und liegt unter dem Mindestwert");
  for (const z of K.HV_ZWEIGE) {
    const ab = K.hvIsolation({ [z.id]: 1 }, f);
    if (z.id === "ptc") assert.ok(ab > 1e6, "Abstecken der fehlerhaften Komponente beseitigt den Fehler");
    else assert.ok(ab < K.hvIsoMin(M.Unenn), `Abstecken von ${z.id} ändert nichts`);
  }
  const fl = { zweig: "klima", teil: "leitung" };
  assert.ok(K.hvIsolation({ klima: 1 }, fl) < K.hvIsoMin(M.Unenn), "Leitungsfehler bleibt beim Abstecken an der Komponente");
  assert.ok(K.hvIsolation({ klima: 2 }, fl) > 1e6, "Trennen am Verteiler beseitigt den Leitungsfehler");
  const alleAb = Object.fromEntries(K.HV_ZWEIGE.map(z => [z.id, 2]));
  nah(K.hvIsolation(alleAb, fl), M.rIsoVerteiler, 1e-9, "nur noch der Verteiler");
});
test("HV: Potenzialausgleich gegen 0,1 Ω bei 0,2 A, Zwei- und Vierleitermessung", () => {
  assert.equal(K.FACTS.hv.paMax.v, 0.1); assert.equal(K.FACTS.hv.paStrom.v, 0.2);
  for (const p of K.HV_ZWEIGE.concat(K.HV_PA_EXTRA)) {
    const r = K.hvPotenzial(p.id, null, true);
    assert.ok(r.ok && r.anzeige === p.pa, `${p.id} intakt mit Vierleitermessung`);
    nah(r.U, 0.2 * p.pa, 1e-9, "U = I · R");
    nah(K.hvPotenzial(p.id, null, false).anzeige, p.pa + K.HV_MODELL.rMessleitungen, 1e-9, "Zweileiter misst Leitungen mit");
    assert.equal(K.hvPotenzial(p.id, p.id, true).ok, false, `${p.id} mit Fehler fällt durch`);
  }
  assert.throws(() => K.hvPotenzial("xyz", null, true));
});
test("HV: Pilotlinie als Reihenschaltung, Durchgangsprüfung zwischen Knoten", () => {
  const n = K.HVIL_KETTE.length;
  assert.equal(K.hvilZustand({}).geschlossen, true);
  gleich(K.hvilZustand({ klima: true, service: true }).offen, ["service", "klima"]);
  const i = K.HVIL_KETTE.findIndex(e => e.id === "klima");
  assert.equal(K.hvilDurchgang(0, n, { klima: true }), false);
  assert.equal(K.hvilDurchgang(i, i + 1, { klima: true }), false, "direkt über dem Fehler");
  assert.equal(K.hvilDurchgang(0, i, { klima: true }), true, "vor dem Fehler");
  assert.equal(K.hvilDurchgang(n, i + 1, { klima: true }), true, "nach dem Fehler, Richtung egal");
  assert.equal(K.hvilDurchgang(2, 2, { klima: true }), true);
  assert.throws(() => K.hvilDurchgang(-1, 3, {}));
});
test("HV: Freischalten – Reihenfolge und Fehlgriffe", () => {
  const S = K.FREISCHALT_SCHRITTE.map(s => s.id);
  let bisher = [];
  // Jede gültige Reihenfolge muss sich vollständig abarbeiten lassen
  for (const id of S) { assert.ok(K.freischaltPruefe(bisher, id).ok, `${id} nach ${bisher.join(",")}`); bisher.push(id); }
  gleich(K.freischaltNaechste([]), ["vorbereiten"]);
  gleich(K.freischaltNaechste(["vorbereiten", "freischalten"]), ["sichern", "warten"], "Sichern und Warten in beliebiger Reihenfolge");
  assert.ok(K.freischaltPruefe(["vorbereiten", "freischalten", "warten", "sichern"], "testVor").ok);
  assert.equal(K.freischaltPruefe(["vorbereiten"], "messen").ok, false, "Messen vor dem Freischalten");
  assert.equal(K.freischaltPruefe(["vorbereiten", "freischalten", "sichern"], "testVor").ok, false, "Wartezeit fehlt");
  for (const f of K.FREISCHALT_FALSCH) assert.equal(K.freischaltPruefe([], f.id).ok, false, f.id);
  assert.equal(K.freischaltPruefe(["vorbereiten"], "vorbereiten").ok, false, "doppelt");
  // Regelnummern in aufsteigender Folge 1 → 2 → 3 → 5
  const regeln = K.FREISCHALT_SCHRITTE.map(s => s.regel).filter(r => r);
  gleich(regeln, [...regeln].sort((a, b) => a - b));
  for (const s of K.FREISCHALT_SCHRITTE.concat(K.FREISCHALT_FALSCH)) assert.ok(K.fact(s.fakt), `${s.id}: Fakt ${s.fakt}`);
});
test("HV-Fälle passen zu den Modellen", () => {
  const SF = K.SIGNAL_FAELLE, M = K.HV_MODELL, min = K.hvIsoMin(M.Unenn);
  for (const f of SF["hv-isolation"]) {
    if (!f.fehler) { assert.equal(f.loesung, "ok"); assert.ok(K.hvIsolation({}, null) > min); continue; }
    assert.equal(f.loesung, f.fehler.teil === "leitung" ? "leitung" : f.fehler.zweig, f.id);
    assert.ok(K.hvIsolation({}, f.fehler) < min, f.id + " unter Mindestwert");
  }
  for (const f of SF["hv-potenzial"]) {
    const alle = K.HV_ZWEIGE.concat(K.HV_PA_EXTRA);
    if (f.setup.punkt) { assert.equal(K.hvPotenzial(f.setup.punkt, f.fehler, f.setup.vierleiter).ok, false, f.id); assert.equal(K.hvPotenzial(f.setup.punkt, f.fehler, true).ok, true); continue; }
    const durch = alle.filter(p => !K.hvPotenzial(p.id, f.fehler, true).ok).map(p => p.id);
    gleich(durch, f.fehler ? [f.fehler] : [], f.id);
    assert.equal(f.loesung, f.fehler || "ok");
  }
  for (const f of SF["hv-pilotlinie"].filter(x => !x.setup.ohneLabor)) {
    assert.equal(f.loesung, f.fehler); assert.equal(K.hvilZustand({ [f.fehler]: true }).geschlossen, false);
  }
  for (const t of ["hv-freischalten", "hv-isolation", "hv-potenzial", "hv-pilotlinie"])
    for (const f of SF[t]) assert.ok(f.typ === "zahl" || f.antworten.some(a => a.id === f.loesung), f.id + ": Lösung in Antworten");
});

/* ---------------- Lernsystem (Paket 6) ---------------- */
test("Lernkartei: richtig ein Fach weiter, falsch zurück in Fach 1, Abstände", () => {
  const L = K.LERNEN, T = K.TAG_MS, j = 1_000_000;
  assert.equal(L.faecher, 5); assert.equal(L.abstandTage.length, 5);
  gleich(K.srBeantwortet(null, true, j), { fach: 2, faellig: j + L.abstandTage[1] * T }, "neu gilt als Fach 1");
  gleich(K.srBeantwortet(null, false, j), { fach: 1, faellig: j }, "falsch: Fach 1, sofort fällig");
  let sr = null;
  for (let i = 0; i < 8; i++) sr = K.srBeantwortet(sr, true, j);
  assert.equal(sr.fach, 5, "höchstens Fach 5"); assert.equal(sr.faellig, j + L.abstandTage[4] * T);
  gleich(K.srBeantwortet(sr, false, j), { fach: 1, faellig: j }, "aus Fach 5 zurück in Fach 1");
  for (let i = 1; i < L.abstandTage.length; i++) assert.ok(L.abstandTage[i] > L.abstandTage[i - 1], "Abstände wachsen");
});
test("Lernkartei: fällige, neue, Verteilung, Sitzung", () => {
  const T = K.TAG_MS, j = 100 * T;
  const sr = { a: { fach: 3, faellig: j - T }, b: { fach: 1, faellig: j }, c: { fach: 4, faellig: j + T }, d: { fach: 1, faellig: j - 2 * T } };
  const ids = ["a", "b", "c", "d", "e", "f"];
  gleich(K.srFaellige(sr, ids, j), ["d", "b", "a"], "Fach 1 zuerst, darin am längsten fällig");
  gleich(K.srNeue(sr, ids), ["e", "f"]);
  gleich(K.srVerteilung(sr, ids), [2, 2, 0, 1, 1, 0]);
  gleich(K.srSitzung(sr, ids, j, 1), ["d", "b", "a", "e"]);
  gleich(K.srSitzung({}, ids, j).length, K.LERNEN.neueJeSitzung);
});
test("Prüfung: reproduzierbar gezogen, alle Gebiete vertreten, keine Doppelten", () => {
  const r1 = K.zufall(42), r2 = K.zufall(42), w = [];
  for (let i = 0; i < 5; i++) { const x = r1(); assert.equal(x, r2()); assert.ok(x >= 0 && x < 1); w.push(x); }
  assert.ok(new Set(w).size === 5);
  gleich(K.mischen([1, 2, 3, 4, 5], K.zufall(1)).sort(), [1, 2, 3, 4, 5], "Mischen verliert nichts");
  const gr = { A: ["a1", "a2", "a3", "a4", "a5", "a6"], B: ["b1", "b2"], C: ["c1", "c2", "c3"], D: [] };
  const z = K.pruefungZiehen(gr, 6, 7);
  assert.equal(z.length, 6); assert.equal(new Set(z.map(x => x.id)).size, 6);
  for (const g of ["A", "B", "C"]) assert.ok(z.filter(x => x.gebiet === g).length === 2, "reihum: je 2 aus " + g);
  gleich(K.pruefungZiehen(gr, 6, 7), z, "gleicher Startwert, gleiche Prüfung");
  assert.equal(K.pruefungZiehen(gr, 99, 3).length, 11, "nicht mehr Fragen als Fälle");
  assert.ok(z.every(x => gr[x.gebiet].includes(x.id)));
});
test("Prüfung: Auswertung, unbeantwortet zählt falsch", () => {
  const fr = [{ id: "x", gebiet: "A", loesung: "1" }, { id: "y", gebiet: "A", loesung: "2" }, { id: "z", gebiet: "B", loesung: "3" }];
  const r = K.pruefungAuswerten(fr, { x: "1", y: "9" });
  assert.equal(r.richtig, 1); assert.equal(r.offen, 1); nah(r.quote, 1 / 3);
  gleich(r.gebiete, { A: { n: 2, richtig: 1 }, B: { n: 1, richtig: 0 } });
  gleich(r.einzel.map(e => e.ok), [true, false, false]);
  assert.equal(K.pruefungAuswerten([], {}).quote, null);
});
test("Auswertung nach Themengebiet: fehlende Versuche sind null, nicht 0", () => {
  const T = K.TAG_MS, j = 10 * T;
  const fa = [{ id: "a", gebiet: "G1" }, { id: "b", gebiet: "G1" }, { id: "c", gebiet: "G2" }];
  const st = { a: { richtig: 3, falsch: 1, letztesErgebnis: true }, b: { richtig: 0, falsch: 2, letztesErgebnis: false } };
  const sr = { a: { fach: 4, faellig: j + T }, b: { fach: 1, faellig: j } };
  const r = K.gebietsAuswertung(fa, st, sr, j);
  const g1 = r.find(x => x.gebiet === "G1"), g2 = r.find(x => x.gebiet === "G2");
  assert.equal(g1.n, 2); assert.equal(g1.bearbeitet, 2); assert.equal(g1.geloest, 1); nah(g1.quote, 3 / 6);
  assert.equal(g1.faellig, 1); assert.equal(g1.sicher, 1);
  assert.equal(g2.quote, null); assert.equal(g2.bearbeitet, 0);
});

/* ---------------- Paket 7: Bordnetz und Messen ---------------- */
test("Starterbatterie: Ladezustand aus Ruhespannung nach Tabelle", () => {
  const F = K.FACTS.batterie;
  for (const art of ["konv", "agm"]) {
    const t = F.ruhe[art];
    for (let i = 1; i < t.length; i++) assert.ok(t[i].v < t[i - 1].v && t[i].soc < t[i - 1].soc, art + ": Tabelle fallend");
    for (const z of t) if (z.socBis === undefined) assert.equal(K.battLadezustand(z.v, art).soc, z.soc, art + " " + z.v);
  }
  assert.equal(K.battLadezustand(13.1, "konv").soc, 100);
  nah(K.battLadezustand(12.25, "konv").soc, 55, 1e-9, "linear zwischen 12,2 V (50 %) und 12,3 V (60 %)");
  assert.equal(K.battLadezustand(12.25, "agm").soc, 50, "AGM-Tabelle: 12,25 V = 50 %");
  const unter = K.battLadezustand(11.5, "konv"); assert.equal(unter.soc, null); assert.match(unter.text, /unter 20/);
  assert.equal(K.battLadezustand(10.5, "konv").text, "0–10 %");
  assert.equal(K.battLadezustand(10.0, "agm").soc, null);
  assert.throws(() => K.battLadezustand(12, "efb"));
});
test("Starterbatterie: ZVEI-Regeln, Messung nach Fahrt, Zellen", () => {
  let b = K.battBewertung(12.45, "konv", false);
  assert.equal(b.gueltig, true); assert.equal(b.nachladen, false); assert.equal(b.erstLaden, true);
  b = K.battBewertung(12.35, "konv", false); assert.equal(b.nachladen, true);
  b = K.battBewertung(12.55, "konv", true);
  assert.equal(b.gueltig, false); nah(b.anzeige, 12.55 + K.BATT_MODELL.oberflaeche);
  assert.equal(K.battBewertung(12.25, "agm", false).unterMinSoc, false, "genau 50 % ist nicht unter 50 %");
  assert.equal(K.battBewertung(12.2, "agm", false).unterMinSoc, true);
  const z = K.battZellen(1); assert.equal(z.zellen, 6); assert.equal(z.aktiv, 5); nah(z.U, 5 * K.BATT_MODELL.zelleNenn);
  assert.equal(K.FACTS.batterie.gasung.v / K.FACTS.batterie.zellen.v, 2.4, "14,4 V = 2,4 V je Zelle");
});
test("Ruhestrom: Nachlauf, Einschlafen, Fehlerbilder, Sicherung ziehen", () => {
  const schlaf = K.RUHE_KREISE.reduce((s, k) => s + k.schlaf, 0);
  const T = K.ruheEinschlafzeit();
  assert.equal(T, Math.max(...K.RUHE_KREISE.map(k => k.nachlauf)));
  nah(K.ruheStrom(T, null), schlaf); assert.ok(K.ruheStrom(0, null) > 10 * schlaf, "direkt nach dem Verriegeln viel höher");
  assert.ok(schlaf < 0.05, "Beispielfahrzeug schläft mit wenigen 10 mA");
  const fz = { kreis: "F31", art: "zubehoer" };
  nah(K.ruheStrom(T, fz), schlaf + K.RUHE_FEHLER.zubehoer.strom);
  nah(K.ruheStrom(T, fz, { F31: true }), schlaf - K.RUHE_KREISE.find(k => k.id === "F31").schlaf, 1e-9, "Ziehen von F31 entfernt den Fehler");
  nah(K.ruheStrom(T, fz, { F14: true }), schlaf + K.RUHE_FEHLER.zubehoer.strom - 0.006, 1e-9, "anderer Kreis ändert wenig");
  const fw = { kreis: "F23", art: "wach" }, k23 = K.RUHE_KREISE.find(k => k.id === "F23");
  nah(K.ruheStrom(T + 100, fw), schlaf - k23.schlaf + k23.wach, 1e-9, "bleibt wach");
  assert.ok(K.ruheEinschlafzeit({ F35: true }) < T);
  for (const liste of [K.SIGNAL_FAELLE.ruhestrom]) for (const f of liste) if (f.setup.fehler) assert.ok(K.RUHE_KREISE.some(k => k.id === f.setup.fehler.kreis) && f.loesung === f.setup.fehler.kreis);
});
test("Ruhestrom: Standzeit bis zum Mindestladezustand", () => {
  nah(K.ruheStandzeit(70, 0.3), 70 * 0.5 / 0.3);
  nah(K.ruheStandzeit(60, 0.03, 80), 60 * 0.3 / 0.03);
  assert.equal(K.ruheStandzeit(70, 0), null); assert.equal(K.ruheStandzeit(70, 0.1, 40), 0);
});
test("Spannungsfall: Starterkreis gegen Handrechnung, ohne Last 0 V", () => {
  const M = K.SF_MODELL, rho = rhoCu;
  const Rp = rho * 1.0 / 25 + 0.0006, Rf = 0.0003, Rm = rho * 0.6 / 25 + 0.0006;
  nah(K.sfSegmentR("plus"), Rp); nah(K.sfSegmentR("masse"), Rm); nah(K.sfSegmentR("flansch", "flansch"), Rf + M.rFehler);
  const I = M.U0 / (M.Ri + Rp + M.starter.Rlast + Rf + Rm), k = K.sfKreis("starter", null, true);
  nah(k.I, I); nah(k.V.bplus - k.V.anschluss, I * Rp); nah(k.V.gehaeuse - k.V.motor, I * Rf); nah(k.V.motor, I * Rm);
  nah(k.V.anschluss - k.V.gehaeuse, I * M.starter.Rlast, 1e-9, "Spannung am Starter");
  const leer = K.sfMessen("starter", "masse", false, "bminus", "motor");
  assert.equal(leer.U, 0); assert.equal(leer.ok, true);
  // ohne Fehler alle Strecken unter dem Beispielgrenzwert, mit Fehler die betroffene darüber
  for (const kreis of ["starter", "generator"]) {
    for (const g of K.SF_GRENZEN[kreis]) assert.equal(K.sfMessen(kreis, null, true, g.a, g.b).ok, true, kreis + " " + g.f + " ohne Fehler");
    const fehlStrecken = { plus: ["bplus|anschluss"], flansch: ["gehaeuse|motor", "bminus|gehaeuse"], masse: ["bminus|motor", "bminus|gehaeuse"] };
    for (const [fehler, schlecht] of Object.entries(fehlStrecken))
      for (const g of K.SF_GRENZEN[kreis]) assert.equal(K.sfMessen(kreis, fehler, true, g.a, g.b).ok, !schlecht.includes(g.a + "|" + g.b), kreis + "/" + fehler + ": " + g.f);
  }
  const ohne = K.sfMessen("starter", null, true, "bplus", "gehaeuse"); assert.equal(ohne.grenze, null); assert.equal(ohne.ok, null);
  const gen = K.sfKreis("generator", null, true);
  assert.ok(gen.V.anschluss > gen.V.bplus && gen.V.motor < 0, "Generator speist: Strom fließt zur Batterie");
  assert.throws(() => K.sfKreis("licht", null, true));
});
test("Leitung: Widerstand, Spannungsfall, Tabellen, Sicherungsfarben", () => {
  const r = K.leitungRechnen(5, 1.5, 15);
  nah(r.R, rhoCu * 5 / 1.5); nah(r.dU, 15 * rhoCu * 5 / 1.5); nah(r.P, 225 * rhoCu * 5 / 1.5);
  nah(r.rMax, 0.0127 * 5); assert.equal(r.dauer, 20); assert.equal(r.ueberDauer, false);
  const h = K.leitungRechnen(2, 1, 12, true); assert.equal(h.lGesamt, 4); assert.equal(h.ueberDauer, true);
  assert.equal(K.leitungRechnen(1, 0.75, 1).rMax, null, "Querschnitt nicht in der Tabelle");
  // Rechenwert mit idealem Kupfer liegt unter dem Höchstwert der Tabelle
  for (const e of K.FACTS.leitung.rMax) assert.ok(rhoCu / e.qs * 1000 <= e.v, e.qs + " mm²");
  assert.equal(K.leitungQuerschnitt(20), 1.5); assert.equal(K.leitungQuerschnitt(21), 2.5); assert.equal(K.leitungQuerschnitt(500), null);
  const f = K.FACTS.sicherung.farben;
  for (let i = 1; i < f.length; i++) assert.ok(f[i].v > f[i - 1].v);
  assert.equal(new Set(f.map(x => x.farbe)).size, f.length);
  assert.equal(K.sicherungFarbe(15).farbe, "blau"); assert.equal(K.sicherungFarbe(10).farbe, "rot"); assert.equal(K.sicherungFarbe(12), null);
  const lt1 = K.SIGNAL_FAELLE.leitungen.find(x => x.id === "lt-1");
  assert.ok(K.fallBewerten(lt1, K.zahl(r.dU, 2)).ok, "lt-1: gerechneter Spannungsfall wird als richtig gewertet");
});

/* ---------------- Paket 8: Grundlagen ---------------- */
const fall8 = id => Object.values(K.SIGNAL_FAELLE).flat().find(f => f.id === id);
test("RC-Glied: Zeitkonstante, 63 %, 5 τ, Entladen", () => {
  const r = K.rcLaden(12, 10000, 100e-6, 1);
  nah(r.tau, 1); nah(r.anteil, 1 - Math.exp(-1));
  assert.ok(Math.abs(r.anteil * 100 - K.FACTS.kondensator.laden1.v) < 0.5, "nach 1 τ etwa 63 %");
  assert.ok(Math.abs(K.rcLaden(12, 10000, 100e-6, 5).anteil * 100 - K.FACTS.kondensator.laden5.v) < 0.05, "nach 5 τ 99,3 %");
  assert.ok(Math.abs(r.i / (12 / 10000) * 100 - K.FACTS.kondensator.strom1.v) < 0.5, "Strom nach 1 τ etwa 37 %");
  const e = K.rcEntladen(12, 1000, 1e-3, 1);
  nah(e.u, 12 * Math.exp(-1)); assert.ok(e.i < 0);
  nah(K.rcLaden(12, 1000, 1e-3, 0).u, 0); nah(K.rcLaden(12, 1000, 1e-3, 0).i, 0.012);
  // Fälle nachrechnen
  nah(10000 * 100e-6 * 5, 5); nah(fall8("rc-1").wert, 5);
  assert.equal(K.zahl(0.63 * 12, 1), "7,6"); assert.equal(K.zahl(12 * Math.exp(-1), 1), "4,4");
  const f3 = fall8("rc-3"); nah(f3.setup.R * f3.setup.C, 0.47);
  nah(K.rcLaden(12, f3.setup.R, f3.setup.C, 0.47).u, 12 * (1 - Math.exp(-1)));
});
test("RL-Glied: Zeitkonstante, Endstrom, Energie", () => {
  const r = K.rlEin(12, 80, 0.16, 0.002);
  nah(r.tau, 0.002); nah(r.iEnd, 0.15); nah(r.i, 0.15 * (1 - Math.exp(-1))); nah(r.uL, 12 * Math.exp(-1)); nah(r.W, 0.5 * 0.16 * r.i * r.i);
  assert.ok(Math.abs(r.anteil * 100 - K.FACTS.spule.ein1.v) < 0.5);
  nah(K.rlEin(12, 80, 0.16, 0).i, 0); nah(K.rlEin(12, 80, 0.16, 0).uL, 12);
  nah(0.5 * 0.01 * 25, 0.125); assert.equal(K.zahl(0.15 * (1 - Math.exp(-1)) * 1000, 0), "95");
  const f3 = fall8("rl-3"); nah(f3.setup.L / f3.setup.R, 0.005);
});
test("Transistor- und MOSFET-Schalter", () => {
  const L = K.LASTEN, ube = K.FACTS.transistor.ube.v;
  const t1 = K.transistorSchalter({ typ: "npn", Rlast: L.lampe.R, Ust: 5, RB: 1000 });
  nah(t1.Ib, (5 - ube) / 1000); assert.equal(t1.zustand, "nicht voll durchgeschaltet");
  nah(t1.Ic, 100 * t1.Ib); nah(t1.Uce, 12 - t1.Ic * L.lampe.R); nah(t1.P, t1.Uce * t1.Ic); assert.ok(t1.P > 3, "mehrere Watt");
  const t3 = K.transistorSchalter({ typ: "npn", Rlast: L.relais.R, Ust: 5, RB: 1000 });
  assert.equal(t3.zustand, "durchgeschaltet"); nah(t3.Uce, 0.2); nah(t3.Ic, 11.8 / 80); assert.ok(t3.ue > 2.8 && t3.ue < 3, "ü ≈ 2,9");
  const aus = K.transistorSchalter({ typ: "npn", Rlast: 80, Ust: 0, RB: 1000 });
  assert.equal(aus.zustand, "sperrt"); assert.equal(aus.Ic, 0); assert.equal(aus.Uce, 12);
  const m0 = K.transistorSchalter({ typ: "mosfet", Rlast: L.last10.R, Ugs: 0 });
  assert.equal(m0.zustand, "sperrt"); assert.equal(m0.Uds, 12);
  const m10 = K.transistorSchalter({ typ: "mosfet", Rlast: L.last10.R, Ugs: 10 });
  nah(m10.Id, 12 / (1.2 + 0.0022)); nah(m10.P, m10.Id ** 2 * 0.0022); assert.ok(m10.Uds < 0.03);
  assert.equal(K.transistorSchalter({ typ: "mosfet", Rlast: 1, Ugs: 3 }).zustand, "nicht modelliert");
  const b = K.basisWiderstand(5, 0.15, 100, 5); nah(b.Ib, 0.0075); nah(b.RB, 4.3 / 0.0075);
  nah(100 * 0.01, 1); nah(fall8("tr-4").wert, 1);
});
test("PNP und P-Kanal-MOSFET als High-Side-Schalter", () => {
  const L = K.LASTEN, ube = K.FACTS.transistor.ube.v;
  const p0 = K.transistorSchalter({ typ: "pnp", Rlast: L.relais.R, Ubasis: 0, RB: 1000 });
  assert.equal(p0.seite, "high"); assert.equal(p0.zustand, "durchgeschaltet"); nah(p0.Ib, (12 - ube) / 1000); nah(p0.Ube, ube);
  nah(p0.Uce, 0.2); nah(p0.Ulast, 11.8); nah(p0.Ic, 11.8 / 80);
  const p12 = K.transistorSchalter({ typ: "pnp", Rlast: L.relais.R, Ubasis: 12, RB: 1000 });
  assert.equal(p12.zustand, "sperrt"); assert.equal(p12.Ib, 0); assert.equal(p12.Ulast, 0); assert.equal(p12.Uce, 12); assert.equal(p12.Ube, 0);
  const p5 = K.transistorSchalter({ typ: "pnp", Rlast: L.relais.R, Ubasis: 5, RB: 1000 });
  assert.equal(p5.zustand, "durchgeschaltet", "5 V an der Basis schalten den PNP bei 12 V nicht ab"); nah(p5.Ib, (12 - 5 - ube) / 1000);
  const p5l = K.transistorSchalter({ typ: "pnp", Rlast: L.lampe.R, Ubasis: 5, RB: 1000 });
  assert.equal(p5l.zustand, "nicht voll durchgeschaltet"); assert.ok(p5l.Ulast > 0);
  const g0 = K.transistorSchalter({ typ: "pmos", Rlast: L.lampe.R, Ug: 0 });
  assert.equal(g0.zustand, "durchgeschaltet"); assert.equal(g0.Ugs, -12); nah(g0.Id, 12 / (L.lampe.R + 0.01)); nah(g0.Ulast, 12 - g0.Id * 0.01); nah(g0.P, g0.Id ** 2 * 0.01);
  const g12 = K.transistorSchalter({ typ: "pmos", Rlast: L.lampe.R, Ug: 12 });
  assert.equal(g12.zustand, "sperrt"); assert.equal(g12.Ugs, 0); assert.equal(g12.Usd, 12); assert.equal(g12.Ulast, 0);
  const g5 = K.transistorSchalter({ typ: "pmos", Rlast: L.lampe.R, Ug: 5 });
  assert.equal(g5.zustand, "nicht abgeschaltet"); assert.equal(g5.Ugs, -7); assert.equal(g5.Id, null); assert.equal(g5.Ulast, null);
  assert.equal(K.transistorSchalter({ typ: "npn", Rlast: 80, Ust: 5, RB: 1000 }).seite, "low");
  const f6 = fall8("tr-6"), f7 = fall8("tr-7");
  assert.equal(K.transistorSchalter({ typ: f6.setup.typ, Rlast: L[f6.setup.last].R, Ubasis: f6.setup.Uan, RB: f6.setup.RB }).zustand, "durchgeschaltet"); assert.equal(f6.loesung, "pegel");
  assert.equal(K.transistorSchalter({ typ: f7.setup.typ, Rlast: L[f7.setup.last].R, Ug: f7.setup.Uan }).zustand, "sperrt"); assert.equal(f7.loesung, "gate");
  for (const k of ["highSide", "pnp", "pmos", "pmosUgsMax", "pegel", "pullup"]) { const f = K.FACTS.transistor[k]; assert.ok(f.text && f.q && /https:/.test(f.q), k + " mit Quelle"); }
});
test("E12, LED-Vorwiderstand, Z-Diode", () => {
  const w = K.e12Werte(10, 99); assert.equal(w.length, 12); assert.deepEqual(Array.from(w.slice(0, 4)), [10, 12, 15, 18]);
  assert.equal(K.e12Auf(510), 560); assert.equal(K.e12Auf(470), 470); assert.equal(K.e12Auf(471), 560); assert.equal(K.e12Auf(8.3), 10); assert.equal(K.e12Auf(0.0045), 0.0047); assert.equal(K.e12Auf(0), null);
  const rot = K.FACTS.led.uf.find(x => x.id === "rot");
  const l = K.ledVorwiderstand(12, rot.v, 0.02);
  nah(l.R, 510); assert.equal(l.Rnorm, 560); nah(l.I, 10.2 / 560); assert.ok(l.I <= 0.02); nah(l.PR, l.I ** 2 * 560);
  assert.equal(fall8("ld-1").wert, 560);
  assert.equal(K.ledVorwiderstand(3, 3.6, 0.02).zuWenig, true);
  assert.equal(K.ledStrom(12, 2.2, 0), Infinity); assert.equal(K.ledStrom(2, 2.2, 100), 0);
  const z = K.zdiodeStab(12, 5.1, 220, Infinity);
  assert.equal(z.stabil, true); nah(z.Iz, 6.9 / 220); nah(z.Pz, 5.1 * 6.9 / 220);
  const z3 = K.zdiodeStab(12, 5.1, 470, 100);
  assert.equal(z3.stabil, false); nah(z3.Ua, 12 * 100 / 570); assert.equal(z3.Iz, 0);
  const z4 = K.zdiodeStab(12, 5.1, 100, Infinity); assert.equal(K.zahl(z4.Pz, 2), "0,35");
  const zl = K.zdiodeStab(12, 5.1, 220, 1000); nah(zl.Iv, zl.Iz + zl.Il); nah(zl.Ua, 5.1);
  // Formel aus FACTS: R_V = (U_E − U_Z) / (I_Z + I_L)
  nah(220, (12 - 5.1) / (zl.Iz + zl.Il));
});
test("Oszilloskop: Trigger, Kopplung, Tastkopf, Kennwerte", () => {
  const S = K.OSZI_SIGNALE, e = { vdiv: 5, sdiv: 0.002, level: 6, flanke: "steigend", kopplung: "dc", tastkopf: 1, osziFaktor: 1 };
  const t = K.osziTrigger(S.rechteck, e);
  assert.ok(t !== null && Math.abs(t - 0.01) < 1e-6, "steigende Flanke bei 10 ms (nächste Periode)" + t);
  const tf = K.osziTrigger(S.rechteck, { ...e, flanke: "fallend" }); assert.ok(Math.abs(tf - 0.0025) < 1e-6, "fallende Flanke nach 25 % von 10 ms");
  const kw = K.osziKennwerte(S.rechteck, e); nah(kw.divPeriode, 5); nah(kw.f, 100); nah(kw.divSS, 12 / 5); nah(kw.tEin, 0.0025);
  assert.equal(fall8("os-1").loesung, "100");
  // Tastkopf 10:1, Oszilloskop 1×: Anzeige ein Zehntel
  const k2 = K.osziKennwerte(S.rechteck, { ...e, tastkopf: 10, osziFaktor: 1 }); nah(k2.Uss, 1.2);
  nah(K.osziKennwerte(S.rechteck, { ...e, tastkopf: 10, osziFaktor: 10 }).Uss, 12);
  // AC-Kopplung zieht den Mittelwert ab
  nah(K.osziMittel(S.rechteck), 3); nah(K.osziAnzeigeU(S.rechteck, { ...e, kopplung: "ac" }, 0.001), 9);
  const w = K.osziKennwerte(S.welligkeit, { ...e, vdiv: 0.1, kopplung: "ac" }); nah(w.uMax, 0.2); assert.equal(w.ueberlauf, false);
  assert.equal(K.osziKennwerte(S.welligkeit, { ...e, vdiv: 0.1, kopplung: "dc" }).ueberlauf, true);
  // Pegel außerhalb: kein Trigger
  assert.equal(K.osziTrigger(S.sinus, { ...e, vdiv: 1, level: 3 }), null);
  const ts = K.osziTrigger(S.sinus, { ...e, vdiv: 1, level: 0 }); assert.ok(ts !== null && Math.abs(K.osziAnzeigeU(S.sinus, e, ts)) < 1e-3);
  const b = K.osziBild(S.rechteck, e, 0); assert.equal(b.getriggert, true); assert.equal(b.pts.length, 601);
  // Bildmitte = Triggerpunkt: links davon low, rechts davon high
  assert.equal(b.pts[299][1], 0); assert.equal(b.pts[302][1], 12 / 5);
});
test("Rechentraining: Aufgaben reproduzierbar, Prüfung mit Toleranz", () => {
  for (const typ of K.RECHEN_TYPEN.map(x => x.id)) for (let seed = 1; seed < 40; seed++) {
    const a = K.rechenAufgabe(typ, seed), b = K.rechenAufgabe(typ, seed);
    assert.deepEqual(a, b); assert.ok(isFinite(a.loesung) && a.loesung > 0, typ); assert.ok(!/undefined|NaN/.test(a.text + a.weg), typ + ": " + a.text);
    assert.equal(K.rechenPruefen(a, String(a.loesung)).ok, true);
    assert.equal(K.rechenPruefen(a, K.zahl(+a.loesung.toPrecision(3))).ok, true, typ + " gerundet mit Komma");
    assert.equal(K.rechenPruefen(a, String(a.loesung * 1.1)).ok, false);
  }
  const o = K.rechenAufgabe("ohmI", 7); assert.ok(o.text.includes(" Ω liegt an "));
  const l = K.rechenAufgabe("leitung", 3); nah(l.loesung, 1000 * rhoCu * +l.text.match(/(\d+) m lang/)[1] / parseFloat(l.text.match(/lang, ([\d,]+) mm²/)[1].replace(",", ".")));
  assert.equal(K.parseZahl(" 1,5 "), 1.5); assert.equal(K.parseZahl("2.25"), 2.25); assert.ok(isNaN(K.parseZahl("1,5 A"))); assert.ok(isNaN(K.parseZahl("")));
  assert.equal(K.rechenPruefen(o, "abc").gueltig, false);
  assert.throws(() => K.rechenAufgabe("quatsch", 1));
  // feste Fälle
  nah(12 * 4 / 6, 8); nah(2 * 55 / 12, 9.1667, 1e-4); nah(6 * 12 / 18, 4); assert.equal(K.zahl(10 * rhoCu * 4 / 1.5, 2), "0,46");
});
test("Meisterprüfung: Bewertung nach § 19 der Prüfungsordnung", () => {
  const j = x => JSON.parse(JSON.stringify(x));
  const mod = (nr, noten, anger = {}) => j(K.meisterModul(nr, noten, anger));
  const st = (nr, noten, anger) => mod(nr, noten, anger).status;
  const n1 = (a, b, c) => ({ m1a: a, m1b1: b, m1b2: c });
  // Modul 1 (§ 19 Abs. 3): zwei „Sehr gut“ und keiner schlechter als „Gut“ → Auszeichnung
  assert.equal(st(1, n1(1, 1, 2)), "mit Auszeichnung");
  assert.equal(st(1, n1(1, 1, 3)), "mit gutem Erfolg");
  assert.equal(st(1, n1(1, 2, 2)), "mit gutem Erfolg");
  assert.equal(st(1, n1(2, 2, 3)), "mit gutem Erfolg");
  assert.equal(st(1, n1(2, 3, 3)), "bestanden");
  assert.equal(st(1, n1(1, 1, 4)), "bestanden");
  assert.equal(st(1, n1(1, 1, 5)), "nicht bestanden");
  assert.equal(st(1, n1(1, 1, undefined)), "offen");
  assert.equal(st(1, n1(1, 5, undefined)), "nicht bestanden");
  // Modul 2 (Abs. 4)
  for (const [a, b, e] of [[1, 2, "mit Auszeichnung"], [2, 1, "mit Auszeichnung"], [1, 1, "mit Auszeichnung"], [2, 2, "mit gutem Erfolg"], [1, 3, "mit gutem Erfolg"], [2, 3, "mit gutem Erfolg"], [3, 3, "bestanden"], [1, 4, "bestanden"]])
    assert.equal(st(2, { m2a: a, m2b: b }), e, a + "/" + b);
  // Modul 3 (Abs. 5): mindestens die Hälfte „Sehr gut“, Rest „Gut“
  const n3 = (a, b, c, d) => ({ m3ft: a, m3pz: b, m3fk: c, m3sk: d });
  assert.equal(st(3, n3(1, 1, 2, 2)), "mit Auszeichnung");
  assert.equal(st(3, n3(1, 2, 2, 2)), "mit gutem Erfolg");
  assert.equal(st(3, n3(1, 1, 1, 3)), "mit gutem Erfolg");
  assert.equal(st(3, n3(2, 2, 3, 3)), "mit gutem Erfolg");
  assert.equal(st(3, n3(2, 3, 3, 3)), "bestanden");
  assert.equal(st(3, n3(1, 1, 2, 4)), "bestanden");
  // Module 4 und 5: nur bestanden / nicht bestanden
  assert.equal(st(4, { m4: "bestanden" }), "bestanden"); assert.equal(st(5, { m5: "nicht" }), "nicht bestanden"); assert.equal(st(5, {}), "offen");
  // Anrechnung Teil A (Abs. 8 und 9): Auszeichnung nur mit „Sehr gut“ in Teil B; „gutem Erfolg“ nicht geregelt
  const lap = j(K.meisterAnrechnung("lap"));
  assert.deepEqual(lap, { m1a: true, m2a: true });
  assert.deepEqual(mod(1, n1(undefined, 1, 1), lap), { status: "mit Auszeichnung", unklar: false });
  assert.deepEqual(mod(1, n1(undefined, 1, 2), lap), { status: "bestanden", unklar: true });
  assert.deepEqual(mod(1, n1(undefined, 3, 3), lap), { status: "bestanden", unklar: false });
  assert.deepEqual(mod(2, { m2b: 2 }, lap), { status: "bestanden", unklar: true });
  assert.deepEqual(mod(2, { m2b: 3 }, lap), { status: "bestanden", unklar: false });
  assert.equal(st(1, n1(5, 1, 1), lap), "mit Auszeichnung", "angerechneter Gegenstand zählt nicht");
  assert.equal(st(3, {}, j(K.meisterAnrechnung("bhs"))), "angerechnet");
  assert.deepEqual(j(K.meisterAnrechnung("unbekannt")), {});
  // Gesamtbewertung (Abs. 6 und 10)
  const ges = (noten, art = "keine") => j(K.meisterBewertung(noten, K.meisterAnrechnung(art)));
  const alle = (m1, m2, m3) => ({ ...m1, ...m2, ...m3, m4: "bestanden", m5: "bestanden" });
  const A1 = n1(1, 1, 2), G1 = n1(2, 2, 3), B1 = n1(3, 3, 3), A2 = { m2a: 1, m2b: 2 }, G2 = { m2a: 2, m2b: 2 }, A3 = n3(1, 1, 2, 2), G3 = n3(2, 2, 3, 3);
  assert.equal(ges(alle(A1, A2, A3)).status, "mit Auszeichnung");
  assert.deepEqual(ges(alle(A1, G2, A3)), { module: ges(alle(A1, G2, A3)).module, status: "mit gutem Erfolg", unklar: false });
  assert.equal(ges(alle(G1, G2, G3)).status, "mit gutem Erfolg");
  assert.deepEqual([ges(alle(B1, A2, A3)).status, ges(alle(B1, A2, A3)).unklar], ["bestanden", false]);
  assert.equal(ges({ ...alle(A1, A2, A3), m4: "nicht" }).status, "nicht bestanden");
  assert.equal(ges({ ...alle(A1, A2, A3), m5: undefined }).status, "offen");
  assert.equal(ges({ ...alle(A1, A2, A3), m3sk: 5, m5: undefined }).status, "nicht bestanden", "negativ geht vor offen");
  assert.equal(ges(alle(A1, A2, A3)).module.length, 5);
  // Modul 3 zur Gänze angerechnet: Auszeichnung nach Abs. 10, „gutem Erfolg“ nicht geregelt
  const bhs1 = { m1b1: 1, m1b2: 1, m2b: 1, m4: "bestanden", m5: "bestanden" };
  assert.deepEqual([ges(bhs1, "bhs").status, ges(bhs1, "bhs").unklar], ["mit Auszeichnung", false]);
  assert.deepEqual([ges({ ...bhs1, m2b: 2 }, "bhs").status, ges({ ...bhs1, m2b: 2 }, "bhs").unklar], ["bestanden", true]);
  assert.deepEqual([ges({ ...bhs1, m2b: 3 }, "bhs").status, ges({ ...bhs1, m2b: 3 }, "bhs").unklar], ["bestanden", false]);
  // Lehrabschluss, Teil B mit „Gut“: Modul 1 und 2 unklar, gesamt bestanden mit Hinweis
  const lapG = { m1b1: 2, m1b2: 2, m2b: 2, ...A3, m4: "bestanden", m5: "bestanden" };
  assert.deepEqual([ges(lapG, "lap").status, ges(lapG, "lap").unklar], ["bestanden", true]);
});
test("Meisterprüfung: Bereiche, Module und Fachwerte vollständig", () => {
  assert.equal(K.MEISTER_BEREICHE.length, 8);
  assert.deepEqual(Array.from(K.MEISTER_BEREICHE, b => b.nr), [1, 2, 3, 4, 5, 6, 7, 8]);
  const keys = []; K.MEISTER_MODULE.forEach(m => m.keys.forEach(k => keys.push(k)));
  assert.equal(keys.length, 11);
  assert.deepEqual(Array.from(K.FACTS.meister.gegenstaende, g => g.key), keys, "FACTS.meister.gegenstaende in Modulreihenfolge");
  K.FACTS.meister.gegenstaende.forEach(g => { assert.ok(g.id.startsWith("Modul " + g.modul + " "), g.id); assert.ok(g.text && g.s && g.q, g.key); });
  Object.keys(K.MEISTER_ANRECHNUNG).forEach(a => K.MEISTER_ANRECHNUNG[a].keys.forEach(k => assert.ok(keys.includes(k), a + ":" + k)));
  assert.equal(K.meisterBereichVon("can").id, "elektronik"); assert.equal(K.meisterBereichVon("hv-isolation").id, "elektrik"); assert.equal(K.meisterBereichVon("gibtsnicht"), null);
  assert.throws(() => { "use strict"; K.MEISTER_BEREICHE[0].themen.push("x"); });
});

/* ---------------- Paket 9: Beleuchtung, Blinker, Scheinwerfer, Anhängersteckdose ---------------- */
const fall9 = id => Object.values(K.SIGNAL_FAELLE).flat().concat(Object.values(K.VERSTAENDNIS).flat()).find(f => f.id === id);
test("Blinker: Frequenz 60–120 pro Minute, Ansprechzeiten 1 s / 1,5 s (UN R48 6.5.9)", () => {
  const L = K.FACTS.licht;
  assert.equal(L.blinkFrequenz.min, 60); assert.equal(L.blinkFrequenz.max, 120); assert.equal(L.blinkZeiten.ein, 1); assert.equal(L.blinkZeiten.aus, 1.5);
  nah(K.blinkBewertung(0.8).proMin, 75, 1e-9);
  assert.ok(K.blinkBewertung(1.0).frequenzOk && K.blinkBewertung(0.5).frequenzOk, "Grenzen 60 und 120 zulässig");
  assert.ok(!K.blinkBewertung(1.05).frequenzOk && !K.blinkBewertung(0.45).frequenzOk);
  assert.equal(K.blinkBewertung(0.8, null, null).einOk, null, "nicht bewertet = null, nicht false");
  const c = { periode: 0.8, verzug: 0.2 };
  assert.ok(!K.blinkHell(c, 0.1) && K.blinkHell(c, 0.25) && !K.blinkHell(c, 0.65) && K.blinkHell(c, 1.05));
  nah(K.blinkErstesAus(c), 0.6, 1e-9);
});
test("Blinker-Fälle passen zum Modell", () => {
  const b = id => { const s = fall9(id).setup; return K.blinkBewertung(s.periode, s.verzug, K.blinkErstesAus(s)); };
  let r = b("bl-1"); assert.ok(r.frequenzOk && r.einOk && r.ausOk); nah(r.proMin, 75, 1e-9);
  r = b("bl-2"); nah(r.proMin, 150, 1e-9); assert.ok(!r.frequenzOk); assert.deepEqual(Array.from(fall9("bl-2").setup.dunkel), ["HL"]);
  nah(60 / (fall9("bl-2").setup.periode * K.LICHT_MODELL.ausfallFaktor), 75, 1e-9, "doppelte Frequenz gegenüber der intakten Seite");
  r = b("bl-3"); assert.ok(!r.frequenzOk && r.proMin < 60); nah(r.proMin, 48, 1e-9);
  r = b("bl-4"); assert.ok(r.frequenzOk && r.einOk === false && r.ausOk === false);
  r = b("bl-6"); assert.ok(r.frequenzOk && r.einOk && r.ausOk); assert.equal(fall9("bl-6").setup.seite, "warn");
  const s7 = fall9("bl-7").setup; r = b("bl-7"); assert.ok(r.frequenzOk && r.einOk && r.ausOk, "nur die Synchronität ist falsch");
  nah(s7.versatz.HL, s7.periode / 2, 1e-9, "hinten genau gegenphasig");
});
test("Scheinwerfer: Neigung aus Absenkung, Bereiche je Anbauhöhe (UN R48 6.2.6.1)", () => {
  nah(K.neigungAusAbsenkung(12, 10), -1.2, 1e-12); nah(K.absenkungAusNeigung(-1.5, 10), 15, 1e-12);
  const N = K.FACTS.licht.neigung;
  assert.equal(K.neigungBereich(0.79), N[0]); assert.equal(K.neigungBereich(0.8), N[1]); assert.equal(K.neigungBereich(1.0), N[1]); assert.equal(K.neigungBereich(1.01), N[2]);
  for (const b of N) for (const v of b.varianten) {
    assert.ok(v.grenz[0] > v.grenz[1] && v.grund[0] > v.grund[1], b.id + ": obere Grenze zuerst");
    assert.ok(v.grund[0] <= v.grenz[0] && v.grund[1] >= v.grenz[1], b.id + ": Grundeinstellung innerhalb der Grenzwerte");
  }
  assert.equal(K.neigungBewertung(0.65, -0.5).urteil, "grenz", "Grenzwert selbst zulässig");
  assert.equal(K.neigungBewertung(0.65, -0.4).urteil, "zuHoch"); assert.equal(K.neigungBewertung(0.65, -2.6).urteil, "zuTief");
  assert.equal(K.neigungBewertung(1.2, -1.5).urteil, "grund");
});
test("Scheinwerfer-Fälle passen zum Modell", () => {
  for (const f of K.SIGNAL_FAELLE.scheinwerfer) {
    if (f.setup.ohneLabor) continue;
    const u = K.neigungBewertung(f.setup.h, K.neigungAusAbsenkung(f.setup.cm, K.LICHT_MODELL.abstand), 0).urteil;
    if (f.id === "sw-6") { assert.equal(u, "grenz"); assert.equal(K.neigungBewertung(f.setup.h, -0.8, 1).urteil, "zuHoch", "zweites Wertepaar"); continue; }
    assert.equal(u, f.loesung, f.id);
  }
  nah(55 / 12, 4.5833, 1e-3, "H7 Nennstrom aus den Nennwerten"); nah(58 / 13.2, 4.3939, 1e-3, "H7 höchstens bei Prüfspannung");
  assert.ok(Math.abs(55 / 12 - 4.6) < 0.05, "Distraktor mit 12 V");
});
test("Anhängersteckdose: Belegung, Massen, Messwerte und Fälle", () => {
  const P = K.FACTS.anhaenger.pins, U = K.LICHT_MODELL.ub;
  assert.equal(P.length, 13); P.forEach((p, i) => assert.equal(p.pin, i + 1));
  gleich(P.filter(p => p.art === "masse").map(p => p.pin), [3, 11, 13]);
  for (const f of K.ANH_FUNKTIONEN) for (const p of f.pins) assert.ok(["licht", "plus"].includes(P[p - 1].art), f.id + ": Pin " + p);
  assert.equal(K.anhMassePin(9), 13); assert.equal(K.anhMassePin(10), 11); assert.equal(K.anhMassePin(6), 3);
  const m = (id, bezug) => { const s = fall9(id).setup; return K.anhMessung(Array.from(s.aktiv), s.fehler, bezug); };
  let r = m("an-1", "pin"); assert.equal(r[4], U); assert.equal(r[1], 0);
  r = m("an-2", "pin"); assert.equal(r[6], 0); assert.equal(r[9], U);
  r = m("an-3", "pin"); assert.equal(r[1], null); assert.equal(r[5], null); assert.equal(r[9], U, "Pin 9 hat eigene Masse");
  r = m("an-3", "fahrzeug"); assert.equal(r[1], U); assert.equal(r[7], U);
  r = m("an-4", "pin"); assert.equal(r[10], null); r = m("an-4", "fahrzeug"); assert.equal(r[10], U);
  r = m("an-6", "pin"); assert.equal(r[7], U); assert.equal(r[5], U);
  r = m("an-7", "pin"); assert.deepEqual(Object.keys(r).filter(k => r[k] !== 0).map(Number), [9]);
  assert.ok(!(12 in r) && !(3 in r), "Massepins und Pin 12 liefern keinen Spannungswert");
});
test("Beleuchtung: Netzfälle zeigen das beschriebene Fehlerbild", () => {
  const N = K.NETZE.beleuchtung, f = id => K.loese(N, fallZustand(N, fallVon(N, id)));
  const zn = K.neuerZustand(N); K.setzeStellung(N, zn, "lenk", 1); const n = K.loese(N, zn);
  for (const l of ["E1", "E2", "E3", "E4", "H1"]) assert.ok(n.U[l] > 11, "normal: " + l + " leuchtet");
  const za = K.neuerZustand(N); K.setzeStellung(N, za, "licht", 0); K.setzeStellung(N, za, "lenk", 1);
  assert.ok(K.loese(N, za).I.E3 < 1e-3, "Fernlicht nur mit Lichtschalter (6.1.7.1)");
  let r = f("bel-1"); assert.ok(r.U.E2 < 0.1 && r.U.E1 > 11 && r.V.A2 < 0.1 && r.V.B2 > 11);
  r = f("bel-2"); assert.ok(r.V.E1M > 2 && r.U.E1 < r.U.E2 - 2, "Spannungsfall an der Masse");
  r = f("bel-3"); assert.ok(r.V.R86 > 11 && r.V.R85 > 11 && r.U.E3 < 0.1 && r.U.H1 < 0.1);
  r = f("bel-4"); assert.ok(r.I.E4 < 1e-3 && r.U.H1 > 11 && r.U.E3 > 11 && r.V.A4L > 11 && r.V.E4M < 0.1);
  r = f("bel-5"); assert.ok(["E1", "E2", "E3", "E4"].every(l => r.U[l] < 0.1) && r.V.J > 12);
  r = f("bel-6"); assert.ok(r.U.E3 > 11 && r.U.H1 > 11 && Math.abs(r.V.R86 - r.V.R85) < 0.01);
  const z7 = fallZustand(N, fallVon(N, "bel-7")); r = K.loese(N, z7); assert.ok(z7.sicherungDefekt.F1 && r.U.E1 < 0.1 && r.U.E2 > 11);
});
// Rat (Code): Die Messwerte, die die Erklärungen der neuen Netzfälle nennen, werden hier festgehalten.
test("Neue Netzfälle: Messwerte der Erklärungen stimmen mit dem Modell", () => {
  const lauf = (nk, id) => {
    const net = K.NETZE[nk], z = fallZustand(net, fallVon(net, id));
    if (!(net.bedienung || []).length) for (const k in z.schalter) z.schalter[k] = true; // Netze ohne Bedienung: S1 ein
    return { r: K.loese(net, z), z };
  };
  let x = lauf("grundstromkreis", "gsk-5"); nah(x.r.U.L3, 2.8, 0.05, "gsk-5 über L3"); nah(x.r.U.L2, 0, 0.05); nah(x.r.U.H1, 9.7, 0.05);
  x = lauf("grundstromkreis", "gsk-3"); assert.ok(x.z.sicherungDefekt.F1, "gsk-3: F1 löst aus");
  x = lauf("relais", "rel-3"); nah(x.r.U.K1K, 3.6, 0.05, "rel-3 über dem Kontakt"); nah(x.r.I.M1, 7.2, 0.1);
  x = lauf("relais", "rel-4"); nah(x.r.U.K1S, 5.6, 0.05, "rel-4 an der Spule"); nah(x.r.U.S1, 7.0, 0.05); assert.ok(!x.z.relaisAn.K1S);
  x = lauf("reihenparallel", "rp-4"); nah(x.r.U.H1, 12.55, 0.05, "rp-4 über H1"); nah(x.r.I.F1, 1.83, 0.02);
  x = lauf("diode", "di-4"); nah(x.r.U.LM1, 11.9, 0.05, "di-4 über LM1");
  x = lauf("ladesystem", "la-4"); nah(Math.abs(x.r.U.LB), 1.76, 0.05, "la-4 über LB"); nah(Math.abs(x.r.I.H1), 0.024, 0.002);
  x = lauf("startsystem", "st-5"); nah(x.r.U.LBM, 2.43, 0.05, "st-5 über LBM"); nah(x.r.U.LMB, 0.04, 0.01);
  x = lauf("fensterheber", "fh-4"); nah(x.r.U.K2B, 12.6, 0.05, "fh-4 über K2 30/87a");
  x = lauf("fensterheber", "fh-1"); nah(x.r.V.U1, 12.6, 0.05, "fh-1 Kl. 86"); nah(x.r.V.V1, 0, 0.05, "fh-1 Kl. 85");
});
test("Verständnisfragen und alle Fälle: Format, Lösung, eindeutige IDs", () => {
  const ids = new Set(), add = id => { assert.ok(!ids.has(id), "doppelt: " + id); ids.add(id); };
  Object.values(K.NETZE).forEach(n => (n.faelle || []).forEach(f => add(f.id)));
  Object.values(K.SIGNAL_FAELLE).flat().forEach(f => add(f.id));
  K.GEN_FAELLE.forEach(f => add(f.id));
  // Schlüssel von VERSTAENDNIS sind Thema-IDs aus THEMEN (UI-Skript); hier aus dem Quelltext gelesen.
  const themaIds = new Set([...html.slice(html.indexOf("var THEMEN = [")).matchAll(/\n  \{\n    id: "([a-z0-9-]+)"/g)].map(m => m[1]));
  assert.ok(themaIds.size > 30, "THEMEN nicht gefunden");
  for (const [thema, liste] of Object.entries(K.VERSTAENDNIS)) {
    assert.ok(themaIds.has(thema), "Thema unbekannt: " + thema);
    for (const f of liste) {
      add(f.id);
      assert.ok(f.setup.ohneLabor && f.fehler === null, f.id + ": ohne Labor");
      if (f.typ === "zahl") pruefeZahlFall(f);
      else {
        assert.ok(f.antworten.some(a => a.id === f.loesung), f.id + ": Lösung fehlt in Antworten");
        assert.equal(new Set(f.antworten.map(a => a.id)).size, f.antworten.length, f.id);
      }
      assert.ok(f.titel && f.symptom && f.erklaerung.length > 40, f.id);
    }
  }
  for (const t of ["blinker", "scheinwerfer", "anhaenger"]) assert.ok(K.SIGNAL_FAELLE[t].length >= 6, t + ": mindestens 6 Fälle");
  // Rat (Didaktik): Die richtige Antwort darf nicht an ihrer Länge erkennbar sein.
  const auswahl = [...Object.values(K.VERSTAENDNIS), ...Object.values(K.SIGNAL_FAELLE)].flat().filter(f => f.antworten);
  let laengste = 0;
  for (const f of auswahl) {
    const L = f.antworten.find(x => x.id === f.loesung).text.length, D = Math.max(...f.antworten.filter(x => x.id !== f.loesung).map(x => x.text.length));
    assert.ok(L <= 1.1 * D, f.id + ": Lösung deutlich länger als jede falsche Antwort (" + L + " zu " + D + ")");
    if (L > D) laengste++;
  }
  assert.ok(laengste / auswahl.length <= 0.35, "Lösung zu oft die längste Antwort: " + laengste + " von " + auswahl.length);
  assert.ok(K.NETZE.beleuchtung.faelle.length + K.VERSTAENDNIS.beleuchtung.length >= 6);
});

/* ---------------- Paket 10: Aufgabentypen ---------------- */
test("Aufgabentypen: Zahl mit Toleranz und Fehlbild, Reihenfolge, Auswahl", () => {
  const z = { typ: "zahl", wert: 55 / 12, einheit: "A", fehlbilder: [{ wert: 55 / 13.2, warum: "x" }] };
  assert.equal(K.fallTyp(z), "zahl");
  assert.ok(K.fallBewerten(z, "4,6").ok, "4,6 A liegt in 2 %");
  assert.ok(K.fallBewerten(z, "4.58").ok);
  const f = K.fallBewerten(z, "4,17");
  assert.ok(!f.ok && f.fehlbild && f.fehlbild.wert === 55 / 13.2, "Fehlbild erkannt");
  assert.ok(!K.fallBewerten(z, "4,4").fehlbild, "4,4 ist kein bekanntes Fehlbild");
  assert.equal(K.fallBewerten(z, "abc").gueltig, false);
  assert.ok(K.fallBewerten(z, "").offen);
  const r = { typ: "reihenfolge", schritte: [{ id: "a" }, { id: "b" }, { id: "c" }] };
  assert.ok(K.fallBewerten(r, "a,b,c").ok); assert.ok(!K.fallBewerten(r, "b,a,c").ok);
  const w = { antworten: [{ id: "x" }, { id: "y" }], loesung: "y" };
  assert.ok(K.fallBewerten(w, "y").ok); assert.ok(!K.fallBewerten(w, "x").ok);
  assert.equal(K.fallStufe({}, true), 1); assert.equal(K.fallStufe({}, false), 2); assert.equal(K.fallStufe({ stufe: 3 }, true), 3);
  const p = K.pruefungAuswerten([{ id: "z", gebiet: "G", loesung: null, fall: z }, { id: "r", gebiet: "G", loesung: null, fall: r }], { z: "4,6", r: "c,b,a" });
  assert.equal(p.richtig, 1); assert.equal(p.offen, 0);
});
test("Messgerät anschließen: Messstelle wird bewertet, nicht der Wert", () => {
  const f = { typ: "anschliessen", ziel: { art: "U", paare: [["N2", "N3"]] } };
  assert.ok(K.anschlussPruefen(f, "U:N2>N3")); assert.ok(K.anschlussPruefen(f, "U:N3>N2"), "Polarität egal");
  assert.ok(!K.anschlussPruefen(f, "U:N2>M")); assert.ok(!K.anschlussPruefen(f, "R:N2>N3"), "falsche Messart");
  const i = { typ: "anschliessen", ziel: { art: "I", elemente: ["K1S", "S1"] } };
  assert.ok(K.fallBewerten(i, "I:S1").ok); assert.ok(!K.fallBewerten(i, "I:L5").ok);
});
test("Praxisaufgaben: Themen, Netzbezüge, Rückmeldungen und Messwerte der Erklärungen", () => {
  const themaIds = new Set([...html.slice(html.indexOf("var THEMEN = [")).matchAll(/\n  \{\n    id: "([a-z0-9-]+)"/g)].map(m => m[1]));
  const inhaltIds = new Set(K.INHALTE.flatMap(d => d.themen.map(t => t.id)));
  for (const [t, liste] of Object.entries(K.AUFGABEN)) {
    if (inhaltIds.has(t)) continue;   // Lerninhalte: eigener Test unten
    assert.ok(themaIds.has(t), "AUFGABEN: Thema unbekannt " + t);
    for (const f of liste) {
      const nk = f.netz || f.plan || (f.protokoll && f.protokoll.netz), net = K.NETZE[nk];
      assert.ok(net, f.id + ": Netz fehlt");
      if (f.typ === "anschliessen") {
        if (f.ziel.art === "U") f.ziel.paare.flat().forEach(k => assert.ok(K.knotenById(net, k), f.id + ": Knoten " + k));
        else f.ziel.elemente.forEach(e => assert.ok(K.elementById(net, e), f.id + ": Element " + e));
      }
      if (f.protokoll) for (const x of f.protokoll.zeilen) x.art === "I" ? assert.ok(K.elementById(net, x.element)) : assert.ok(K.knotenById(net, x.rot) && K.knotenById(net, x.schwarz), f.id);
      if (f.antworten) for (const a of f.antworten) if (a.id !== f.loesung) assert.ok(a.warum && a.warum.length > 15, f.id + ": warum fehlt bei " + a.id);
    }
  }
  const W = id => { const f = Object.values(K.AUFGABEN).flat().find(x => x.id === id); return K.protokollWerte(f.protokoll).map(x => x.wert); };
  let v = W("gsk-p1"); assert.ok(v[0] > 12.5); nah(v[1], 10.9, 0.05); nah(v[2], 1.6, 0.06); assert.ok(v[3] < 0.05);
  v = W("gsk-n1"); nah(v[0], 12.6, 0.02);
  v = W("rel-p1"); assert.ok(v[0] < 0.05); assert.ok(v[1] < 0.1); nah(v[2], 8.7, 0.05); nah(v[3], 3.7, 0.05); nah(v[4], 7.2, 0.05);
  v = W("rel-n1"); nah(v[0], 12.6, 0.02); nah(v[1], 12.6, 0.02);
  v = W("st-p1"); nah(v[1], 2.5, 0.05); nah(v[2], 0.07, 0.01); assert.ok(v[2] < K.FACTS.spannungsfall.startMinusGeh.v); assert.ok(v[1] > K.FACTS.spannungsfall.startPlus.v);
  v = W("bel-p1"); nah(v[0], 12.3, 0.05); assert.ok(Math.abs(v[1]) < 0.01); nah(v[2], 12.3, 0.05); assert.ok(v[3] > 11);
  v = W("bel-n1"); assert.ok(v[0] > 12); assert.ok(Math.abs(v[1]) < 0.01); assert.ok(v[2] > 12);
  // Schaltplanaufgabe kl-s1: In „Start“ ist Kontakt X offen, Kontakt 15 bleibt zu
  const st = K.NETZE.zuendschloss.bedienung[0].stellungen.find(x => x.name === "Start").schalter;
  assert.equal(st.SX, false); assert.equal(st.S15, true);
});

test("Rückmeldung je falscher Antwort: jede falsche Auswahl hat ein warum", () => {
  const alle = [...Object.values(K.VERSTAENDNIS), ...Object.values(K.SIGNAL_FAELLE), ...Object.values(K.AUFGABEN)].flat().filter(f => f.antworten);
  assert.ok(alle.length > 150);
  for (const f of alle) for (const a of f.antworten) {
    if (a.id === f.loesung) { assert.ok(!a.warum, f.id + ": warum bei der richtigen Antwort"); continue; }
    const w = a.warum || (f.warum && f.warum[a.id]);
    assert.ok(w && w.length > 15, f.id + ": warum fehlt bei " + a.id);
  }
  const zahl = [...Object.values(K.VERSTAENDNIS), ...Object.values(K.SIGNAL_FAELLE)].flat().filter(f => f.typ === "zahl");
  assert.ok(zahl.length >= 40, "Rechenfälle mit freier Eingabe: " + zahl.length);
  zahl.forEach(pruefeZahlFall);
});

/* ---------------- Paket 10: geprüfte Lerninhalte der Qualifikationsbereiche ---------------- */
test("Lerninhalte: Form, Quellen, Fachwerte, Fälle und Zuordnung zu den Bereichen", () => {
  const TAGS = new Set(["p", "b", "i", "ul", "ol", "li", "h3", "dl", "dt", "dd", "br", "table", "thead", "tbody", "tr", "th", "td"]);
  const BEREICHE = new Set(K.MEISTER_BEREICHE.map(b => b.id));
  const alteThemen = new Set([...html.slice(html.indexOf("var THEMEN = [")).matchAll(/\n  \{\n    id: "([a-z0-9-]+)"/g)].map(m => m[1]));
  const alleFallIds = new Set([...Object.values(K.VERSTAENDNIS), ...Object.values(K.SIGNAL_FAELLE)].flat().map(f => f.id));
  for (const n of Object.values(K.NETZE)) for (const f of (n.faelle || [])) alleFallIds.add(f.id);
  for (const [t, l] of Object.entries(K.AUFGABEN)) if (!K.INHALTE.some(d => d.themen.some(x => x.id === t))) l.forEach(f => alleFallIds.add(f.id));
  assert.ok(K.INHALTE.length >= 1);
  for (const d of K.INHALTE) {
    assert.ok(BEREICHE.has(d.bereich), "bereich unbekannt " + d.bereich);
    for (const [k, v] of Object.entries(d.quellen)) assert.match(v, /https?:\/\//, d.bereich + ": Quelle ohne URL " + k);
    for (const w of d.werte) {
      const f = K.FACTS["bereich_" + d.bereich][w.key];
      assert.ok(f && f.q === d.quellen[w.q], d.bereich + "." + w.key + ": Fachwert mit Quellentext");
      assert.ok(f.v !== undefined || f.text, w.key + ": Wert oder Text");
      assert.ok(["belegt", "sekundaer", "herstellerabhaengig"].includes(f.s), w.key + ": Status");
      assert.ok(w.zitat && w.zitat.length >= 5, w.key + ": wörtliches Zitat der Fundstelle (Tabellenzeilen können kurz sein)");
    }
    for (const t of d.themen) {
      assert.ok(!alteThemen.has(t.id), t.id + ": Themen-ID schon vergeben");
      const b = t.bereich || d.bereich;
      assert.ok(K.MEISTER_BEREICHE.find(x => x.id === b).themen.includes(t.id), t.id + ": im Bereich " + b + " eingetragen");
      assert.ok(t.quellen.length && t.quellen.every(q => d.quellen[q]), t.id + ": Quellen");
      const hvText = /\bHV\b|Hochvolt/.test([t.funktion, t.aufbau, t.fehler, JSON.stringify(t.faelle)].join(" "));
      assert.ok(!hvText || t.hv === true, t.id + ": behandelt HV, braucht hv: true (Sicherheitshinweis oben)");
      for (const teil of ["funktion", "aufbau", "fehler"]) {
        const h = t[teil];
        assert.ok(h.length > 400, t.id + "." + teil + " zu kurz");
        assert.ok(!/TODO|XXX/.test(h), t.id + "." + teil + ": Platzhalter");
        assert.ok(!/'/.test(h.replace(/class='tab'/g, "")), t.id + "." + teil + ": Apostroph");
        for (const m of h.matchAll(/<\/?([a-zA-Z0-9]+)([^>]*)>/g)) {
          assert.ok(TAGS.has(m[1].toLowerCase()), t.id + "." + teil + ": Tag <" + m[1] + ">");
          assert.ok(!m[2].trim() || m[2].trim() === "class='tab'", t.id + "." + teil + ": Attribut " + m[2]);
        }
      }
      const faelle = K.AUFGABEN[t.id];
      assert.ok(faelle.length >= 8, t.id + ": mindestens 8 Fälle");
      assert.ok(faelle.filter(f => f.stufe === 3).length >= 2, t.id + ": mindestens 2 Meisterfälle");
      assert.ok(faelle.some(f => f.typ === "reihenfolge"), t.id + ": Reihenfolge-Fall");
      for (const f of faelle) {
        assert.ok(!alleFallIds.has(f.id), "Fall-ID doppelt: " + f.id); alleFallIds.add(f.id);
        assert.ok([1, 2, 3].includes(f.stufe) && f.titel && f.symptom && f.erklaerung && f.setup.ohneLabor, f.id + ": Grundfelder");
        if (f.typ === "zahl") pruefeZahlFall(f);
        else if (f.typ === "reihenfolge") {
          assert.ok(f.schritte.length >= 4 && f.schritte.length <= 7, f.id + ": 4–7 Schritte");
          assert.equal(new Set(f.schritte.map(x => x.id)).size, f.schritte.length, f.id + ": Schritt-IDs");
          assert.ok(K.fallBewerten(f, f.schritte.map(x => x.id).join(",")).ok, f.id + ": richtige Reihenfolge wird erkannt");
        } else {
          assert.ok(!f.typ, f.id + ": Auswahlfall ohne typ");
          assert.ok(f.antworten.length >= 3 && f.antworten.some(a => a.id === f.loesung), f.id + ": Lösung in den Antworten");
          assert.equal(new Set(f.antworten.map(a => a.id)).size, f.antworten.length, f.id + ": Antwort-IDs");
          const L = f.antworten.find(x => x.id === f.loesung).text.length, D = Math.max(...f.antworten.filter(x => x.id !== f.loesung).map(x => x.text.length));
          assert.ok(L <= 1.1 * D, f.id + ": Lösung deutlich länger als jede falsche Antwort");
          for (const a of f.antworten) if (a.id !== f.loesung) assert.ok(a.warum && a.warum.length > 15, f.id + ": warum bei " + a.id);
        }
      }
    }
  }
});

test("Xenon/LED: Rechenfälle stimmen mit den Fachwerten überein", () => {
  const X = K.FACTS.bereich_elektrik, fall = id => K.AUFGABEN.xenonled.find(f => f.id === id);
  nah(fall("xl-2").wert, X.d2sLeistung.v / X.d2sSpannung.v);
  nah(fall("xl-8").wert, (X.kennzahlSumme.v - 2 * 30) / 2);   // 30 = Kennzahl im Rechenbeispiel
  assert.ok(fall("xl-2").fehlbilder.some(b => Math.abs(b.wert - X.d2sLeistung.v / X.d3sSpannung.v) < 1e-9), "D3S-Spannung als Fehlbild");
  assert.ok(X.xenonLichtstrom.v > X.reinigung2000.v, "D2S liegt über der 2000-lm-Grenze der Scheinwerferreinigung");
  assert.ok(K.MEISTER_BEREICHE.find(b => b.id === "elektrik").themen.includes("xenonled"));
});

/** Objekt aus dem VM-Kontext in ein normales Objekt umwandeln (für deepEqual) */
const j = (x) => JSON.parse(JSON.stringify(x));

test("Paket M8: Lernergebnisse, Zeiten und Themen-Zuordnung der Module 2 und 3", () => {
  assert.equal(K.LE_2A.length, 5); assert.equal(K.LE_2B.length, 28);
  [K.LE_2A, K.LE_2B].forEach((les) => les.forEach((x, i) => { assert.equal(x.nr, i + 1); assert.ok(x.text.length > 30 && !/[,;.]$|\sund$/.test(x.text), "LE " + x.nr + ": Text ohne Satzrest"); }));
  const bekannt = new Set(K.MEISTER_BEREICHE.flatMap((b) => b.themen));
  [...K.LE_2A, ...K.LE_2B].forEach((x) => { assert.ok(x.themen.length, "LE " + x.nr + " ohne Thema"); x.themen.forEach((t) => assert.ok(bekannt.has(t), "LE " + x.nr + ": Thema " + t + " unbekannt")); });
  // Zeiten und Anzahlen kommen aus FACTS.meister (MPO §§ 10, 11, 13–16)
  assert.deepEqual(j(K.meisterZeit("m2a")), { minuten: 20, ende: 30, leAuswahl: null, wahl: 0, wahlAuswahl: null });
  assert.deepEqual(j(K.meisterZeit("m2b")), { minuten: 45, ende: 60, leAuswahl: [10, 18], wahl: 0, wahlAuswahl: null });
  assert.deepEqual([["m3ft", 120, 140], ["m3pz", 120, 140], ["m3fk", 60, 90], ["m3sk", 45, 60]].map(([k]) => { const z = K.meisterZeit(k); return [k, z.minuten, z.ende]; }),
    [["m3ft", 120, 140], ["m3pz", 120, 140], ["m3fk", 60, 90], ["m3sk", 45, 60]]);
  assert.equal(K.PROBE.m3ft.le.length, 12); assert.equal(K.PROBE.m3ft.wahl.length, 6); assert.equal(K.meisterZeit("m3ft").wahl, 3);
  // Kriterien: jedes Fachgespräch-Kriterium hat eine Leitfrage
  Object.values(K.FACHGESPRAECH).forEach((f) => f.kriterien.forEach((k) => assert.ok(K.FG_LEITFRAGEN[k], f.key + ": Leitfrage für " + k)));
  assert.equal(K.FACHGESPRAECH.m2a.kriterien.length, 3); assert.equal(K.FACHGESPRAECH.m2b.kriterien.length, 5);
  // Probeprüfung Fachkalkulation: jedes Lernergebnis hat Rechenfälle in seinen Themen
  K.probeLEs("m3fk", 1).forEach((le) => {
    const zahl = le.themen.flatMap((t) => (K.AUFGABEN[t] || []).filter((f) => f.typ === "zahl"));
    assert.ok(zahl.length >= K.PROBE.m3fk.jeLE, le.ref + ": nur " + zahl.length + " Rechenfälle");
  });
});

test("Paket M8: Lernergebnisse ziehen, Fälle ohne Doppel, Selbsteinschätzung", () => {
  const a = K.probeLEs("m3ft", 42), b = K.probeLEs("m3ft", 42);
  assert.equal(a.length, 15); assert.equal(a.filter((x) => x.wahl).length, 3); assert.deepEqual(j(a), j(b));
  assert.equal(new Set(a.map((x) => x.id)).size, 15);
  const wahlen = new Set(); for (let s = 0; s < 40; s++) wahlen.add(K.probeLEs("m3ft", s).filter((x) => x.wahl).map((x) => x.ref).join("|"));
  assert.ok(wahlen.size > 3, "Wahl-Lernergebnisse wechseln mit dem Seed");
  assert.equal(K.probeLEs("m3pz", 1).length, 1);
  // überlappende Gruppen: kein Fall doppelt, höchstens jeLE je Gruppe
  const z = K.probeZiehen([{ id: "a", ids: ["1", "2", "3"] }, { id: "b", ids: ["2", "3", "4"] }, { id: "c", ids: ["1"] }], 2, 9);
  const ids = z.map((x) => x.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(z.filter((x) => x.gebiet === "a").length === 2 && z.filter((x) => x.gebiet === "b").length >= 1 && z.filter((x) => x.gebiet === "b").length <= 2);
  assert.ok(z.filter((x) => x.gebiet === "c").length <= 1);
  // Fachgespräch: Teil A alle, Teil B 10 bis 18, sortiert, ohne Doppel
  assert.deepEqual(j(K.fachgespraechZiehen("m2a", 3, 1)), [1, 2, 3, 4, 5]);
  assert.equal(K.fachgespraechZiehen("m2b", 5, 1).length, 10);
  assert.equal(K.fachgespraechZiehen("m2b", 30, 1).length, 18);
  const le = K.fachgespraechZiehen("m2b", 14, 3);
  assert.equal(le.length, 14); assert.equal(new Set(le).size, 14); assert.deepEqual([...le], [...le].sort((x, y) => x - y));
  const r = K.fachgespraechAuswerten("m2a", [1, 2, 3], { 1: { "kundengerechte Kommunikation": 2 }, 2: { "kundengerechte Kommunikation": 0 } });
  assert.deepEqual(j(r["kundengerechte Kommunikation"]), { n: 3, sicher: 1, teilweise: 0, unsicher: 1, offen: 1 });
  assert.deepEqual(j(r["fachliche Kompetenz und Richtigkeit"]), { n: 3, sicher: 0, teilweise: 0, unsicher: 0, offen: 3 }, "nicht bewertet = offen, nicht unsicher");
});

test("Paket M9: Meisterarbeit – Lernergebnisse nach §§ 7, 8, Wahl 4 bis 7, Zeitplan", () => {
  const MA = K.MEISTERARBEIT;
  // Zeiten aus FACTS.meister (§ 7 Abs. 3: 8 h / 9 h; § 8 Abs. 4: 16 h / 17 h; § 8 Abs. 2: 4 bis 7)
  assert.deepEqual(j(K.meisterZeit("m1b1")), { minuten: 480, ende: 540, leAuswahl: null, wahl: 0, wahlAuswahl: null });
  assert.deepEqual(j(K.meisterZeit("m1b2")), { minuten: 960, ende: 1020, leAuswahl: null, wahl: 0, wahlAuswahl: [4, 7] });
  assert.equal(MA.m1b1.le.length, 2); assert.equal(MA.m1b2.le.length, 10); assert.equal(MA.m1b2.wahl.length, 10);
  assert.equal(MA.m1b1.kriterien.length, 6);
  MA.m1b2.kriterien.forEach((k) => assert.ok(K.MA_LEITFRAGEN[k], "Leitfrage für " + k));
  // Bezug auf § 11 Abs. 3: jede Nummer nur einmal, Abs. 1 und Abs. 2 überschneiden sich nicht
  const bs = [...MA.m1b2.le, ...MA.m1b2.wahl].map((x) => x.b);
  assert.equal(new Set(bs).size, 20);
  // § 8 Abs. 2 Z 7 weicht im Wortlaut von § 11 Abs. 3 Z 17 ab („sowie“ statt „/“)
  const z7 = K.meisterarbeitLEs("m1b2", 7, 1).concat(K.meisterarbeitLEs("m1b2", 7, 2), K.meisterarbeitLEs("m1b2", 7, 3), K.meisterarbeitLEs("m1b2", 7, 4))
    .find((x) => x.ref === "§ 8 Abs. 2 Z 7");
  if (z7) { assert.match(z7.text, /prüfen sowie einfache Reparaturen/); assert.doesNotMatch(z7.text, /\//); }
  assert.match(K.LE_2B[16].text, / \/ einfache/);
  // Ziehen: Pflicht immer, Wahl auf 4 bis 7 begrenzt, gleicher Seed = gleiches Ergebnis, Reihenfolge der Verordnung
  for (const [n, soll] of [[0, 4], [4, 4], [6, 6], [7, 7], [12, 7]]) {
    const les = K.meisterarbeitLEs("m1b2", n, 5);
    assert.equal(les.length, 10 + soll, "Wahl " + n);
    assert.equal(les.filter((x) => x.wahl).length, soll);
    assert.equal(new Set(les.map((x) => x.id)).size, les.length);
  }
  const a = K.meisterarbeitLEs("m1b2", 5, 77);
  assert.deepEqual(j(a), j(K.meisterarbeitLEs("m1b2", 5, 77)));
  assert.deepEqual([...a.slice(0, 10).map((x) => x.ref)], [...MA.m1b2.le.map((x) => "§ 8 " + x.ref)]);
  const wahlRefs = MA.m1b2.wahl.map((x) => "§ 8 " + x.ref), gezogen = a.filter((x) => x.wahl).map((x) => wahlRefs.indexOf(x.ref));
  assert.deepEqual([...gezogen], [...gezogen].sort((x, y) => x - y), "Wahl in der Reihenfolge der Verordnung");
  const varianten = new Set(); for (let s = 0; s < 30; s++) varianten.add(K.meisterarbeitLEs("m1b2", 4, s).filter((x) => x.wahl).map((x) => x.ref).join("|"));
  assert.ok(varianten.size > 5);
  assert.equal(K.meisterarbeitLEs("m1b1", 7, 1).length, 2, "§ 7 hat keine Wahl-Lernergebnisse");
  // Themen jedes Lernergebnisses existieren
  const bekannt = new Set(K.MEISTER_BEREICHE.flatMap((b) => b.themen));
  K.meisterarbeitLEs("m1b2", 7, 9).forEach((le) => le.themen.forEach((t) => assert.ok(bekannt.has(t), le.ref + ": " + t)));
  // Zeitplan
  const les = K.meisterarbeitLEs("m1b1", 0, 1), [x, y] = les.map((l) => l.id);
  assert.equal(K.zeitplanPruefen("m1b1", les, {}).status, "unvollstaendig");
  assert.deepEqual(j(K.zeitplanPruefen("m1b1", les, { [x]: 240, [y]: 200 })), { summe: 440, offen: 0, geplant: 480, ende: 540, reserve: 40, status: "passt" });
  assert.equal(K.zeitplanPruefen("m1b1", les, { [x]: 300, [y]: 200 }).status, "ueberPlan");
  assert.equal(K.zeitplanPruefen("m1b1", les, { [x]: 300, [y]: 300 }).status, "ueberEnde");
  assert.equal(K.zeitplanPruefen("m1b1", les, { [x]: -5, [y]: NaN }).offen, 2, "ungültige Minuten zählen als offen");
  // Grenzen: genau 480 min passt, genau 540 min ist knapp (Ende erreicht, nicht überschritten), 541 min zu lang
  assert.equal(K.zeitplanPruefen("m1b1", les, { [x]: 240, [y]: 240 }).status, "passt");
  assert.equal(K.zeitplanPruefen("m1b1", les, { [x]: 270, [y]: 270 }).status, "ueberPlan");
  assert.equal(K.zeitplanPruefen("m1b1", les, { [x]: 270, [y]: 271 }).status, "ueberEnde");
  assert.equal(K.zeitplanPruefen("m1b1", les, { [x]: 600 }).status, "ueberEnde", "zu lang, auch wenn ein Auftrag noch offen ist");
  assert.equal(K.zeitplanPruefen("m1b1", les, { [x]: 600 }).offen, 1);
  // Selbsteinschätzung: gleiche Auswertung wie beim Fachgespräch
  const r = K.selbstAuswerten(["A", "B"], ["x", "y"], { x: { A: 2, B: 1 }, y: { A: 0 } });
  assert.deepEqual(j(r), { A: { n: 2, sicher: 1, teilweise: 0, unsicher: 1, offen: 0 }, B: { n: 2, sicher: 0, teilweise: 1, unsicher: 0, offen: 1 } });
  // Arbeitskarte: eindeutige Schlüssel, Bezug angegeben
  assert.equal(new Set(K.MA_ARBEITSKARTE.map((f) => f.key)).size, K.MA_ARBEITSKARTE.length);
  K.MA_ARBEITSKARTE.forEach((f) => assert.ok(f.bezug && f.hinweis && f.titel));
});

test("Paket M10: Lange Prüfungsfälle – Belege lösen auf, Rechenwerte stimmen, Auswertung", () => {
  const L = K.LANGFAELLE, F = K.FACTS;
  assert.equal(L.length, 5);
  assert.equal(new Set(L.map((l) => l.id)).size, L.length);
  const themen = new Set(K.MEISTER_BEREICHE.flatMap((b) => b.themen));
  const fallIds = new Set(Object.values(K.AUFGABEN).flatMap((a) => a.map((f) => f.id)));
  const schrittIds = new Set();
  for (const l of L) {
    assert.ok(["m3ft", "m3pz", "m3fk", "m3sk"].includes(l.gegenstand), l.id);
    l.themen.forEach((t) => assert.ok(themen.has(t), l.id + ": Thema " + t));
    assert.ok(l.schritte.length >= 4 && l.schritte.length <= 7, l.id);
    if (l.hv) assert.match(l.ausgangslage, /Qualifikation/);
    for (const f of l.schritte) {
      assert.ok(!schrittIds.has(f.id) && !fallIds.has(f.id), "Schritt-ID eindeutig: " + f.id);
      schrittIds.add(f.id);
      assert.equal(f.setup.ohneLabor, true); assert.notEqual(f.typ, "auswahl");
      K.langfallBelege(f).forEach((b) => assert.ok(b.e, f.id + ": Beleg " + b.key));
      if (f.antworten) {
        const r = f.antworten.find((x) => x.id === f.loesung);
        assert.ok(r, f.id + ": Lösung unter den Antworten");
        f.antworten.filter((x) => x.id !== f.loesung).forEach((x) => assert.ok(x.warum, f.id + ": warum zu " + x.id));
      }
    }
  }
  // Rechenwerte unabhängig aus FACTS und Modellen nachrechnen
  const wert = (id) => L.flatMap((l) => l.schritte).find((f) => f.id === id).wert;
  const ust = 1 + F.bereich_service.ust.v / 100;
  assert.ok(Math.abs(wert("lf-ru-2") - 0.180 * 3 * 24) < 1e-9, "Ruhestrom 180 mA · 72 h");
  assert.ok(Math.abs(wert("lf-ru-5") - (1.5 * 110 + 40 * 1.3) * ust) < 1e-9, "KV Alarmanlage");
  assert.ok(Math.abs(wert("lf-br-1") - 2550 / 3400 * 100) < 1e-9);
  assert.ok(wert("lf-br-1") < F.bereich_fahrwerk.lrLM.v, "75 % liegt unter dem Wert für den leichten Mangel");
  assert.ok(Math.abs(wert("lf-br-3") - (2550 + 3400 + 1250 + 1300) / (1600 * F.bereich_fahrwerk.g.v) * 100) < 1e-9, "Abbremsung");
  assert.ok(Math.abs(wert("lf-ts-2") - (3200 + 18 * 120 + 1150) * ust) < 1e-9);
  assert.equal(wert("lf-ts-5"), 3000 - 500);
  assert.ok(Math.abs(wert("lf-pf-5") - (900 * 1.3 + 2.5 * 120) * ust) < 1e-9);
  assert.ok(Math.abs(wert("lf-ld-1") - K.cpStrom(21.7).a) < 1e-9, "Tastgrad 21,7 % → Strom aus dem CP-Modell");
  assert.ok(Math.abs(wert("lf-ld-2") - K.acLeistung(13, 3) / 1000) < 1e-9, "Ladeleistung dreiphasig aus dem CP-Modell");
  // Auswertung: aus den Antworten neu berechnet, fehlende Schritte offen
  const lf = L.find((l) => l.id === "lf-ruhestrom"), s = lf.schritte;
  const r = K.langfallAuswerten(lf, { [s[0].id]: s[0].loesung, [s[1].id]: "12,96", [s[2].id]: s[2].antworten.find((x) => x.id !== s[2].loesung).id });
  assert.deepEqual([r.n, r.richtig, r.offen], [s.length, 2, s.length - 3]);
  assert.equal(r.phasen.reduce((x, p) => x + p.n, 0), s.length);
  assert.equal(K.langfallAuswerten(lf, {}).offen, s.length);
  // Nur Text-Antworten zu eigenen Schritten zählen; fremde IDs und andere Typen bleiben offen
  const r2 = K.langfallAuswerten(lf, { [s[0].id]: 5, [s[1].id]: null, [s[2].id]: "", fremd: "a", [s[3].id]: s[3].loesung });
  assert.deepEqual([r2.richtig, r2.offen], [1, s.length - 1]);
  assert.deepEqual(r2.phasen.map((p) => p.richtig), lf.schritte.map((f, k) => (k === 3 ? 1 : 0)).reduce((a, v, k) => {
    const i = r2.phasen.findIndex((p) => p.phase === lf.schritte[k].phase); a[i] += v; return a; }, r2.phasen.map(() => 0)), "richtig je Phase");
  const alle = Object.fromEntries(s.map((f) => [f.id, f.typ === "zahl" ? String(f.wert).replace(".", ",") : f.loesung]));
  assert.deepEqual([K.langfallAuswerten(lf, alle).richtig, K.langfallAuswerten(lf, alle).offen], [s.length, 0], "alle Lösungen richtig");
  // Bremsenfall: Bezugsmasse und Anmerkung „keine Hochrechnung“ (PBStV Anlage 6 Pos. 1.2.2) sind belegt
  const br3 = L.flatMap((l) => l.schritte).find((f) => f.id === "lf-br-3");
  ["bereich_fahrwerk.zBezug", "bereich_fahrwerk.zOhneHochrechnung"].forEach((k) => assert.ok(br3.belege.includes(k), "lf-br-3 belegt " + k));
  assert.match(F.bereich_fahrwerk.zOhneHochrechnung.zitat, /M1, N1, O1 und O2/);
  // Partikelfilter: Verbot nach § 33 Abs. 6a KFG als Beleg dort, wo es in Antwort oder Erklärung steht
  for (const f of L.flatMap((l) => l.schritte)) {
    const txt = f.erklaerung + " " + (f.antworten || []).map((x) => x.text + " " + (x.warum || "")).join(" ");
    if (/§ 33 Abs\. 6a/.test(txt)) assert.ok(f.belege.includes("bereich_motor.ma33Entfernen"), f.id + ": § 33 Abs. 6a belegt");
  }
});

test("Paket M8: Zeichenaufgaben – Prüfpunkte nach § 14 Abs. 2, Zahlen aus FACTS", () => {
  const krit = K.PROBE.m3pz.kriterien, F = K.FACTS;
  assert.ok(K.ZEICHENAUFGABEN.length >= 2);
  for (const z of K.ZEICHENAUFGABEN) {
    assert.equal(new Set(K.ZEICHENAUFGABEN.map((x) => x.id)).size, K.ZEICHENAUFGABEN.length);
    z.pruefpunkte.forEach((p) => assert.ok(krit.includes(p.k), z.id + ": Kriterium " + p.k));
    krit.forEach((k) => assert.ok(z.pruefpunkte.some((p) => p.k === k), z.id + ": kein Prüfpunkt für " + k));
    assert.ok(z.themen.includes("ka-planskizze"));
  }
  // Grenzwerte im Prüfpunkt stammen aus den belegten Fachwerten (KDV § 11 Abs. 1)
  const w = Object.fromEntries(F.bereich_karosserie ? Object.entries(F.bereich_karosserie) : []);
  const txt = K.ZEICHENAUFGABEN[0].pruefpunkte.map((p) => p.text).join(" ");
  assert.ok(w.kdv11Candela && w.kennzahlSumme, "Fachwerte kdv11Candela/kennzahlSumme vorhanden");
  assert.ok(txt.includes(String(w.kdv11Candela.v).replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " cd"), "Lichtstärke wie in FACTS");
  assert.ok(txt.includes("höchstens " + w.kennzahlSumme.v), "Kennzahlsumme wie in FACTS");
  // Rechenbeispiel der Aufgabe passt zum Fall ka-p-4 (55 W, 12 V)
  assert.match(K.ZEICHENAUFGABEN[0].aufgabe, /Rechenbeispiel/);
});

test("Paket M8: Wo misst du als Nächstes? – Werte aus dem Modell, Beweis, Halbierung, Bewertung", () => {
  const faelle = Object.values(K.AUFGABEN).flat().filter((f) => f.typ === "naechste");
  assert.ok(faelle.length >= 3);
  for (const f of faelle) {
    const hoch = (id) => K.naechsteWert(f, id).wert > 1, punkte = f.messpunkte.map((m) => m.id);
    // Beweis: Punkt vor der Fehlerstelle hat Spannung, Punkt dahinter 0 V (bei einem Beweispunkt ist Batterie-Minus der zweite)
    assert.ok(hoch(f.beweis[0]), f.id + ": erster Beweispunkt muss Spannung haben");
    if (f.beweis[1]) assert.ok(!hoch(f.beweis[1]), f.id + ": zweiter Beweispunkt 0 V");
    // Unterbrechung: alle Punkte vor der Fehlerstelle hoch, danach 0 V (monoton entlang der Messpunktreihe)
    const w = punkte.map(hoch), grenze = w.indexOf(false) < 0 ? w.length : w.indexOf(false);
    assert.ok(w.every((x, i) => x === i < grenze), f.id + ": Spannungsverlauf monoton");
    // Halbierungsmethode findet die Grenze in höchstens maxMessungen; maxMessungen = ⌈log2(Abschnitte)⌉
    let lo = 0, hi = punkte.length, n = 0;
    while (lo < hi) { const m = Math.floor((lo + hi) / 2); n++; if (w[m]) lo = m + 1; else hi = m; }
    assert.equal(lo, grenze); assert.ok(n <= f.maxMessungen, f.id + ": Halbierung braucht " + n);
    assert.equal(f.maxMessungen, Math.ceil(Math.log2(punkte.length + 1)), f.id + ": maxMessungen = Halbierung im ungünstigsten Fall");
    f.antworten.forEach((o) => { if (o.id !== f.loesung) assert.ok(o.warum, f.id + ": warum für " + o.id); });
    // Bewertung
    const bew = (mess, b) => K.fallBewerten(f, "m:" + mess.join(",") + "|b:" + b);
    assert.ok(bew(f.beweis, f.loesung).ok, f.id + ": Beweis + richtiger Befund");
    assert.equal(bew([], f.loesung).ok, false, f.id + ": geraten ohne Messung zählt nicht");
    assert.equal(bew(punkte, f.loesung).ok, punkte.length <= f.maxMessungen, f.id + ": alle Punkte messen ist zu viel");
    assert.equal(bew(f.beweis, f.antworten.find((o) => o.id !== f.loesung).id).ok, false);
    assert.equal(K.fallBewerten(f, "m:" + f.beweis.join(",") + "|b:").offen, true, "ohne Befund offen");
  }
});

test("P13: Vorladung des Zwischenkreises (RC mit Leckpfad)", () => {
  // Rechenbeispiel 400 V, 50 Ω, 1000 µF: τ = 50 ms, Spitzenstrom 8 A, nach 5 τ 99,3 % (FACTS.kondensator.laden5)
  const v0 = K.vorladung(400, 50, 1000e-6, Infinity, 0);
  nah(v0.tau, 0.05); nah(v0.iSpitze, 8); nah(v0.u, 0); nah(v0.i, 8); nah(v0.uEnd, 400);
  assert.ok(Math.abs(K.vorladung(400, 50, 1000e-6, Infinity, 0.25).anteil * 100 - K.FACTS.kondensator.laden5.v) < 0.05);
  // gleicher Verlauf wie rcLaden ohne Leckpfad
  nah(K.vorladung(400, 50, 1000e-6, Infinity, 0.03).u, K.rcLaden(400, 50, 1000e-6, 0.03).u);
  // Schwelle 95 %: t = −τ · ln(0,05)
  nah(K.vorladeZeit(400, 50, 1000e-6, Infinity, 0.95), -0.05 * Math.log(0.05));
  // Leckpfad 500 Ω: Endspannung 400 · 500/550 = 363,6 V < 380 V (95 %) → Schwelle nie erreicht; τ = (50 ∥ 500) · C
  const v1 = K.vorladung(400, 50, 1000e-6, 500, 1e9);
  nah(v1.uEnd, 400 * 500 / 550); nah(v1.u, v1.uEnd); nah(v1.tau, 50 * 500 / 550 * 1e-3);
  nah(v1.i, (400 - v1.uEnd) / 50, 1e-6, "Dauerstrom durch den Leckpfad");
  assert.equal(K.vorladeZeit(400, 50, 1000e-6, 500, 0.95), Infinity);
  // Leckpfad 1 kΩ: 380,95 V liegt knapp über der Schwelle – erreicht, aber spät
  assert.ok(K.vorladeZeit(400, 50, 1000e-6, 1000, 0.95) > 5 * 0.05 * 1000 / 1050);
  // Leckpfad 5 kΩ: 396 V ≥ 380 V → Schwelle wird erreicht, aber später als ohne Leck
  assert.ok(K.vorladeZeit(400, 50, 1000e-6, 5000, 0.95) > K.vorladeZeit(400, 50, 1000e-6, Infinity, 0.95));
  // Fachwerte mit Quelle, Reihenfolge herstellerabhängig
  assert.equal(K.FACTS.hv.vorladeZweck.s, "belegt"); assert.match(K.FACTS.hv.vorladeZweck.q, /SLVAFB0/);
  assert.equal(K.FACTS.hv.vorladeBeispiel.s, "herstellerabhaengig");
});

test("P13: Ladesignal Control Pilot, Tastgrad und Kabelkodierung", () => {
  // Nennpegel aus FACTS.hv.cpZustaende: mit Diode (Rechenbeispiel 0,7 V) trifft der Spannungsteiler 9 / 6 / 3 V auf 0,1 V
  for (const [fz, soll] of [["A", 12], ["B", 9], ["C", 6], ["D", 3]]) {
    const p = K.cpPegel(fz, true, false);
    assert.ok(Math.abs(p.hoch - soll) < 0.1, fz + ": " + p.hoch);
    nah(p.tief, -12, 1e-9, fz + " unterer Pegel bleibt −12 V (Diode sperrt)");
  }
  // 882 Ω = 2,74 kΩ ∥ 1,3 kΩ (TI)
  assert.ok(Math.abs(2740 * 1300 / (2740 + 1300) - K.CP_MODELL.rFahrzeug.C) < 1);
  // Diode fehlt: unterer Pegel nicht mehr −12 V; Kurzschluss CP–PE: 0 V (Zustand E)
  const ohne = K.cpPegel("B", false, false);
  nah(ohne.tief, -12 * 2740 / 3740); assert.ok(ohne.tief > -12);
  const kurz = K.cpPegel("C", true, true); assert.equal(kurz.hoch, 0); assert.equal(kurz.tief, 0);
  // Tastgrad-Tabelle (FACTS.hv.cpTastgrad, Beckhoff): Grenzen und Beispiel 25 A ↔ 41,7 %
  assert.equal(K.cpStrom(2).art, "ungueltig"); assert.equal(K.cpStrom(5).art, "digital"); assert.equal(K.cpStrom(7).art, "digital");
  assert.equal(K.cpStrom(7.5).art, "ungueltig"); nah(K.cpStrom(8).a, 6); nah(K.cpStrom(9.9).a, 6);
  nah(K.cpStrom(10).a, 6); nah(K.cpStrom(25).a, 15); nah(K.cpStrom(50).a, 30); nah(K.cpStrom(85).a, 51);
  nah(K.cpStrom(90).a, 65); nah(K.cpStrom(96).a, 80); nah(K.cpStrom(97).a, 80); assert.equal(K.cpStrom(98).art, "ungueltig");
  nah(K.cpStrom(25 / 0.6).a, 25);
  // Übergang 85 %: Die Tabelle springt von 51 A (85 % · 0,6 A) auf über 52,5 A ((85 − 64) · 2,5 A); stetig bei 96 %
  nah(K.cpStrom(85.0001).a, 52.5, 1e-3); nah(K.cpStrom(96.0001).a, 80, 1e-9);
  // Kabelkodierung (FACTS.hv.ppKodierung)
  assert.equal(K.ppStrom(1500), 13); assert.equal(K.ppStrom(680), 20); assert.equal(K.ppStrom(220), 32); assert.equal(K.ppStrom(100), 63);
  assert.equal(K.ppStrom(0), null); assert.equal(K.ppStrom(470), null);
  // Rechenbeispiel Ladeleistung 16 A: 3,68 kW einphasig, 11,09 kW dreiphasig (230/400 V, FACTS.hv.netzNenn)
  nah(K.acLeistung(16, 1), 3680); nah(K.acLeistung(16, 3), Math.sqrt(3) * 400 * 16);
  assert.equal(K.FACTS.hv.netzNenn.text, "230/400 V"); assert.equal(K.FACTS.hv.netzNenn.s, "belegt");
  for (const k of ["cpSignal", "cpZustaende", "cpWiderstaende", "cpDiode", "cpTastgrad", "ppKodierung"]) assert.equal(K.FACTS.hv[k].s, "sekundaer", k);
});

test("Paket P17: strenge Probeprüfung – Vorrang, offene Aufgaben, App-Maßstab; Ampel für Meine Prüfung", () => {
  // Vorrang: zuerst die Vorrang-Fälle, die übrigen nur zum Auffüllen
  for (let s = 0; s < 20; s++) {
    const z = K.probeZiehen([{ id: "a", ids: ["1", "2", "3", "4"], vorrang: ["3", "4"] }], 2, s);
    assert.deepEqual([...z.map((x) => x.id)].sort(), ["3", "4"]);
    const y = K.probeZiehen([{ id: "a", ids: ["1", "2", "3"], vorrang: ["3"] }], 2, s);
    assert.ok(y.some((x) => x.id === "3") && y.length === 2);
  }
  // ohne Vorrang unverändert (gleicher Seed, gleiches Ergebnis wie bisher)
  assert.deepEqual(j(K.probeZiehen([{ id: "a", ids: ["1", "2", "3"] }], 2, 7)), j(K.probeZiehen([{ id: "a", ids: ["1", "2", "3"] }], 2, 7)));
  // offene Aufgaben: nur aus den Themen, Stufe 3 zuerst, ohne Doppel, je Thema zuerst eine
  const th = [...new Set(K.OFFEN.map((o) => o.thema))];
  assert.ok(th.length >= 2);
  const o = K.offenZiehen(th, 3, 5);
  assert.equal(o.length, 3); assert.equal(new Set(o).size, 3);
  const thO = o.map((id) => K.OFFEN.find((x) => x.id === id).thema);
  assert.equal(new Set(thO).size, Math.min(3, th.length), "verschiedene Themen zuerst");
  const drei = K.OFFEN.filter((x) => x.thema === th[0] && x.stufe === 3).length;
  if (drei) assert.equal(K.OFFEN.find((x) => x.id === K.offenZiehen([th[0]], 1, 1)[0]).stufe, 3);
  assert.deepEqual(j(K.offenZiehen(["gibtsnicht"], 2, 1)), []);
  assert.deepEqual(j(K.offenZiehen(th, 2, 9)), j(K.offenZiehen(th, 2, 9)));
  // App-Maßstab streng
  const r = (geb, offen) => ({ offen: offen || 0, gebiete: geb });
  assert.equal(K.strengBewerten(r({ a: { n: 3, richtig: 2 } }), []).erreicht, true, "genau zwei Drittel reicht");
  assert.equal(K.strengBewerten(r({ a: { n: 3, richtig: 1 } }), []).erreicht, false);
  assert.equal(K.strengBewerten(r({ a: { n: 3, richtig: 3 } }, 1), []).erreicht, false, "unbeantwortet = nicht erreicht");
  assert.equal(K.strengBewerten(r({ a: { n: 2, richtig: 2 } }), [null]).erreicht, null, "offene Aufgabe noch nicht bewertet");
  assert.equal(K.strengBewerten(r({ a: { n: 2, richtig: 2 } }), [{ n: 6, erfuellt: 4 }]).erreicht, true);
  assert.equal(K.strengBewerten(r({ a: { n: 2, richtig: 2 } }), [{ n: 6, erfuellt: 3 }]).erreicht, false);
  assert.equal(K.strengBewerten(r({ a: { n: 2, richtig: 1 } }), [null]).erreicht, false, "schon ohne offene Aufgabe verfehlt");
  assert.equal(K.PROBE_STRENG.offen.m3fk, 0);
  // Stand und Ampel
  const st = { a: { letztesErgebnis: true }, b: { letztesErgebnis: false }, c: { letztesErgebnis: null } };
  assert.deepEqual(j(K.standVon(["a", "b", "c", "d"], st)), { n: 4, bearbeitet: 2, geloest: 1, anteil: 0.25 });
  assert.equal(K.ampel(K.standVon(["a", "b", "c", "d"], st)), "rot");
  assert.equal(K.ampel(K.standVon(["c", "d"], st)), "grau");
  assert.equal(K.ampel(K.standVon([], st)), "grau");
  assert.equal(K.ampel({ n: 5, bearbeitet: 5, geloest: 4, anteil: 0.8 }), "gruen");
  assert.equal(K.ampel({ n: 2, bearbeitet: 1, geloest: 1, anteil: 0.5 }), "gelb");
});

test("Paket P18: Lernplan bis zum Termin, Datumsprüfung, Suche", () => {
  assert.equal(K.datumTag("2026-02-30"), null, "ungültiges Datum");
  assert.equal(K.datumTag("7.12.2026"), null);
  assert.equal(K.datumTag(null), null);
  assert.equal(K.datumTag("2026-12-08") - K.datumTag("2026-12-07"), 1);
  assert.equal(K.datumTag("2027-03-01") - K.datumTag("2027-02-28"), 1, "kein Schaltjahr 2027");
  assert.equal(K.lernplan("2026-12-07", "kaputt", 10), null);
  // 37 Tage: 30 Lerntage, 7 Tage Reserve; 95 offene Fälle -> 4 je Tag (aufgerundet)
  assert.deepEqual(j(K.lernplan("2026-12-07", "2027-01-13", 95)), { tage: 37, lernTage: 30, proTag: 4, phase: "lernen" });
  assert.deepEqual(j(K.lernplan("2026-12-07", "2026-12-12", 10)), { tage: 5, lernTage: 5, proTag: 2, phase: "schluss" });
  assert.deepEqual(j(K.lernplan("2026-12-07", "2026-12-14", 0)), { tage: 7, lernTage: 7, proTag: 0, phase: "schluss" });
  assert.equal(K.lernplan("2026-12-07", "2026-12-15", 3).phase, "lernen");
  assert.equal(K.lernplan("2026-12-07", "2026-12-15", 3).lernTage, 1);
  assert.equal(K.lernplan("2026-12-07", "2026-12-07", 3).phase, "heute");
  assert.equal(K.lernplan("2026-12-07", "2026-12-01", 3).phase, "vorbei");
  assert.equal(K.lernplan("2026-12-07", "2027-01-13", -5).proTag, 0);
  // Suche
  assert.ok(K.suchTreffer("d-wert", "Der D-Wert der Kupplung"));
  assert.ok(K.suchTreffer("kupplung wert", "Der D-Wert der Kupplung"), "alle Wörter, beliebige Reihenfolge");
  assert.ok(!K.suchTreffer("kupplung bremse", "Der D-Wert der Kupplung"));
  assert.ok(K.suchTreffer("Thermo", "Ther­mostat <b>prüfen</b>"), "weiches Trennzeichen und HTML");
  assert.ok(!K.suchTreffer("b", "b"), "zu kurz");
  assert.ok(!K.suchTreffer("", "x"));
});

test("Paket P18: Modul 1 A – Lernergebnisse, Kriterien und Zeiten nach § 5", () => {
  const ma = K.MEISTERARBEIT.m1a;
  assert.deepEqual(j(K.meisterZeit("m1a")), { minuten: 210, ende: 240, leAuswahl: null, wahl: 0, wahlAuswahl: null });   // § 5 Abs. 4: 3,5 h / 4 h
  assert.equal(ma.para, "§ 5"); assert.equal(ma.kriterien.length, 4);
  assert.deepEqual([...ma.kriterien], ["fachliche Richtigkeit", "Funktions- und Verwendungstauglichkeit", "Genauigkeit",
    "Sauberkeit und Ordnung am Arbeitsplatz sowie fachgerechte Verwendung von Werkzeugen und Maschinen"]);
  ma.kriterien.forEach((k) => assert.ok(K.MA_LEITFRAGEN[k], "Leitfrage für " + k));
  const les = K.meisterarbeitLEs("m1a", 5, 1);
  assert.equal(les.length, 3, "keine Wahl-Lernergebnisse");
  assert.deepEqual([...les.map((x) => x.ref)], ["§ 5 Abs. 2 Z 1", "§ 5 Abs. 2 Z 2", "§ 5 Abs. 2 Z 3"]);
  // Wortlaut gleich § 10 Abs. 2 Z 1–3
  les.forEach((x, i) => { assert.equal(x.text, K.LE_2A[i].text); assert.ok(x.themen.length >= 3); });
  assert.match(les[0].text, /zu planen$/); assert.match(les[2].text, /computergestützte Diagnoseeinrichtungen anzuwenden und die Ergebnisse auszuwerten$/);
  const z = K.zeitplanPruefen("m1a", les, { [les[0].id]: 60, [les[1].id]: 120, [les[2].id]: 30 });
  assert.equal(z.status, "passt"); assert.equal(z.reserve, 0);
  assert.equal(K.zeitplanPruefen("m1a", les, { [les[0].id]: 100, [les[1].id]: 120, [les[2].id]: 30 }).status, "ueberEnde");
});

test("Paket P19: Skizzen – Beschriftung aus dem Thementext, Verbindungen und Geometrie stimmig", () => {
  const themen = new Map(); K.INHALTE.forEach((d) => d.themen.forEach((t) => themen.set(t.id, t)));
  const ids = Object.keys(K.SKIZZEN); assert.ok(ids.length >= 7, "mindestens 7 Themen mit Skizze");
  const M = K.SKIZZE_MASS || { rand: 0 };
  for (const id of ids) {
    const t = themen.get(id); assert.ok(t, id + ": Thema der Skizze fehlt");
    const text = K.suchNorm(t.funktion + " " + t.aufbau + " " + t.fehler);
    for (const sk of K.SKIZZEN[id]) {
      const wo = id + " / " + sk.titel;
      assert.ok(["funktion", "aufbau", "fehler"].includes(sk.teil), wo + ": teil");
      assert.match(sk.hinweis, /vereinfacht|Reihenfolge wie im Text/, wo + ": Hinweis „vereinfacht“ fehlt");
      const knoten = new Map(), zellen = new Set();
      for (const k of sk.knoten) {
        assert.ok(!knoten.has(k.id), wo + ": Knoten doppelt " + k.id); knoten.set(k.id, k);
        assert.ok(!zellen.has(k.s + "/" + k.z), wo + ": zwei Kästen in derselben Zelle"); zellen.add(k.s + "/" + k.z);
        assert.ok(k.text && k.wort, wo + ": Text und Prüfwort");
        const zl = k.text.split("\n"); assert.ok(zl.length <= 3 && zl.every((z) => z.length <= 21), wo + ": Text passt nicht in den Kasten: " + k.text);
        // keine neue Fachaussage: das Prüfwort jedes Kastens steht im belegten Thementext
        assert.ok(text.includes(K.suchNorm(k.wort)), wo + ": „" + k.wort + "“ steht nicht im Thementext");
      }
      for (const e of sk.kanten) {
        assert.ok(knoten.has(e.von) && knoten.has(e.nach) && e.von !== e.nach, wo + ": Verbindung " + e.von + " → " + e.nach);
        assert.ok(K.SKIZZEN_ARTEN[e.art], wo + ": Art " + e.art);
      }
      const g = K.skizzeLayout(sk), box = new Map(g.boxen.map((b) => [b.id, b]));
      for (const b of g.boxen) assert.ok(b.x >= 0 && b.y >= 0 && b.x + b.w <= g.b && b.y + b.h <= g.h, wo + ": Kasten außerhalb");
      const amRand = (b, p) => (Math.abs(p.x - b.x) < 0.6 || Math.abs(p.x - b.x - b.w) < 0.6) && p.y >= b.y - 0.6 && p.y <= b.y + b.h + 0.6 ||
                               (Math.abs(p.y - b.y) < 0.6 || Math.abs(p.y - b.y - b.h) < 0.6) && p.x >= b.x - 0.6 && p.x <= b.x + b.w + 0.6;
      for (const k of g.kanten) {
        assert.ok(amRand(box.get(k.von), k.p0) && amRand(box.get(k.nach), k.p1), wo + ": Linie " + k.von + " → " + k.nach + " beginnt oder endet nicht am Kastenrand");
        assert.ok(!/NaN|Infinity/.test(k.d), wo + ": Pfad");
        if (k.text) assert.ok(k.ty - 14 >= 0 && k.ty <= g.h && k.tx >= 0 && k.tx <= g.b, wo + ": Beschriftung „" + k.text + "“ außerhalb");
        // waagrechte Linie: Beschriftung (etwa 6,5 px je Zeichen bei 11,5 px Schrift) muss zwischen die Kästen passen
        if (k.text && k.anker === "middle" && Math.abs(k.p1.y - k.p0.y) < 1) assert.ok(k.text.length * 6.5 <= Math.abs(k.p1.x - k.p0.x) + 8, wo + ": Beschriftung „" + k.text + "“ zu lang für die Linie");
      }
    }
  }
  // Geometrie an einem Rechenbeispiel: zwei Kästen nebeneinander, Linie vom rechten Rand des ersten zum linken Rand des zweiten
  const g = K.skizzeLayout({ knoten: [{ id: "a", s: 0, z: 0, text: "A" }, { id: "b", s: 1, z: 0, text: "B" }], kanten: [{ von: "a", nach: "b", art: "ablauf" }] });
  const [a, b] = g.boxen;
  assert.deepEqual([g.kanten[0].p0.x, g.kanten[0].p1.x, g.kanten[0].p0.y], [a.x + a.w, b.x, a.y + a.h / 2]);
});
