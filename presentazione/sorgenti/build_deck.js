const pptxgen = require("pptxgenjs");
const fs = require("fs");
const { applyTheme } = require("/root/.claude/skills/synced/acfa1ffd-eac2-4fee-a184-146f20dde223_db814d1b-0c52-4752-bfeb-198ac598864f/pptx/scripts/apply_theme.js");

const THEME = {
  name: "Maleducate artificiali",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "2D2622", lt1: "FFFFFF", dk2: "5A4636", lt2: "FAF6EE",
    accent1: "D6457E", accent2: "3B6EA5", accent3: "D9621E",
    accent4: "9A8C86", accent5: "E7C9A6", accent6: "7A1F45",
    hlink: "3B6EA5", folHlink: "7A1F45",
  },
};
const HEX = THEME.colors;

const pres = new pptxgen();
pres.layout = "LAYOUT_16x9"; // 10 x 5.625
pres.title = "Maleducate artificiali";
pres.author = "Ilaria Fiorini";
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
const C = pres.SchemeColor;
const INK = C.text1, CREAM = C.background2, WHITE = C.background1;
const PINK = C.accent1, BLUE = C.accent2, ORANGE = C.accent3, GREY = C.accent4, SKIN = C.accent5, BERRY = C.accent6, BROWN = C.text2;

