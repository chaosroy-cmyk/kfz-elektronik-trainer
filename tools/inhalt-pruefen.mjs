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
  for (const f of fa) {
    const fw = wo + " Fall " + f.id;
    if (!f.id || ids.has(f.id)) F(fw + ": id fehlt/doppelt"); ids.add(f.id);
    if (!(f.typ in typen)) { F(fw + ": typ ungültig"); continue; }
    typen[f.typ]++;
    if (![1, 2, 3].includes(f.stufe)) F(fw + ": stufe 1/2/3 fehlt"); if (f.stufe === 3) s3++;
    txt(f.titel, fw + ".titel"); txt(f.symptom, fw + ".symptom"); txt(f.erklaerung, fw + ".erklaerung");
    if (f.typ === "auswahl") {
      const a = f.antworten || [];
      if (a.length < 3 || a.length > 5) F(fw + ": 3–5 Antworten nötig");
      const ri = a.find(x => x.id === f.loesung); if (!ri) { F(fw + ": loesung passt zu keiner Antwort"); continue; }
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
  if (typen.auswahl < 4) F(wo + ": weniger als 4 Auswahlfälle");
  if (typen.reihenfolge < 1) F(wo + ": kein Reihenfolge-Fall");
  if (s3 < 2) F(wo + ": weniger als 2 Fälle stufe 3");
  if (typen.zahl < 1) W(wo + ": kein Zahl-Fall");
}
console.log(fehler.length ? "FEHLER:\n- " + fehler.join("\n- ") : "Keine Formfehler.");
if (warn.length) console.log("Hinweise:\n- " + warn.join("\n- "));
process.exit(fehler.length ? 1 : 0);
