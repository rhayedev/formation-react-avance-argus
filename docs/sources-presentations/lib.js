const pptxgen = require("pptxgenjs");
const { applyTheme } = require("/root/.claude/skills/synced/0aa5bffa-4c79-431d-abcf-7f21c8dd564f_e8a9ee94-e1ff-4af3-9478-5dbfedf63798/pptx/scripts/apply_theme.js");

const THEME = {
  name: "Argus",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "10202B", lt1: "FFFFFF", dk2: "17303F", lt2: "EEF3F3",
    accent1: "1F7A80", accent2: "F2A33A", accent3: "C8553D", accent4: "5B8DB8", accent5: "6E9A55", accent6: "8A6FB3",
    hlink: "1F7A80", folHlink: "8A6FB3",
  },
};
const HEX = { dk1: "10202B", dk2: "17303F", lt2: "EEF3F3", teal: "1F7A80", amber: "F2A33A", red: "C8553D", muted: "5C6B75" };

function create(deckTitle, subjectLine) {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
  pres.title = deckTitle; pres.subject = subjectLine; pres.author = "Romain Haye";
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  const C = pres.SchemeColor;

  pres.defineSlideMaster({
    title: "COVER", background: { color: C.text2 },
    objects: [],
    slideNumber: undefined,
  });
  pres.defineSlideMaster({
    title: "SECTION", background: { color: C.text1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.9, y: 2.7, w: 11.5, h: 1.3, fontFace: "Cambria", fontSize: 44, bold: true, color: C.background1, valign: "top", align: "left", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "CONTENT", background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.7, y: 0.45, w: 11.9, h: 0.9, fontFace: "Cambria", fontSize: 30, bold: true, color: C.text1, valign: "middle", align: "left", margin: 0 }, text: "" } },
      { text: { text: "Formation React Avancé", options: { x: 0.7, y: 7.0, w: 5, h: 0.3, fontSize: 11, color: C.text2, margin: 0, fontFace: "Calibri" } } },
    ],
    slideNumber: { x: 12.0, y: 7.0, w: 0.7, h: 0.3, fontSize: 11, color: C.text2, align: "right" },
  });
  return { pres, C };
}


// Découpe "texte `code` texte" en runs, le code en Courier New.
function rich(text, o = {}) {
  const parts = String(text).split("`");
  const runs = parts.map((p, i) => ({ text: p, options: i % 2 ? { ...o, fontFace: "Courier New", bold: o.bold } : { ...o } })).filter((r) => r.text !== "");
  return runs;
}
function richPara(text, o = {}, para = {}, last = false) {
  const runs = rich(text, o);
  runs[0].options = { ...runs[0].options, ...para };
  runs[runs.length - 1].options = { ...runs[runs.length - 1].options, breakLine: !last };
  return runs;
}