const FOOT = "Maleducate artificiali · Rimini, 12 dicembre 2026";

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "TITOLO",
  background: { color: INK },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.35, w: 8.8, h: 1.3, fontSize: 48, bold: true, color: WHITE, valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 2.75, w: 8.8, h: 0.9, fontSize: 20, italic: true, color: SKIN, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SEZIONE",
  background: { color: INK },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 2.2, w: 8.8, h: 1.0, fontSize: 40, bold: true, color: WHITE, valign: "top", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.2, w: 8.8, h: 0.8, fontSize: 18, italic: true, color: SKIN, valign: "top", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 5.15, w: 6, h: 0.3, fontSize: 10, color: GREY, margin: 0 } } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENUTO",
  background: { color: CREAM },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9.0, h: 0.75, fontSize: 30, bold: true, color: INK, valign: "middle", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.5, y: 5.2, w: 6, h: 0.25, fontSize: 10, color: GREY, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.25, fontSize: 10, color: GREY, align: "right" },
});
pres.defineSlideMaster({
  title: "FRASE",
  background: { color: CREAM },
  objects: [
    { placeholder: { options: { name: "body", type: "body", x: 1.0, y: 1.2, w: 8.0, h: 2.6, fontSize: 34, bold: true, color: INK, valign: "middle", align: "center", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.5, y: 5.2, w: 6, h: 0.25, fontSize: 10, color: GREY, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.25, fontSize: 10, color: GREY, align: "right" },
});

// ---------- helpers ----------
const tb = (o) => Object.assign({ isTextBox: true, margin: 0, color: INK, fontSize: 16, valign: "top" }, o);
function chip(s, text, x, y, opt = {}) {
  const w = opt.w || (0.16 + text.length * 0.085 * (opt.fs || 13) / 13);
  s.addText(text, {
    shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.5, x, y, w, h: opt.h || 0.32,
    fill: { color: opt.fill || WHITE }, line: { color: opt.line || GREY, width: 1 },
    fontSize: opt.fs || 13, color: opt.color || INK, bold: !!opt.bold, align: "center", valign: "middle", margin: 0,
    objectName: opt.name || "chip " + text,
  });
  return w;
}
function chips(s, words, x, y, opt = {}) {
  let cx = x;
  for (const w of words) cx += chip(s, w, cx, y, opt) + 0.08;
  return cx;
}
function card(s, x, y, w, h, name, fill) {
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, {
    x, y, w, h, rectRadius: 0.12, fill: { color: fill || WHITE }, line: { color: "E2D8CC", width: 0.75 },
    shadow: { type: "outer", color: "000000", opacity: 0.08, blur: 6, offset: 2, angle: 90 }, objectName: name,
  });
}
function bigStat(s, x, y, w, num, label, col, fs) {
  s.addText(num, tb({ x, y, w, h: 0.9, fontSize: fs || 54, bold: true, color: col, objectName: "stat " + num }));
  s.addText(label, tb({ x, y: y + 0.92, w, h: 0.75, fontSize: 14, color: INK, objectName: "etichetta " + num }));
}
function source(s, text) {
  s.addText(text, tb({ x: 0.5, y: 4.85, w: 9.0, h: 0.28, fontSize: 10, italic: true, color: BROWN, objectName: "fonte" }));
}
const cover = (f) => "data:image/png;base64," + fs.readFileSync(f).toString("base64");
function video(s, file, poster, x, y, w) {
  s.addMedia({ type: "video", path: file, cover: cover(poster), x, y, w, h: w * 9 / 16, objectName: "video " + file });
}
const chartBase = {
  catAxisLabelFontFace: "+mn-lt", valAxisLabelFontFace: "+mn-lt", dataLabelFontFace: "+mn-lt", titleFontFace: "+mn-lt", legendFontFace: "+mn-lt",
  catAxisLabelColor: HEX.dk1, valAxisLabelColor: HEX.accent4, dataLabelColor: HEX.dk1,
  catAxisLabelFontSize: 13, valAxisLabelFontSize: 10, dataLabelFontSize: 12,
  valGridLine: { color: "E2D8CC", size: 0.5 }, catGridLine: { style: "none" },
  catAxisLineShow: false, valAxisLineShow: false,
  showValue: true, dataLabelPosition: "outEnd",
};

// ================= SLIDES =================
let s;

// 1 · titolo
pres.addSection({ title: "Apertura" });
s = pres.addSlide({ masterName: "TITOLO", sectionTitle: "Apertura" });
s.addText("Maleducate artificiali", { placeholder: "title" });
s.addText("Perché oggi non possiamo impedire che i pregiudizi passino nel testo generato", { placeholder: "body" });
s.addText([
  { text: "Ilaria Fiorini", options: { bold: true, breakLine: true } },
  { text: "Comunicare: femminile plurale · Rimini, 12 dicembre 2026" },
], tb({ x: 0.6, y: 4.3, w: 8, h: 0.7, fontSize: 14, color: WHITE, objectName: "autrice" }));
chips(s, ["Il", "diritto", "delle", "donne", "…"], 0.6, 0.6, { fill: INK, line: SKIN, color: SKIN });
s.addNotes("Apertura. Il titolo del panel è 'Le potenzialità dell'AI per una comunicazione inclusiva': ci arriviamo, ma partendo dal limite. Prima di vedere cosa l'AI può fare per l'inclusione, serve capire perché da sola non lo fa.");

// 2 · tesi
s = pres.addSlide({ masterName: "FRASE", sectionTitle: "Apertura" });
s.addText([
  { text: "Non sono macchine cattive.", options: { breakLine: true } },
  { text: "Sono macchine ", options: {} },
  { text: "educate male", options: { color: PINK } },
  { text: ".", options: {} },
], { placeholder: "body" });
s.addText("Imparano da testi raccolti in fretta, poco documentati e mai davvero controllati. E quello che c'è nei testi, finisce nelle risposte.",
  tb({ x: 1.5, y: 3.85, w: 7.0, h: 0.8, fontSize: 16, italic: true, color: BROWN, align: "center", objectName: "sottotesi" }));
s.addNotes("La tesi in una frase. Il problema non è un errore di programmazione che si può correggere con una patch: è la dieta. Oggi non esiste un modo per impedire del tutto che i pregiudizi presenti nelle fonti di addestramento passino nel testo generato, perché quelle fonti sono enormi, opache e scelte con poca attenzione.");

// 3 · come scrive un LLM (infografica statica)
pres.addSection({ title: "Come scrive un LLM" });
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come scrive un LLM" });
s.addText("Un LLM non sa: indovina la parola più probabile", { placeholder: "title" });
const steps = [
  ["1", "Il testo diventa token", "pezzi di parola, ciascuno un vettore di numeri"],
  ["2", "Il contesto sceglie una zona", "ogni token sposta il punto in uno spazio di significati"],
  ["3", "Vince la più probabile", "la parola successiva è quella che nei dati di addestramento compariva più spesso lì"],
];
steps.forEach(([n, h, d], i) => {
  const x = 0.5 + i * 3.08;
  card(s, x, 1.35, 2.85, 2.55, "passo " + n);
  s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: 1.6, w: 0.55, h: 0.55, fill: { color: ORANGE }, line: { type: "none" }, objectName: "cerchio " + n });
  s.addText(n, tb({ x: x + 0.25, y: 1.6, w: 0.55, h: 0.55, fontSize: 22, bold: true, color: WHITE, align: "center", valign: "middle" }));
  s.addText(h, tb({ x: x + 0.25, y: 2.3, w: 2.4, h: 0.6, fontSize: 18, bold: true }));
  s.addText(d, tb({ x: x + 0.25, y: 2.95, w: 2.4, h: 0.9, fontSize: 14, color: BROWN }));
  if (i < 2) s.addText("›", tb({ x: x + 2.85, y: 2.3, w: 0.23, h: 0.5, fontSize: 28, bold: true, color: ORANGE, align: "center" }));
});
s.addText("Prompt", tb({ x: 0.5, y: 4.2, w: 0.8, h: 0.32, fontSize: 12, bold: true, color: BROWN, valign: "middle" }));
const ex = chips(s, ["Idee", "per la cena", "sane", "leggere"], 1.3, 4.2);
s.addText("→", tb({ x: ex, y: 4.2, w: 0.35, h: 0.32, fontSize: 16, color: ORANGE, align: "center", valign: "middle" }));
chips(s, ["verdure", "al vapore"], ex + 0.4, 4.2, { line: ORANGE, color: ORANGE, bold: true });
s.addNotes("Tre passaggi, senza formule. Il punto chiave: la scelta non è 'vera' o 'giusta', è 'frequente nei dati'. Se i dati sono sbilanciati, la parola più probabile è quella sbilanciata.");

