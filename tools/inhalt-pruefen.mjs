// Formprüfung einer Inhaltsdatei nach docs/INHALTE-FORMAT.md. Aufruf: node tools/inhalt-pruefen.mjs inhalte/datei.json
import fs from "fs";
const p = process.argv[2];
const d = JSON.parse(fs.readFileSync(p, "utf8"));
const fehler = [], warn = [];
const F = (m) => fehler.push(m), W = (m) => warn.push(m);
const TAGS = new Set(["p", "b", "i", "ul", "ol", "li", "h3", "dl", "dt", "dd", "br", "table", "thead", "tbody", "tr", "th", "td"]);
if (!d.bereich) F("bereich fehlt");
if (!d.quellen || typeof d.quellen !== "object") F("quellen fehlt");
const qk = new Set(Object.keys(d.quellen || {}));
for (const [k, v] of Object.entries(d.quellen || {})) if (!/https?:\/\//.test(v)) F("Quelle ohne URL: " + k);
const wk = new Set();
for (const w of d.werte || []) {
  if (!w.key || wk.has(w.key)) F("werte: key fehlt/doppelt " + w.key); wk.add(w.key);
  if (!w.t) F("werte " + w.key + ": t fehlt");
  if ((w.v === null || w.v === undefined) && !w.text) F("werte " + w.key + ": weder v noch text");
  if (!["belegt", "sekundaer", "herstellerabhaengig"].includes(w.s)) F("werte " + w.key + ": s ungültig");
  if (!qk.has(w.q)) F("werte " + w.key + ": Quelle unbekannt " + w.q);
  if (!w.zitat) W("werte " + w.key + ": kein Zitat");
}
const ids = new Set();
function html(s, wo) {
  if (typeof s !== "string" || s.length < 200) F(wo + ": Text fehlt oder zu kurz");
  if (/'/.test(s.replace(/class='tab'/g, ""))) F(wo + ": Apostroph ' im Text");
  if (/TODO|XXX|\?\?\?/.test(s)) F(wo + ": Platzhalter");
  for (const m of s.matchAll(/<\/?([a-zA-Z0-9]+)([^>]*)>/g)) {
    if (!TAGS.has(m[1].toLowerCase())) F(wo + ": Tag nicht erlaubt <" + m[1] + ">");
    if (m[2].trim() && m[2].trim() !== "class='tab'") F(wo + ": Attribut nicht erlaubt " + m[2]);
  }
}
const txt = (s, wo) => { if (typeof s !== "string" || !s.trim()) F(wo + " fehlt"); else if (/TODO|XXX/.test(s)) F(wo + ": Platzhalter"); };
for (const t of d.themen || []) {
  const wo = "Thema " + t.id;
  if (!/^[a-z0-9-]+$/.test(t.id || "")) F(wo + ": id ungültig");
  if (!t.titel || !t.gebiet) F(wo + ": titel/gebiet fehlt");
  if (t.animation !== undefined && !/^[a-z]+$/.test(t.animation)) F(wo + ": animation ungültig (Name eines Labors im Kern)");
  if (!t.hv && /\bHV\b|Hochvolt/.test(t.titel + t.funktion + t.aufbau)) W(wo + ": behandelt Hochvolt, aber \"hv\": true fehlt");
  for (const q of t.quellen || []) if (!qk.has(q)) F(wo + ": Quelle unbekannt " + q);
  if (!(t.quellen || []).length) F(wo + ": keine quellen");
  for (const k of ["funktion", "aufbau", "fehler"]) html(t[k], wo + "." + k);
  const fa = t.faelle || [];
  if (fa.length < 8) F(wo + ": nur " + fa.length + " Fälle (mind. 8)");
  const typen = { auswahl: 0, zahl: 0, reihenfolge: 0 }; let s3 = 0;
  for (const f of fa) { if (pruefeFall(f, wo + " Fall " + f.id, typen)) s3++; }
  if (typen.auswahl < 4) F(wo + ": weniger als 4 Auswahlfälle");
  if (typen.reihenfolge < 1) F(wo + ": kein Reihenfolge-Fall");
  if (s3 < 2) F(wo + ": weniger als 2 Fälle stufe 3");
  if (typen.zahl < 1) W(wo + ": kein Zahl-Fall");
  // Optionale Zusatzfelder (Paket P16): offene Prüfungsaufgaben mit Erwartungspunkten, Fachbegriffe, Formeln
  const praefix = ((fa[0] || {}).id || "").replace(/-\d+$/, "");
  for (const o of t.offen || []) {
    const ow = wo + " offen " + o.id;
    if (!o.id || ids.has(o.id) || !/-o\d+$/.test(o.id) || (praefix && o.id.indexOf(praefix + "-o") !== 0)) F(ow + ": id fehlt/doppelt oder nicht „<präfix>-oN“"); ids.add(o.id);
    if (![2, 3].includes(o.stufe)) F(ow + ": stufe 2 oder 3");
    txt(o.frage, ow + ".frage");
    const e = o.erwartung || [];
    if (e.length < 3 || e.length > 7) F(ow + ": 3–7 Erwartungspunkte");
    e.forEach((x, i) => txt(x, ow + " erwartung " + (i + 1)));
    if (/'/.test(JSON.stringify(o))) F(ow + ": Apostroph ' im Text");
  }
  const bw = new Set();
  for (const b of t.begriffe || []) {
    txt(b.wort, wo + " begriff.wort"); txt(b.kurz, wo + " begriff " + b.wort + ".kurz");
    if (bw.has(b.wort)) F(wo + ": Begriff doppelt " + b.wort); bw.add(b.wort);
    if (/'/.test(JSON.stringify(b))) F(wo + " begriff " + b.wort + ": Apostroph ' im Text");
  }
  for (const x of t.formeln || []) {
    const fw = wo + " formel " + x.name;
    ["name", "formel", "einheiten", "beispiel"].forEach((k) => txt(x[k], fw + "." + k));
    if (x.beispiel && !/^Rechenbeispiel/.test(x.beispiel)) F(fw + ": beispiel beginnt nicht mit „Rechenbeispiel“");
    if (/'/.test(JSON.stringify(x))) F(fw + ": Apostroph ' im Text");
  }
}
/** Ein Fall (auch ein Schritt eines langen Prüfungsfalls). Ergebnis: true bei stufe 3. */
function pruefeFall(f, fw, typen) {
  {
    if (!f.id || ids.has(f.id)) F(fw + ": id fehlt/doppelt"); ids.add(f.id);
    if (!(f.typ in typen)) { F(fw + ": typ ungültig"); return false; }
    typen[f.typ]++;
    if (![1, 2, 3].includes(f.stufe)) F(fw + ": stufe 1/2/3 fehlt");
    txt(f.titel, fw + ".titel"); txt(f.symptom, fw + ".symptom"); txt(f.erklaerung, fw + ".erklaerung");
    if (f.typ === "auswahl") {
      const a = f.antworten || [];
      if (a.length < 3 || a.length > 5) F(fw + ": 3–5 Antworten nötig");
      const ri = a.find(x => x.id === f.loesung); if (!ri) { F(fw + ": loesung passt zu keiner Antwort"); return f.stufe === 3; }
      if (new Set(a.map(x => x.id)).size !== a.length) F(fw + ": Antwort-ids doppelt");
      for (const x of a) { txt(x.text, fw + " Antwort " + x.id); if (x.id !== f.loesung) txt(x.warum, fw + " warum bei " + x.id); }
      const L = ri.text.length, D = Math.max(...a.filter(x => x !== ri).map(x => x.text.length));
      if (L > 1.1 * D) F(fw + ": richtige Antwort zu lang (" + L + " zu " + D + ")");
    }
    if (f.typ === "zahl") {
      if (typeof f.wert !== "number" || !isFinite(f.wert) || f.wert === 0) F(fw + ": wert ungültig");
      txt(f.einheit, fw + ".einheit");
      if (f.toleranz !== undefined && !(f.toleranz > 0 && f.toleranz <= 0.1)) F(fw + ": toleranz ungültig");
      for (const b of f.fehlbilder || []) { if (typeof b.wert !== "number") F(fw + ": fehlbild ohne wert"); txt(b.warum, fw + " fehlbild.warum");
        if (Math.abs(b.wert - f.wert) / Math.abs(f.wert) <= (f.toleranz || 0.02)) F(fw + ": fehlbild liegt in der Toleranz"); }
      if (!/Rechenbeispiel|Beispielwerte|Beispiel/.test(f.symptom)) W(fw + ": Rechenbeispiel nicht gekennzeichnet");
    }
    if (f.typ === "reihenfolge") {
      const s = f.schritte || []; if (s.length < 4 || s.length > 7) F(fw + ": 4–7 Schritte");
      for (const x of s) txt(x.text, fw + " Schritt " + x.id);
      if (new Set(s.map(x => x.id)).size !== s.length) F(fw + ": Schritt-ids doppelt");
    }
  }
  return f.stufe === 3;
}
// Lange Prüfungsfälle (Modul 3): Ausgangslage und 4–7 Schritte, jeder Schritt ist ein Fall nach den Regeln oben.
// belege: Fachwerte „gruppe.key“ (FACTS-Gruppe, z. B. bereich_service.ust); ob sie existieren, prüft tools/test-engine.mjs.
const PHASEN = new Set(["Annahme", "Kunde", "Messung", "Diagnose", "Befund", "Bewertung", "Kalkulation", "Kostenvoranschlag", "Recht"]);
for (const l of d.langfaelle || []) {
  const wo = "Langfall " + l.id;
  if (!/^lf-[a-z0-9-]+$/.test(l.id || "") || ids.has(l.id)) F(wo + ": id ungültig/doppelt"); ids.add(l.id);
  txt(l.titel, wo + ".titel"); txt(l.ausgangslage, wo + ".ausgangslage");
  if (!["m3ft", "m3pz", "m3fk", "m3sk"].includes(l.gegenstand)) F(wo + ": gegenstand ungültig");
  if (!Array.isArray(l.themen) || !l.themen.length) F(wo + ": themen fehlen");
  if (/'/.test(l.ausgangslage + l.titel)) F(wo + ": Apostroph ' im Text");
  if (!/Rechenbeispiel/.test(l.ausgangslage)) W(wo + ": Ausgangslage nennt kein Rechenbeispiel");
  if (l.hv && !/Qualifikation/.test(l.ausgangslage)) F(wo + ": HV-Fall ohne Hinweis auf Qualifikation in der Ausgangslage");
  const st = l.schritte || [];
  if (st.length < 4 || st.length > 7) F(wo + ": 4–7 Schritte nötig");
  const typen = { auswahl: 0, zahl: 0, reihenfolge: 0 };
  for (const f of st) {
    const fw = wo + " Schritt " + f.id;
    if (!PHASEN.has(f.phase)) F(fw + ": phase ungültig " + f.phase);
    if (!Array.isArray(f.belege) || f.belege.some(b => !/^[a-zA-Z_]+\.[a-zA-Z0-9]+$/.test(b))) F(fw + ": belege ungültig");
    if (/'/.test(JSON.stringify(f))) F(fw + ": Apostroph ' im Text");
    pruefeFall(f, fw, typen);
  }
  if (!typen.auswahl || !typen.zahl) W(wo + ": ohne Rechen- oder ohne Auswahlschritt");
}
console.log(fehler.length ? "FEHLER:\n- " + fehler.join("\n- ") : "Keine Formfehler.");
if (warn.length) console.log("Hinweise:\n- " + warn.join("\n- "));
process.exit(fehler.length ? 1 : 0);