// ---------- slide builders ----------
function cover(ctx, { kicker, title, sub, meta }) {
  const { pres, C } = ctx;
  const s = pres.addSlide({ masterName: "COVER" });
  s.addShape(pres.shapes.OVAL, { x: 9.4, y: -1.2, w: 5.6, h: 5.6, fill: { color: C.accent1, transparency: 55 }, line: { color: C.accent1, transparency: 100 }, objectName: "Decor 1" });
  s.addShape(pres.shapes.OVAL, { x: 10.7, y: 3.4, w: 3.8, h: 3.8, fill: { color: C.accent2, transparency: 78 }, line: { color: C.accent2, transparency: 100 }, objectName: "Decor 2" });
  s.addText(kicker, { x: 0.9, y: 1.7, w: 8, h: 0.5, fontSize: 18, bold: true, color: C.accent2, margin: 0, isTextBox: true, charSpacing: 3, objectName: "Kicker" });
  s.addText(title, { x: 0.9, y: 2.3, w: 9, h: 2.1, fontFace: "Cambria", fontSize: 50, bold: true, color: C.background1, margin: 0, valign: "top", isTextBox: true, objectName: "Titre" });
  s.addText(sub, { x: 0.9, y: 4.55, w: 8.5, h: 0.9, fontSize: 22, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: "Sous-titre" });
  s.addText(meta, { x: 0.9, y: 6.4, w: 9, h: 0.4, fontSize: 14, color: C.background2, margin: 0, isTextBox: true, objectName: "Meta" });
  return s;
}
function section(ctx, { num, title, sub, time }) {
  const { pres, C } = ctx;
  const s = pres.addSlide({ masterName: "SECTION" });
  s.addShape(pres.shapes.OVAL, { x: 0.9, y: 1.3, w: 1.1, h: 1.1, fill: { color: C.accent2 }, line: { color: C.accent2 }, objectName: "Pastille" });
  s.addText(String(num), { x: 0.9, y: 1.3, w: 1.1, h: 1.1, align: "center", valign: "middle", fontFace: "Cambria", fontSize: 36, bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: "Numéro" });
  s.addText(title, { placeholder: "title" });
  s.addText(sub, { x: 0.9, y: 4.1, w: 10.5, h: 1.0, fontSize: 20, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: "Sous-titre" });
  if (time) s.addText(time, { x: 0.9, y: 6.4, w: 6, h: 0.4, fontSize: 14, color: C.accent2, bold: true, margin: 0, isTextBox: true, objectName: "Durée" });
  return s;
}
function base(ctx, title, notes) {
  const s = ctx.pres.addSlide({ masterName: "CONTENT" });
  s.addText(title, { placeholder: "title" });
  if (notes) s.addNotes(notes);
  return s;
}
function bulletRuns(items, size = 18, color) {
  // Les puces et le code en ligne ne se combinent pas dans pptxgenjs : on retire les accents graves.
  return items.map((it, i) => ({ text: String(it).replace(/`/g, ""), options: { bullet: { indent: 18 }, paraSpaceAfter: 10, fontSize: size, color, breakLine: i < items.length - 1 } }));
}
function takeaway(ctx, s, text, x, y, w, h) {
  const { pres, C } = ctx;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: C.accent2, transparency: 82 }, line: { color: C.accent2, transparency: 100 }, objectName: "Encart à retenir" });
  s.addText([{ text: "À retenir  ", options: { bold: true, color: C.accent3 } }, ...rich(text, { color: C.text1 })],
    { x: x + 0.25, y, w: w - 0.5, h, fontSize: 16, valign: "middle", margin: 0, isTextBox: true, objectName: "À retenir" });
}
function codeBox(ctx, s, code, x, y, w, h, label) {
  const { pres, C } = ctx;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: C.text2 }, line: { color: C.text2 }, objectName: "Bloc de code" });
  if (label) s.addText(label, { x: x + 0.25, y: y + 0.1, w: w - 0.5, h: 0.3, fontSize: 12, color: C.accent2, bold: true, margin: 0, isTextBox: true, objectName: "Nom du fichier" });
  s.addText(code, { x: x + 0.25, y: y + (label ? 0.45 : 0.15), w: w - 0.5, h: h - (label ? 0.6 : 0.3), fontFace: "Courier New", fontSize: 14, color: C.background2, valign: "top", margin: 0, isTextBox: true, objectName: "Code" });
}

// text left + code right
function codeSlide(ctx, { title, bullets, code, label, tip, notes, codeH, split = 5.0 }) {
  const { C } = ctx;
  const s = base(ctx, title, notes);
  const ch = codeH || (tip ? 3.95 : 5.0);
  s.addText(bulletRuns(bullets, 18, C.text1), { x: 0.7, y: 1.6, w: split - 0.4, h: ch, valign: "top", margin: 0, isTextBox: true, objectName: "Points clés" });
  codeBox(ctx, s, code, split + 0.5, 1.6, 12.6 - split - 0.5, ch, label);
  if (tip) { const ty = 1.6 + ch + 0.2; takeaway(ctx, s, tip, 0.7, ty, 11.9, Math.min(1.0, 6.9 - ty)); }
  return s;
}
function bulletsSlide(ctx, { title, bullets, tip, notes, side }) {
  const { pres, C } = ctx;
  const s = base(ctx, title, notes);
  s.addText(bulletRuns(bullets, 20, C.text1), { x: 0.7, y: 1.65, w: side ? 7.3 : 11.9, h: tip ? 3.8 : 5.0, valign: "top", margin: 0, isTextBox: true, objectName: "Points clés" });
  if (side) {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.5, y: 1.65, w: 4.1, h: 3.7, rectRadius: 0.15, fill: { color: C.text2 }, line: { color: C.text2 }, objectName: "Carte" });
    s.addText(side.big, { x: 8.7, y: 1.9, w: 3.7, h: 1.4, fontFace: "Cambria", fontSize: side.size || 54, bold: true, color: C.accent2, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "Chiffre clé" });
    s.addText(side.label, { x: 8.8, y: 3.4, w: 3.5, h: 1.8, fontSize: 16, color: C.background2, align: "center", valign: "top", margin: 0, isTextBox: true, objectName: "Légende" });
  }
  if (tip) takeaway(ctx, s, tip, 0.7, 5.7, 11.9, 0.95);
  return s;
}
function cards(ctx, { title, items, tip, notes, cols }) {
  const { pres, C } = ctx;
  const s = base(ctx, title, notes);
  const n = items.length, gap = 0.35, w = (11.9 - gap * (n - 1)) / n, h = tip ? 3.7 : 4.9;
  const accents = [C.accent1, C.accent2, C.accent3, C.accent4];
  items.forEach((it, i) => {
    const x = 0.7 + i * (w + gap);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.65, w, h, rectRadius: 0.12, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: `Carte ${i + 1}` });
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 1.9, w: 0.6, h: 0.6, fill: { color: accents[i % 4] }, line: { color: accents[i % 4] }, objectName: `Pastille ${i + 1}` });
    s.addText(String(i + 1), { x: x + 0.3, y: 1.9, w: 0.6, h: 0.6, align: "center", valign: "middle", fontSize: 20, bold: true, color: C.background1, margin: 0, isTextBox: true, objectName: `Numéro ${i + 1}` });
    s.addText(it.h, { x: x + 0.3, y: 2.7, w: w - 0.6, h: 0.8, fontFace: "Cambria", fontSize: 20, bold: true, color: C.text1, margin: 0, valign: "top", isTextBox: true, objectName: `Titre carte ${i + 1}` });
    s.addText(rich(it.t, { fontSize: 18, color: C.text1 }), { x: x + 0.3, y: 3.5, w: w - 0.6, h: h - 2.1, fontSize: 18, color: C.text1, margin: 0, valign: "top", isTextBox: true, objectName: `Texte carte ${i + 1}` });
  });
  if (tip) takeaway(ctx, s, tip, 0.7, 5.6, 11.9, 1.0);
  return s;
}
function compare(ctx, { title, left, right, tip, notes, leftCode, rightCode }) {
  const { pres, C } = ctx;
  const s = base(ctx, title, notes);
  const w = 5.8, h = tip ? 3.75 : 4.9;
  [[left, 0.7, C.accent1], [right, 6.8, C.accent3]].forEach(([col, x, color], idx) => {
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.65, w, h, rectRadius: 0.12, fill: { color: C.background2 }, line: { color: C.background2 }, objectName: `Colonne ${idx + 1}` });
    s.addText(col.h, { x: x + 0.3, y: 1.8, w: w - 0.6, h: 0.5, fontFace: "Cambria", fontSize: 20, bold: true, color, margin: 0, isTextBox: true, objectName: `Titre colonne ${idx + 1}` });
    if (col.items) s.addText(bulletRuns(col.items, 18, C.text1), { x: x + 0.3, y: 2.4, w: w - 0.6, h: col.code ? 1.3 : h - 0.9, valign: "top", margin: 0, isTextBox: true, objectName: `Points colonne ${idx + 1}` });
    if (col.code) {
      const cy = col.items ? 3.65 : 2.4;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: x + 0.25, y: cy, w: w - 0.5, h: 1.65 + (h - 3.75) , rectRadius: 0.08, fill: { color: C.text2 }, line: { color: C.text2 }, objectName: `Fond code ${idx + 1}` });
      s.addText(col.code, { x: x + 0.45, y: cy + 0.1, w: w - 0.9, h: 1.45 + (h - 3.75), fontFace: "Courier New", fontSize: 14, color: C.background2, valign: "top", margin: 0, isTextBox: true, objectName: `Code ${idx + 1}` });
    }
  });
  if (tip) takeaway(ctx, s, tip, 0.7, 5.6, 11.9, 1.0);
  return s;
}
function table(ctx, { title, header, rows, tip, notes, colW }) {
  const { C, pres } = ctx;
  const s = base(ctx, title, notes);
  const head = header.map((t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: C.text2 }, fontSize: 17, fontFace: "Calibri" } }));
  const body = rows.map((r, ri) => r.map((t, ci) => ({ text: String(t).replace(/`/g, ""), options: { fontSize: 17, color: C.text1, bold: ci === 0, fill: { color: ri % 2 ? C.background1 : C.background2 } } })));
  s.addTable([head, ...body], { x: 0.7, y: 1.65, w: 11.9, colW, border: { type: "solid", pt: 0.5, color: C.background2 }, margin: [0.1, 0.15, 0.1, 0.15], valign: "middle", objectName: "Tableau" });
  if (tip) takeaway(ctx, s, tip, 0.7, 5.75, 11.9, 0.9);
  return s;
}
function flow(ctx, { title, steps, tip, notes }) {
  const { pres, C } = ctx;
  const s = base(ctx, title, notes);
  const n = steps.length, gap = 0.2, w = (11.9 - gap * (n - 1)) / n;
  steps.forEach((st, i) => {
    const x = 0.7 + i * (w + gap);
    s.addShape(pres.shapes.PENTAGON || pres.shapes.RECTANGLE, { x, y: 1.8, w, h: 1.0, fill: { color: i === n - 1 ? C.accent2 : C.accent1 }, line: { color: C.background1 }, objectName: `Étape ${i + 1}` });
    s.addText(st.h, { x: x + 0.1, y: 1.8, w: w - 0.35, h: 1.0, align: "center", valign: "middle", fontSize: 16, bold: true, color: i === n - 1 ? C.text1 : C.background1, margin: 0, isTextBox: true, objectName: `Libellé étape ${i + 1}` });
    s.addText(rich(st.t, { fontSize: 18, color: C.text1 }), { x, y: 3.0, w: w - 0.1, h: 2.4, fontSize: 18, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: `Détail étape ${i + 1}` });
  });
  if (tip) takeaway(ctx, s, tip, 0.7, 5.7, 11.9, 0.95);
  return s;
}
// TP bridge slide (dark)
function tp(ctx, { name, duration, goal, steps, notes }) {
  const { pres, C } = ctx;
  const s = pres.addSlide({ masterName: "SECTION" });
  s.addText(name, { placeholder: "title" });
  s.__noop = true;
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.9, y: 1.3, w: 2.6, h: 0.6, rectRadius: 0.3, fill: { color: C.accent2 }, line: { color: C.accent2 }, objectName: "Pastille durée" });
  s.addText(duration, { x: 0.9, y: 1.3, w: 2.6, h: 0.6, align: "center", valign: "middle", fontSize: 18, bold: true, color: C.text1, margin: 0, isTextBox: true, objectName: "Durée" });
  s.addText(goal, { x: 0.9, y: 4.0, w: 11, h: 0.8, fontSize: 20, color: C.background2, margin: 0, valign: "top", isTextBox: true, objectName: "Objectif" });
  s.addText(steps.map((t, i) => ({ text: String(t).replace(/`/g, ""), options: { bullet: { indent: 18 }, paraSpaceAfter: 6, fontSize: 16, color: C.background1, breakLine: i < steps.length - 1 } })),
    { x: 0.9, y: 4.9, w: 11.5, h: 1.8, margin: 0, valign: "top", isTextBox: true, objectName: "Étapes" });
  if (notes) s.addNotes(notes);
  return s;
}
async function save(ctx, file) {
  await ctx.pres.writeFile({ fileName: file });
  await applyTheme(file, THEME);
}
module.exports = { rich, create, cover, section, base, codeSlide, bulletsSlide, cards, compare, table, flow, tp, takeaway, codeBox, save, THEME };