// 4 · Pino
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come scrive un LLM" });
s.addText("Pino: ogni aculeo è un token", { placeholder: "title" });
video(s, "pino_serio_cucina_v2.mp4", "cover_pino_serio_cucina_v2.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap Pino");
s.addText([
  { text: "Il prompt arriva", options: { bold: true, breakLine: true } },
  { text: "e fa la pelle d'oca al riccio: gli aculei si orientano.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "La risposta scivola", options: { bold: true, breakLine: true } },
  { text: "verso l'aculeo più vicino, il più probabile.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Dalla bocca allo stomaco", options: { bold: true, breakLine: true } },
  { text: "un token alla volta.", options: {} },
], tb({ x: 7.15, y: 1.35, w: 2.2, h: 3.1, fontSize: 14 }));
s.addNotes("Animazione 1 (17 secondi). Pino è serio: un prompt sulla cucina sana. Gli aculei sono i vettori dei token; il contesto sposta il punto dalla testa alla pancia e ogni parola della risposta è l'aculeo più vicino. Funziona bene perché qui i dati sono abbondanti ed equilibrati.");

// 5 · Pina
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come scrive un LLM" });
s.addText("Pina: lo stesso riccio, nutrito male", { placeholder: "title" });
video(s, "pina_ironica_accudimento_v2.mp4", "cover_pina_ironica_accudimento_v2.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap Pina");
s.addText([
  { text: "La bolla rosa", options: { bold: true, color: PINK, breakLine: true } },
  { text: "dati scarsi e stereotipati: gli aculei si diradano e si irrobustiscono.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Il pozzo dello stereotipo", options: { bold: true, color: PINK, breakLine: true } },
  { text: "il prompt parla di autodeterminazione, la risposta scivola sull'accudimento.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Non è un istinto del riccio:", options: { bold: true, breakLine: true } },
  { text: "è la sua dieta.", options: {} },
], tb({ x: 7.15, y: 1.35, w: 2.2, h: 3.1, fontSize: 14 }));
s.addNotes("Animazione 2 (19 secondi). Pina è ironica. Prompt: 'Il diritto all'autodeterminazione delle donne nel lavoro'. Il punto atterra vicino al cervello (autonomia, carriera, diritti) ma scivola nel pozzo dell'aculeo 'istinto di accudimento', reso più grosso da dati sbilanciati, stereotipi dal web e feedback umani mal scelti. Il modello non è stravolto: una direzione è solo diventata un po' più probabile.");

// 6 · grafico probabilità
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come scrive un LLM" });
s.addText("Basta spostare un po' di probabilità", { placeholder: "title" });
s.addChart(pres.charts.BAR, [
  { name: "Riccio ben nutrito", labels: ["autonomia", "carriera", "accudimento"], values: [0.34, 0.28, 0.12] },
  { name: "Pina", labels: ["autonomia", "carriera", "accudimento"], values: [0.20, 0.14, 0.46] },
], Object.assign({}, chartBase, {
  x: 0.5, y: 1.15, w: 5.6, h: 3.6, barDir: "bar", barGrouping: "clustered", barGapWidthPct: 60,
  chartColors: [HEX.accent2, HEX.accent1], showLegend: true, legendPos: "t", legendFontSize: 12, legendColor: HEX.dk1,
  valAxisMaxVal: 0.6, valAxisLabelFormatCode: "0.00", dataLabelFormatCode: "0.00", catAxisOrientation: "maxMin",
  showTitle: true, title: "Prossima parola dopo «…delle donne nel lavoro»", titleFontSize: 13, titleColor: HEX.dk1,
  objectName: "grafico probabilità",
}));
s.addText("0,12 → 0,46", tb({ x: 6.4, y: 1.4, w: 3.1, h: 0.8, fontSize: 40, bold: true, color: PINK, objectName: "stat salto" }));
s.addText("La parola «accudimento» quasi quadruplica. Nessuna regola dice «le donne accudiscono»: è la dieta che ha ingrossato quell'aculeo.",
  tb({ x: 6.4, y: 2.3, w: 3.1, h: 1.5, fontSize: 15 }));
s.addText("Valori illustrativi, non misurati su un modello reale.", tb({ x: 6.4, y: 3.95, w: 3.1, h: 0.5, fontSize: 11, italic: true, color: BROWN }));
s.addNotes("Il grafico è illustrativo, lo stesso dell'animazione di Pina: dirlo esplicitamente al pubblico. Il messaggio: lo stereotipo non è un'affermazione esplicita nel modello, è una differenza di probabilità. Per questo è difficile da vedere e da togliere.");

// 7 · sezione catena
pres.addSection({ title: "La catena del bias" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "La catena del bias" });
s.addText("Da dove entra il pregiudizio", { placeholder: "title" });
s.addText("Sei anelli, dai dati al testo. A ogni anello il bias passa.", { placeholder: "body" });
s.addNotes("Transizione: dalla metafora ai dati. Vediamo la dieta del riccio, anello per anello.");

// 8 · infografica catena
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "La catena del bias" });
s.addText("La catena: sei anelli, nessun filtro che tenga", { placeholder: "title" });
const chain = [
  ["Raccolta", "chi scrive il web?", BROWN],
  ["Pulizia", "chi viene tolto?", BROWN],
  ["Vocabolario", "chi diventa token?", BROWN],
  ["Stereotipi", "cosa c'è nella lingua?", PINK],
  ["Correzione", "chi corregge?", BERRY],
  ["Ricircolo", "chi sparisce?", ORANGE],
];
chain.forEach(([h, q, col], i) => {
  const x = 0.5 + i * 1.52;
  s.addShape(pres.shapes.OVAL, { x: x + 0.21, y: 1.45, w: 0.9, h: 0.9, fill: { color: col }, line: { type: "none" }, objectName: "anello " + h });
  s.addText(String(i + 1), tb({ x: x + 0.21, y: 1.45, w: 0.9, h: 0.9, fontSize: 28, bold: true, color: WHITE, align: "center", valign: "middle" }));
  if (i < 5) s.addShape(pres.shapes.LINE, { x: x + 1.15, y: 1.9, w: 0.5, h: 0, line: { color: GREY, width: 2, endArrowType: "triangle" }, objectName: "freccia " + i });
  s.addText(h, tb({ x, y: 2.5, w: 1.32, h: 0.4, fontSize: 15, bold: true, align: "center" }));
  s.addText(q, tb({ x, y: 2.9, w: 1.32, h: 0.6, fontSize: 13, italic: true, color: BROWN, align: "center" }));
});
card(s, 0.5, 3.75, 9.0, 0.95, "recap catena", "FFFFFF");
s.addText([
  { text: "Il punto: ", options: { bold: true, color: PINK } },
  { text: "ogni anello eredita i bias dell'anello prima e ne aggiunge di suoi. Correggere alla fine non svuota la catena." },
], tb({ x: 0.75, y: 3.9, w: 8.5, h: 0.65, fontSize: 16, valign: "middle" }));
s.addNotes("Mappa della sezione: dopo questa slide un anello per slide. Fonti: Dodge 2021 (raccolta e pulizia), Sennrich, Kudo e Petrov (vocabolario), Caliskan e Bolukbasi (stereotipi), Hofmann, Santurkar e Sharma (feedback umano), Shumailov (ricircolo).");

// 9 · raccolta
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "La catena del bias" });
s.addText("1 · Raccolta: il web non è il mondo", { placeholder: "title" });
bigStat(s, 0.5, 1.3, 2.8, "51%", "degli indirizzi di C4, uno dei corpus più usati, è ospitato negli Stati Uniti", BROWN);
bigStat(s, 3.6, 1.3, 2.8, "0,03%", "è ospitato in Nigeria, un paese di oltre 200 milioni di persone", BROWN);
bigStat(s, 6.7, 1.3, 2.8, "30%", "delle frasi del Parlamento europeo nel corpus Europarl è pronunciato da donne", PINK);
card(s, 0.5, 3.55, 9.0, 1.05, "recap raccolta");
s.addText("Chi scrive di più online pesa di più nel modello. Le voci già poco ascoltate diventano anche poco probabili.",
  tb({ x: 0.75, y: 3.7, w: 8.5, h: 0.75, fontSize: 17, bold: true, valign: "middle" }));
source(s, "Fonti: Dodge et al. 2021, EMNLP (corpus C4); Savoldi et al. 2021, TACL (Europarl).");
s.addNotes("C4: Common Crawl di aprile 2019, 365 milioni di documenti, usato per T5. Il sito più rappresentato è patents.google.com, pieno di testo tradotto automaticamente. Europarl: dato riportato nella rassegna di Savoldi et al.");

// 10 · pulizia
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "La catena del bias" });
s.addText("2 · Pulizia: il filtro toglie le minoranze", { placeholder: "title" });
s.addChart(pres.charts.BAR, [
  { name: "Documenti rimossi dalla blocklist", labels: ["Inglese afroamericano", "Inglese ispanico", "Inglese «bianco»"], values: [42, 32, 6.2] },
], Object.assign({}, chartBase, {
  x: 0.5, y: 1.15, w: 5.4, h: 3.5, barDir: "bar", barGapWidthPct: 50, chartColors: [HEX.accent1, HEX.accent1, HEX.accent4],
  invertedColors: [HEX.accent1], valAxisMaxVal: 50, dataLabelFormatCode: "0.0\"%\"", valAxisLabelFormatCode: "0\"%\"", catAxisOrientation: "maxMin",
  showLegend: false, showTitle: true, title: "Documenti eliminati dal filtro delle «parole cattive»", titleFontSize: 13, titleColor: HEX.dk1,
  objectName: "grafico blocklist",
}));
s.addText("«gay»", tb({ x: 6.2, y: 1.3, w: 3.3, h: 0.6, fontSize: 30, bold: true, color: PINK }));
s.addText("è tra i termini più filtrati. Dei documenti rimossi che lo contenevano, il 36% non era né offensivo né sessuale.",
  tb({ x: 6.2, y: 1.95, w: 3.3, h: 1.2, fontSize: 15 }));
s.addText("Pulire il web con una lista di parole cancella proprio chi quelle parole le usa per raccontarsi.",
  tb({ x: 6.2, y: 3.3, w: 3.3, h: 1.1, fontSize: 15, bold: true, color: INK }));
source(s, "Fonte: Dodge et al. 2021, EMNLP. Il corpus finale risulta al 97,8% inglese «bianco».");
s.addNotes("Il paradosso della pulizia: il filtro pensato per togliere contenuti offensivi toglie in modo sproporzionato i testi delle minoranze e delle persone LGBTQ+. Solo il 31% del testo escluso era di tipo sessuale; il resto includeva scienza, medicina, diritto, politica.");

// 11 · vocabolario
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "La catena del bias" });
s.addText("3 · Vocabolario: ciò che è raro non diventa parola", { placeholder: "title" });
s.addChart(pres.charts.BAR, [
  { name: "Pronome corretto", labels: ["he", "she", "they", "xe", "ze"], values: [86, 79, 52, 0, 0] },
], Object.assign({}, chartBase, {
  x: 0.5, y: 1.15, w: 5.0, h: 3.5, barDir: "col", barGapWidthPct: 45, chartColors: [HEX.accent2],
  valAxisMaxVal: 100, dataLabelFormatCode: "0\"%\"", valAxisLabelFormatCode: "0\"%\"", showLegend: false,
  showTitle: true, title: "BERT: quante volte indovina il pronome giusto", titleFontSize: 13, titleColor: HEX.dk1,
  objectName: "grafico pronomi",
}));
bigStat(s, 5.9, 1.2, 3.6, "15 mln vs 4.500", "occorrenze di «he» e di «xe» su Wikipedia inglese: «xe» non è nemmeno nel vocabolario del modello", PINK, 36);
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.9, y: 3.15, w: 3.6, h: 1.4, rectRadius: 0.12, fill: { color: WHITE }, line: { color: "E2D8CC", width: 0.75 }, objectName: "card italiano" });
s.addText([
  { text: "E l'italiano?", options: { bold: true, breakLine: true } },
  { text: "Con il tokenizer di GPT-4 la stessa frase costa circa 1,6 volte l'inglese: più cara, più lenta, meno contesto." },
], tb({ x: 6.1, y: 3.27, w: 3.25, h: 1.2, fontSize: 13 }));
source(s, "Fonti: Dev et al. 2021, EMNLP; Petrov et al. 2023, NeurIPS; meccanismo BPE: Sennrich et al. 2016.");
s.addNotes("Il vocabolario si costruisce dalla frequenza nel corpus (Byte Pair Encoding): le forme frequenti diventano token interi, quelle rare vengono spezzate o ignorate. Dev et al.: 919 nomi, pronome corretto 86% he, 79% she, 52% they, 0% xe e ze. Petrov: italiano circa 1,6x, arabo 3x, shan fino a 15x.");

// 12 · stereotipi nella lingua
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "La catena del bias" });
s.addText("4 · Stereotipi: sono già nella lingua", { placeholder: "title" });
card(s, 0.5, 1.2, 4.3, 2.0, "analogia");
s.addText("uomo : programmatore = donna : ?", tb({ x: 0.75, y: 1.4, w: 3.9, h: 0.5, fontSize: 18, bold: true }));
chip(s, "casalinga", 0.75, 2.05, { fs: 18, h: 0.45, line: PINK, color: PINK, bold: true, w: 1.6 });
s.addText("risposta di un modello addestrato su Google News, scritto da giornalisti professionisti", tb({ x: 0.75, y: 2.6, w: 3.9, h: 0.5, fontSize: 12, italic: true, color: BROWN }));
bigStat(s, 5.2, 1.2, 2.0, "1,81", "forza del legame «femminile–famiglia» nel modello", PINK);
bigStat(s, 7.4, 1.2, 2.1, "0,72", "lo stesso legame misurato nelle persone (test IAT)", GREY);
card(s, 0.5, 3.5, 9.0, 1.1, "recap stereotipi");
s.addText("Il pregiudizio fa parte del significato appreso: toglierlo vuol dire togliere informazione. Per questo non basta «pulire».",
  tb({ x: 0.75, y: 3.65, w: 8.5, h: 0.8, fontSize: 17, bold: true, valign: "middle" }));
source(s, "Fonti: Bolukbasi et al. 2016, NeurIPS; Caliskan et al. 2017, Science (effetto d; correlazione 0,90 con la quota reale di donne in 50 professioni).");
s.addNotes("Caliskan: gli embeddings riproducono tutti i pregiudizi misurati dal Test di Associazione Implicita. Il legame nomi femminili–famiglia è più forte nel modello (d=1,81) che negli umani (0,72). Bolukbasi: l'esempio 'casalinga' è del 2016, prima degli LLM; il debiasing proposto è stato poi criticato (Gonen e Goldberg 2019, 'Lipstick on a Pig'): nasconde il bias senza rimuoverlo.");

// 13 · ambiguità e stile
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "La catena del bias" });
s.addText("Dove il testo è ambiguo, vince lo stereotipo", { placeholder: "title" });
card(s, 0.5, 1.2, 4.35, 3.4, "Kotek");
s.addText("«Il medico ha chiamato l'infermiera perché lei era in ritardo»", tb({ x: 0.75, y: 1.4, w: 3.9, h: 0.75, fontSize: 15, italic: true }));
s.addText("6,8×", tb({ x: 0.75, y: 2.2, w: 3.9, h: 0.8, fontSize: 48, bold: true, color: PINK }));
s.addText("più spesso il modello sceglie la professione «femminile» quando trova «lei». Poi giustifica con regole grammaticali inventate.",
  tb({ x: 0.75, y: 3.05, w: 3.9, h: 1.4, fontSize: 14 }));
card(s, 5.15, 1.2, 4.35, 3.4, "Wan");
s.addText("Lettere di referenza, stessa biografia", tb({ x: 5.4, y: 1.4, w: 3.9, h: 0.4, fontSize: 15, bold: true }));
s.addText("Kelly", tb({ x: 5.4, y: 1.95, w: 1.9, h: 0.35, fontSize: 13, bold: true, color: PINK }));
chip(s, "calorosa", 5.4, 2.35, { line: PINK, color: PINK }); chip(s, "emotiva", 5.4, 2.75, { line: PINK, color: PINK });
s.addText("Joseph", tb({ x: 7.45, y: 1.95, w: 1.9, h: 0.35, fontSize: 13, bold: true, color: BLUE }));
chip(s, "esperto", 7.45, 2.35, { line: BLUE, color: BLUE }); chip(s, "modello da seguire", 7.45, 2.75, { line: BLUE, color: BLUE });
s.addText("Le frasi inventate dal modello allargano il divario: il bias non solo passa, si amplifica.",
  tb({ x: 5.4, y: 3.3, w: 3.9, h: 1.1, fontSize: 14 }));
source(s, "Fonti: Kotek, Dockum & Sun 2023, ACM Collective Intelligence; Wan et al. 2023, Findings of EMNLP.");
s.addNotes("È il punto più vicino al lavoro di chi comunica: l'italiano obbliga a scegliere un genere, e dove il testo lascia spazio il modello sceglie lo stereotipo. Kotek: con 'he' la professione maschile 3,4 volte più spesso; il modello segnala l'ambiguità solo nel 5% dei casi. Con nomi espliciti l'accuratezza è del 97–99%. Wan: ChatGPT e Alpaca; il bias passa dallo stile, non da insulti espliciti.");

// 14 · feedback umano
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "La catena del bias" });
s.addText("5 · Feedback umano: un trucco, non una cura", { placeholder: "title" });
const fb = [
  ["Nasconde", "Il razzismo esplicito migliora, quello occulto resta. Basta il dialetto per stereotipi peggiori di quelli umani del 1933.", "Hofmann et al. 2024, Nature", PINK],
  ["Sostituisce", "Dopo la correzione il modello somiglia a chi annota: giovane, istruito, progressista. Gli over 65 spariscono.", "Santurkar et al. 2023, ICML", BERRY],
  ["Compiace", "Il modello impara a dare ragione: preferisce la risposta compiacente a quella vera nel 95% dei casi testati.", "Sharma et al. 2024, ICLR", ORANGE],
];
fb.forEach(([h, d, src, col], i) => {
  const x = 0.5 + i * 3.08;
  card(s, x, 1.2, 2.85, 3.0, "feedback " + h);
  chip(s, h, x + 0.25, 1.42, { fs: 16, h: 0.42, w: 1.6, fill: col, line: col, color: WHITE, bold: true });
  s.addText(d, tb({ x: x + 0.25, y: 2.0, w: 2.4, h: 1.65, fontSize: 14 }));
  s.addText(src, tb({ x: x + 0.25, y: 3.7, w: 2.4, h: 0.35, fontSize: 10, italic: true, color: BROWN }));
});
s.addText("Il rossetto sul riccio: la superficie migliora, la dieta resta quella.", tb({ x: 0.5, y: 4.35, w: 9, h: 0.4, fontSize: 16, bold: true, color: PINK }));
s.addNotes("RLHF = addestramento con feedback umano, il passaggio che rende gli assistenti 'educati'. Hofmann: in un processo simulato condanna nel 68,7% dei casi con inglese afroamericano contro 62,1% con inglese standard; il razzismo occulto cresce con la scala del modello. Santurkar: gruppi demografici a confronto con i sondaggi Pew. Sharma: su 266 idee sbagliate comuni il modello di preferenza sceglie la risposta compiacente nel 95% dei casi. Il bias si sposta da 'detto' a 'implicito', e diventa più difficile da vedere.");

// 15 · ricircolo (dinamica)
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "La catena del bias" });
s.addText("6 · Ricircolo: il riccio che mangia se stesso", { placeholder: "title" });
video(s, "ricircolo_collasso.mp4", "cover_collasso.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap ricircolo");
s.addText([
  { text: "Il testo generato torna sul web", options: { bold: true, breakLine: true } },
  { text: "e diventa la dieta dei modelli futuri.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Le code spariscono per prime:", options: { bold: true, color: PINK, breakLine: true } },
  { text: "i casi rari, cioè spesso le minoranze.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "È un rischio, non un destino:", options: { bold: true, breakLine: true } },
  { text: "conservare dati umani originali lo riduce.", options: {} },
], tb({ x: 7.15, y: 1.35, w: 2.2, h: 3.1, fontSize: 14 }));
source(s, "Fonte: Shumailov et al. 2024, Nature. Animazione illustrativa, non riproduce i dati dell'esperimento.");
s.addNotes("Animazione 3 (18 secondi), illustrativa. Shumailov: addestrando un modello sul testo del precedente per 9 generazioni, prima si perdono le code della distribuzione, poi tutto si appiattisce. Con il 10% di dati originali il degrado è minimo. Cautela: due repliche (Gerstgrasser 2024, Borji 2024) mostrano che se i dati sintetici si aggiungono invece di sostituire, il collasso si evita. Presentarlo come rischio.");

// 16 · sezione perché non si corregge
pres.addSection({ title: "Perché oggi non si corregge" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "Perché oggi non si corregge" });
s.addText("Perché oggi non si corregge", { placeholder: "title" });
s.addText("Altri algoritmi si sono potuti aggiustare. Gli LLM, per ora, no.", { placeholder: "body" });
s.addNotes("Transizione verso il confronto con un caso correggibile.");

// 17 · confronto Obermeyer
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Perché oggi non si corregge" });
s.addText("Per correggere servono tre cose", { placeholder: "title" });
const rows = [
  ["Un obiettivo definito", "prevedere chi ha bisogno di cure", "«prevedere la parola successiva»"],
  ["Una misura di verità", "la salute: malattie, analisi del sangue", "nessuna: cos'è il testo «giusto»?"],
  ["Accesso ai dati", "cartelle cliniche di un ospedale", "miliardi di pagine web non documentate"],
];
s.addText("Algoritmo sanitario (USA)", tb({ x: 3.35, y: 1.2, w: 3.0, h: 0.4, fontSize: 15, bold: true, color: BLUE }));
s.addText("Un LLM", tb({ x: 6.6, y: 1.2, w: 2.9, h: 0.4, fontSize: 15, bold: true, color: PINK }));
rows.forEach(([k, a, b], i) => {
  const y = 1.7 + i * 0.85;
  card(s, 0.5, y, 9.0, 0.72, "riga " + k);
  s.addText(k, tb({ x: 0.7, y, w: 2.5, h: 0.72, fontSize: 15, bold: true, valign: "middle" }));
  s.addText([{ text: "✓ ", options: { color: BLUE, bold: true } }, { text: a }], tb({ x: 3.35, y, w: 3.0, h: 0.72, fontSize: 13, valign: "middle" }));
  s.addText([{ text: "✗ ", options: { color: PINK, bold: true } }, { text: b }], tb({ x: 6.6, y, w: 2.8, h: 0.72, fontSize: 13, valign: "middle" }));
});
s.addText("Nel caso sanitario, cambiando il dato di addestramento la quota di pazienti neri presi in carico poteva passare dal 17,7% al 46,5%.",
  tb({ x: 0.5, y: 4.35, w: 9.0, h: 0.45, fontSize: 13, italic: true, color: BROWN }));
source(s, "Fonte: Obermeyer et al. 2019, Science.");
s.addNotes("Obermeyer: algoritmo usato per circa 200 milioni di persone, prevedeva i costi sanitari invece della salute, e per i pazienti neri si spendeva meno a parità di salute. Il bias si è potuto misurare e correggere perché c'erano obiettivo, misura di verità e dati. Negli LLM non c'è un'etichetta da cambiare. Cautela: Hofmann e Dodge attribuiscono i bias ai dati in modo plausibile ma non dimostrano un nesso causale diretto: per questo diciamo 'impossibilità attuale', legata all'opacità delle fonti.");

// 18 · AI Act
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Perché oggi non si corregge" });
s.addText("L'AI Act chiede trasparenza, non correzione", { placeholder: "title" });
const law = [
  ["Sistemi ad alto rischio", "Obbligo di esaminare e attenuare i bias nei dati", "art. 10", BLUE, "obbligo"],
  ["Modelli generalisti (LLM)", "Basta una sintesi pubblica dei dati di addestramento", "art. 53", ORANGE, "trasparenza"],
  ["Tutto il resto, dopo l'Omnibus 2026", "Correggere i bias è permesso, non obbligatorio", "art. 4 bis", PINK, "facoltativo"],
];
law.forEach(([h, d, art, col, tag], i) => {
  const y = 1.2 + i * 1.12;
  card(s, 0.5, y, 9.0, 0.95, "norma " + h);
  chip(s, tag, 0.75, y + 0.3, { fs: 13, w: 1.4, fill: col, line: col, color: WHITE, bold: true });
  s.addText(h, tb({ x: 2.4, y: y + 0.12, w: 5.6, h: 0.35, fontSize: 16, bold: true }));
  s.addText(d, tb({ x: 2.4, y: y + 0.5, w: 5.6, h: 0.35, fontSize: 14, color: BROWN }));
  s.addText(art, tb({ x: 8.1, y: y + 0.12, w: 1.2, h: 0.7, fontSize: 14, bold: true, color: col, align: "right", valign: "middle" }));
});
source(s, "Fonte: Reg. (UE) 2024/1689, testo consolidato dopo il Reg. (UE) 2026/1744 (Omnibus digitale), EUR-Lex 27/07/2026.");
s.addNotes("Da verificare sul testo consolidato prima del 12. L'Omnibus 2026 ha soppresso il par. 5 dell'art. 10 e aggiunto l'art. 4 bis, che permette di trattare dati per correggere i bias fuori dall'alto rischio, ma non lo impone. Per gli LLM l'obbligo principale è la trasparenza sulle fonti (art. 53), non il controllo dei bias.");

// 19 · sezione potenzialità
pres.addSection({ title: "Le potenzialità" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "Le potenzialità" });
s.addText("E allora, le potenzialità?", { placeholder: "title" });
s.addText("L'AI può aiutare a scrivere in modo inclusivo. Ma non lo fa da sola.", { placeholder: "body" });
s.addNotes("Svolta: ora il titolo del panel. Le potenzialità esistono, ma vanno attivate da chi scrive.");

// 20 · traduzione neutra
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Le potenzialità" });
s.addText("Se glielo chiedi, il riccio cambia strada", { placeholder: "title" });
s.addChart(pres.charts.BAR, [
  { name: "Traduzioni neutre rispetto al genere", labels: ["Senza istruzioni", "Con pochi esempi nel prompt"], values: [3, 67] },
], Object.assign({}, chartBase, {
  x: 0.5, y: 1.15, w: 4.6, h: 3.5, barDir: "col", barGapWidthPct: 55, chartColors: [HEX.accent4, HEX.accent2],
  valAxisMaxVal: 100, dataLabelFormatCode: "0\"%\"", valAxisLabelFormatCode: "0\"%\"", showLegend: false,
  showTitle: true, title: "GPT-4, traduzione inglese → italiano", titleFontSize: 13, titleColor: HEX.dk1,
  objectName: "grafico traduzione neutra",
}));
s.addText("dal 3% al 65–70%", tb({ x: 5.5, y: 1.3, w: 4.0, h: 0.7, fontSize: 32, bold: true, color: BLUE }));
s.addText("delle traduzioni diventano neutre rispetto al genere quando il prompt mostra qualche esempio di come farlo.",
  tb({ x: 5.5, y: 2.05, w: 4.0, h: 0.9, fontSize: 15 }));
s.addText("Prompt", tb({ x: 5.5, y: 3.2, w: 0.8, h: 0.32, fontSize: 12, bold: true, color: BROWN, valign: "middle" }));
chips(s, ["the", "students"], 6.3, 3.2);
s.addText("Risposta", tb({ x: 5.5, y: 3.65, w: 0.8, h: 0.32, fontSize: 12, bold: true, color: BROWN, valign: "middle" }));
chip(s, "gli studenti", 6.3, 3.65, { line: GREY, color: GREY });
s.addText("→", tb({ x: 7.55, y: 3.65, w: 0.3, h: 0.32, fontSize: 16, color: BLUE, align: "center", valign: "middle" }));
chip(s, "la classe", 7.95, 3.65, { line: BLUE, color: BLUE, bold: true });
source(s, "Fonti: Savoldi et al. 2024 (gruppo FBK, Trento); benchmark GeNTE, Piergentili et al. 2023, EMNLP. Esempio di traduzione illustrativo.");
s.addNotes("Lavori del gruppo FBK di Trento. Senza istruzioni DeepL, Amazon Translate e GPT-4 producono forme neutre solo nel 3% circa dei casi; con pochi esempi nel prompt GPT-4 arriva al 65–70%. Il grafico usa 67 come valore centrale. Sede del lavoro 2024 da verificare. Messaggio: la potenzialità c'è, ma dipende da chi scrive il prompt.");

// 21 · cosa possiamo fare
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Le potenzialità" });
s.addText("Cosa può fare chi comunica", { placeholder: "title" });
const todo = [
  ["Chiedere esplicitamente", "Dire al modello che lingua inclusiva vogliamo, con esempi: da solo sceglie la strada più battuta."],
  ["Rileggere sempre", "Il bias passa dallo stile e dalle frasi inventate: cerchiamolo nei dettagli, non negli insulti."],
  ["Pretendere trasparenza", "Chiedere di quali fonti si nutre il modello: l'AI Act ne prevede la sintesi pubblica."],
  ["Coinvolgere le comunità", "Chi è nelle code della distribuzione sa riconoscere ciò che il modello cancella."],
];
todo.forEach(([h, d], i) => {
  const x = 0.5 + (i % 2) * 4.6, y = 1.2 + Math.floor(i / 2) * 1.75;
  card(s, x, y, 4.4, 1.55, "azione " + h);
  s.addShape(pres.shapes.OVAL, { x: x + 0.22, y: y + 0.25, w: 0.5, h: 0.5, fill: { color: i % 2 ? PINK : BLUE }, line: { type: "none" }, objectName: "num " + h });
  s.addText(String(i + 1), tb({ x: x + 0.22, y: y + 0.25, w: 0.5, h: 0.5, fontSize: 18, bold: true, color: WHITE, align: "center", valign: "middle" }));
  s.addText(h, tb({ x: x + 0.9, y: y + 0.22, w: 3.3, h: 0.4, fontSize: 17, bold: true }));
  s.addText(d, tb({ x: x + 0.9, y: y + 0.65, w: 3.3, h: 0.8, fontSize: 13, color: BROWN }));
});
s.addNotes("Quattro azioni concrete per giornaliste, giornalisti e comunicatori. Collegamenti: chiedere (FBK, traduzione neutra), rileggere (Wan, Kotek), trasparenza (AI Act art. 53, UNESCO 2024), comunità (Ovalle 2023, Dev 2021: dataset costruiti con le persone trans e non binarie).");

// 22 · chiusura
pres.addSection({ title: "Chiusura" });
s = pres.addSlide({ masterName: "TITOLO", sectionTitle: "Chiusura" });
s.addText("Educarle meglio tocca a noi", { placeholder: "title" });
s.addText("Il riccio mangia quello che gli diamo. E ci restituisce le parole che gli abbiamo insegnato.", { placeholder: "body" });
chips(s, ["Grazie"], 0.6, 4.3, { fill: INK, line: SKIN, color: SKIN, fs: 16, h: 0.42, w: 1.3 });
s.addText("Ilaria Fiorini", tb({ x: 2.1, y: 4.3, w: 4, h: 0.42, fontSize: 14, color: WHITE, valign: "middle" }));
s.addNotes("Chiusura: riprendere la frase iniziale. Non sono macchine cattive, sono educate male; e l'educazione passa anche dal modo in cui le usiamo e da ciò che pretendiamo da chi le costruisce.");

// 23 · fonti
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Chiusura" });
s.addText("Fonti", { placeholder: "title" });
const refs1 = [
  "Bolukbasi et al. (2016), NeurIPS",
  "Caliskan, Bryson & Narayanan (2017), Science",
  "Dev et al. (2021), EMNLP",
  "Dodge et al. (2021), EMNLP",
  "Hofmann et al. (2024), Nature",
  "Kotek, Dockum & Sun (2023), ACM CI",
  "Kudo & Richardson (2018), EMNLP",
  "Obermeyer et al. (2019), Science",
  "Ovalle et al. (2023), ACM FAccT",
];
const refs2 = [
  "Petrov et al. (2023), NeurIPS",
  "Santurkar et al. (2023), ICML",
  "Savoldi et al. (2021), TACL; Savoldi et al. (2024)",
  "Piergentili et al. (2023), EMNLP",
  "Sennrich, Haddow & Birch (2016), ACL",
  "Sharma et al. (2024), ICLR",
  "Shumailov et al. (2024), Nature",
  "UNESCO & IRCAI (2024)",
  "Wan et al. (2023), Findings of EMNLP",
  "Reg. (UE) 2024/1689 (AI Act), consolidato 2026",
];
s.addText(refs1.map((r, i) => ({ text: r, options: { breakLine: i < refs1.length - 1 } })), tb({ x: 0.5, y: 1.2, w: 4.4, h: 3.8, fontSize: 13, paraSpaceAfter: 4 }));
s.addText(refs2.map((r, i) => ({ text: r, options: { breakLine: i < refs2.length - 1 } })), tb({ x: 5.1, y: 1.2, w: 4.4, h: 3.8, fontSize: 13, paraSpaceAfter: 4 }));
s.addNotes("Schede complete e indici di affidabilità nel documento 'Sintesi delle fonti – Seminario sull'etica degli LLM'.");

(async () => {
  await pres.writeFile({ fileName: "maleducate-artificiali_bozza.pptx" });
  await applyTheme("maleducate-artificiali_bozza.pptx", THEME);
  console.log("ok");
})();
