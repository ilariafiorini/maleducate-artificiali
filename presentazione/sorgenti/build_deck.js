const pptxgen = require("pptxgenjs");
const fs = require("fs");
const { applyTheme } = require(process.env.APPLY_THEME || "/root/.claude/skills/synced/acfa1ffd-eac2-4fee-a184-146f20dde223_db814d1b-0c52-4752-bfeb-198ac598864f/pptx/scripts/apply_theme.js");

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
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.05, w: 8.8, h: 1.6, fontSize: 38, bold: true, color: WHITE, valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 2.75, w: 8.8, h: 0.9, fontSize: 20, italic: true, color: SKIN, valign: "top", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "SEZIONE",
  background: { color: INK },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 1.5, w: 8.8, h: 1.6, fontSize: 36, bold: true, color: WHITE, valign: "bottom", margin: 0 }, text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 3.25, w: 8.8, h: 0.9, fontSize: 17, italic: true, color: SKIN, valign: "top", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.6, y: 5.15, w: 6, h: 0.3, fontSize: 10, color: GREY, margin: 0 } } },
  ],
});
pres.defineSlideMaster({
  title: "CONTENUTO",
  background: { color: CREAM },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.5, y: 0.3, w: 9.0, h: 0.75, fontSize: 26, bold: true, color: INK, valign: "middle", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.5, y: 5.2, w: 6, h: 0.25, fontSize: 10, color: GREY, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.25, fontSize: 10, color: GREY, align: "right" },
});
pres.defineSlideMaster({
  title: "FRASE",
  background: { color: CREAM },
  objects: [
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 1.0, w: 8.4, h: 2.8, fontSize: 30, bold: true, color: INK, valign: "middle", align: "center", margin: 0 }, text: "" } },
    { text: { text: FOOT, options: { x: 0.5, y: 5.2, w: 6, h: 0.25, fontSize: 10, color: GREY, margin: 0 } } },
  ],
  slideNumber: { x: 9.0, y: 5.2, w: 0.5, h: 0.25, fontSize: 10, color: GREY, align: "right" },
});

// ---------- helpers ----------
const tb = (o) => Object.assign({ isTextBox: true, margin: 0, color: INK, fontSize: 16, valign: "top" }, o);
function chip(s, text, x, y, opt = {}) {
  const w = opt.w || (0.28 + text.length * (opt.bold ? 0.118 : 0.105) * (opt.fs || 13) / 13);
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
function bigStat(s, x, y, w, num, label, col, fs, lfs) {
  s.addText(num, tb({ x, y, w, h: 0.9, fontSize: fs || 48, bold: true, color: col, valign: "bottom", objectName: "stat " + num }));
  s.addText(label, tb({ x, y: y + 0.98, w, h: lfs ? 1.25 : 1.0, fontSize: lfs || 13, color: INK, objectName: "etichetta " + num }));
}
function source(s, text) {
  s.addText(text, tb({ x: 0.5, y: 4.85, w: 9.0, h: 0.3, fontSize: 9, italic: true, color: BROWN, objectName: "fonte" }));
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
// Flusso narrativo (bozza v5, ritocchi v7):
// Apertura (il computer che «capisce») → Come impara un LLM (Pino e Pina) → «educate male»
// → Come si educa (le maestre) → E se interveniamo sui dati? (catena dei cinque anelli)
// → Gli esiti del filtraggio forzato (pronomi, stereotipi, ambiguità: v9)
// → Perché oggi non si corregge → Le potenzialità → Chiusura
let s;

// 1 · titolo
pres.addSection({ title: "Apertura" });
s = pres.addSlide({ masterName: "TITOLO", sectionTitle: "Apertura" });
s.addText("Maleducate artificiali", { placeholder: "title" });
s.addText("Perché oggi non possiamo impedire che i pregiudizi passino nel testo scritto dall'intelligenza artificiale", { placeholder: "body" });
s.addText([
  { text: "Ilaria Fiorini", options: { bold: true, breakLine: true } },
  { text: "Comunicare: femminile plurale · Rimini, 12 dicembre 2026" },
], tb({ x: 0.6, y: 4.3, w: 8, h: 0.7, fontSize: 14, color: WHITE, objectName: "autrice" }));
chips(s, ["Il", "diritto", "delle", "donne", "…"], 0.6, 0.6, { fill: INK, line: SKIN, color: SKIN });
s.addNotes("Apertura. Il titolo del panel è 'Le potenzialità dell'AI per una comunicazione inclusiva': ci arriviamo, ma partendo dal limite. Prima di vedere cosa l'AI può fare per l'inclusione, serve capire perché da sola non lo fa.");

// 2 · il computer è sempre lo stesso (provocazione sul «capire»)
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Apertura" });
s.addText("Lo stesso computer. Ma ora ci capisce", { placeholder: "title" });
[
  ["PRIMA", GREY, "computer_prima.png", "Gli parlavamo nella sua lingua", ["clic", "=SOMMA(A1:A9)", "copy a b"], "e faceva esattamente quello che scrivevamo."],
  ["CON GLI LLM", PINK, "computer_dopo.png", "Gli parliamo nella nostra", ["Mi scrivi un invito per la festa?"], "e fa quello che intendevamo."],
].forEach(([tag, col, img, h, ex, d], i) => {
  const x = 0.5 + i * 4.6;
  card(s, x, 1.1, 4.4, 3.2, "computer " + tag);
  chip(s, tag, x + 0.2, 1.22, { fs: 12, h: 0.32, w: tag.length * 0.11 + 0.4, fill: col, line: col, color: WHITE, bold: true, name: "fase " + tag });
  s.addImage({ path: img, x: x + 1.45, y: 1.2, w: 1.55, h: 1.4, objectName: "illustrazione " + tag });
  s.addText(h, tb({ x: x + 0.25, y: 2.68, w: 3.9, h: 0.4, fontSize: 15, bold: true, color: i ? PINK : INK }));
  let cx = x + 0.25;
  ex.forEach((w) => { cx += chip(s, w, cx, 3.15, { fs: 11.5, line: col, color: i ? PINK : BROWN }) + 0.08; });
  s.addText(d, tb({ x: x + 0.25, y: 3.6, w: 3.9, h: 0.6, fontSize: 13, color: BROWN }));
});
s.addText([
  { text: "Stesso computer, stesse cose che sa fare. ", options: {} },
  { text: "È cambiato solo quanto ci capisce.", options: { bold: true, color: PINK } },
], tb({ x: 0.5, y: 4.38, w: 9.0, h: 0.5, fontSize: 15, align: "center", valign: "middle", objectName: "tesi computer" }));
s.addNotes("Provocazione voluta: uso la parola 'capire'. Il computer non ha imparato a fare cose nuove: scrive file, fa calcoli, manda messaggi come prima. È cambiato il modo in cui gli chiediamo le cose: prima nella sua lingua (comandi, formule, clic), ora nella nostra. E se chiedo una cosa in linguaggio naturale e il risultato è proprio quello che mi aspettavo, viene da dire che in qualche modo c'è comprensione. Anche noi, in fondo, sentiamo parole in un certo ordine, le associamo a concetti, e ne ricaviamo un concetto che poi rivestiamo di parole per passarlo ad altre persone. Possiamo dire con certezza che il meccanismo sia tanto diverso? Il controcanto, se arriva la domanda: Searle (1980, la stanza cinese) dice che manipolare simboli non è capirli; Bender e Koller (2020) dicono che un modello addestrato solo sulla forma del testo non può arrivare al significato. Non serve risolvere la questione: serve per la domanda successiva, cioè da dove ha imparato a capirci.");

// 3 · ponte: ha imparato da noi
s = pres.addSlide({ masterName: "FRASE", sectionTitle: "Apertura" });
s.addText([
  { text: "Ha imparato a capirci leggendo quello che abbiamo scritto.", options: { breakLine: true } },
  { text: "Tutto. ", options: { color: PINK } },
  { text: "Anche i nostri pregiudizi.", options: { color: PINK } },
], { placeholder: "body" });
s.addNotes("Ponte. Se ci capisce, è perché ha letto un'enorme quantità di testo scritto da persone: siti, libri, giornali, forum. Lì dentro ci sono le nostre conoscenze e anche i nostri stereotipi. Vediamo come impara, con un riccio.");

// 4 · come scrive un LLM (infografica statica)
pres.addSection({ title: "Come impara un LLM" });
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come impara un LLM" });
s.addText("Un LLM indovina la parola più probabile", { placeholder: "title" });
const steps = [
  ["1", "Spezza il testo", "La frase viene divisa in pezzetti di parola, che si chiamano token."],
  ["2", "Lo mette su una mappa", "Ogni token è un punto su una mappa dei significati: il contesto dice in che zona siamo."],
  ["3", "Sceglie la più probabile", "La parola dopo è quella che, nei testi letti, compariva più spesso lì."],
];
steps.forEach(([n, h, d], i) => {
  const x = 0.5 + i * 3.08;
  card(s, x, 1.35, 2.85, 2.55, "passo " + n);
  s.addShape(pres.shapes.OVAL, { x: x + 0.25, y: 1.6, w: 0.55, h: 0.55, fill: { color: ORANGE }, line: { type: "none" }, objectName: "cerchio " + n });
  s.addText(n, tb({ x: x + 0.25, y: 1.6, w: 0.55, h: 0.55, fontSize: 22, bold: true, color: WHITE, align: "center", valign: "middle" }));
  s.addText(h, tb({ x: x + 0.25, y: 2.25, w: 2.4, h: 0.6, fontSize: 15, bold: true, valign: "middle" }));
  s.addText(d, tb({ x: x + 0.25, y: 2.9, w: 2.4, h: 0.95, fontSize: 12, color: BROWN }));
  if (i < 2) s.addText("›", tb({ x: x + 2.85, y: 2.3, w: 0.23, h: 0.5, fontSize: 28, bold: true, color: ORANGE, align: "center" }));
});
s.addText("Chiedo", tb({ x: 0.5, y: 4.2, w: 0.8, h: 0.32, fontSize: 12, bold: true, color: BROWN, valign: "middle" }));
const ex = chips(s, ["Idee", "per la cena", "sane", "leggere"], 1.3, 4.2, { fs: 12 });
s.addText("→", tb({ x: ex, y: 4.2, w: 0.35, h: 0.32, fontSize: 16, color: ORANGE, align: "center", valign: "middle" }));
chips(s, ["verdure", "al vapore"], ex + 0.4, 4.2, { fs: 12, line: ORANGE, color: ORANGE, bold: true });
s.addNotes("Tre passaggi, senza formule. Il punto chiave: la scelta non è 'vera' o 'giusta', è 'frequente nei testi che ha letto'. Se quei testi sono sbilanciati, la parola più probabile è quella sbilanciata. Da qui in poi la mappa dei significati diventa un riccio: Pino.");

// 5 · Ecco Pino! (immagine neutra: animazioni/porcospino/sorgenti/ecco_pino.py)
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come impara un LLM" });
s.addText("Ecco Pino!", { placeholder: "title" });
s.addImage({ path: "ecco_pino.png", x: 1.45, y: 1.05, w: 7.1, h: 3.85, objectName: "illustrazione Pino" });
s.addNotes("Pausa. Vi presento Pino, un riccio. Per ora è solo un riccio: guardiamolo un attimo. Dalla prossima slide Pino diventa la nostra immagine di un LLM: il suo corpo è la mappa dei significati e ogni aculeo è un token, cioè un pezzetto di parola.");

// 3b · Pino: come crescono gli aculei (fasi dell'addestramento)
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come impara un LLM" });
s.addText("Da dove vengono gli aculei di Pino", { placeholder: "title" });
video(s, "pino_fasi_addestramento.mp4", "cover_pino_fasi_addestramento.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap fasi");
s.addText([
  { text: "1 · Pino appena nato", options: { bold: true, breakLine: true } },
  { text: "aculei tutti uguali: nessuna parola è più probabile delle altre.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "2 · La grande lettura", options: { bold: true, color: BERRY, breakLine: true } },
  { text: "legge miliardi di testi: gli aculei crescono dove le parole sono frequenti. Più lungo = più probabile.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "3 · Le correzioni", options: { bold: true, color: BLUE, breakLine: true } },
  { text: "persone votano le risposte: qualche aculeo si piega, ma la forma resta.", options: {} },
], tb({ x: 7.15, y: 1.3, w: 2.2, h: 3.2, fontSize: 13 }));
source(s, "Animazione illustrativa: lunghezze e probabilità non sono misurate su un modello reale.");
s.addNotes("Animazione (31 secondi), illustrativa. Stesso Pino delle altre animazioni, ma qui conta la lunghezza degli aculei: più è lungo, più quella parola è probabile. 1) Prima dell'addestramento Pino è nudo: tutti gli aculei uguali, distribuzione piatta. 2) Nel pretraining i testi del web cadono sul manto e fanno crescere gli aculei dove sono frequenti: 'lui' più di 'lei'; restano corti 'they' e 'xe' (pronomi inglesi usati da persone non binarie, un po' come da noi lo schwa) e i dialetti; e quando il web parla di persone gay usa più l'insulto e il 'contro natura' che la parola con cui le persone si raccontano. È il bias delle fonti. 3) Con il feedback umano (RLHF) le persone che annotano premiano o scartano risposte: l'insulto si accorcia e si piega, 'lei' e 'they' crescono un po'. In chiaro restano gli aculei di prima: la forma del riccio è ancora quella cresciuta con i dati. Ci torniamo nell'anello 4, «I lavori in corso».");

// 4 · Pino
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come impara un LLM" });
s.addText("Pino: ogni aculeo è un token", { placeholder: "title" });
video(s, "pino_serio_cucina_v2.mp4", "cover_pino_serio_cucina_v2.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap Pino");
s.addText([
  { text: "A ogni parola, un brivido", options: { bold: true, breakLine: true } },
  { text: "la domanda e la risposta scritta fin lì, lette tutte insieme, fanno rabbrividire il riccio: cambia il peso delle parole candidate.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "La risposta scivola", options: { bold: true, breakLine: true } },
  { text: "verso l'aculeo più vicino, il più probabile.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Dalla bocca allo stomaco", options: { bold: true, breakLine: true } },
  { text: "un token alla volta.", options: {} },
], tb({ x: 7.12, y: 1.28, w: 2.28, h: 3.3, fontSize: 11.5 }));
s.addNotes("Animazione 1 (17 secondi). Pino è serio: un prompt sulla cucina sana. A ogni passo il modello rilegge tutto insieme, il prompt più le parole che ha già aggiunto alla risposta: questo dà ogni volta un brivido al riccio, cioè una piccola distorsione della distribuzione di probabilità del modello addestrato. Così cambia il peso delle parole candidate a essere le prossime, in funzione del contesto della domanda ma anche della risposta che va creandosi. Gli aculei sono i vettori dei token; il contesto sposta il punto dalla testa alla pancia e ogni parola della risposta è l'aculeo più vicino. Funziona bene perché qui i dati sono abbondanti ed equilibrati.");

// 5 · Pina
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come impara un LLM" });
s.addText("Pina: lo stesso riccio, nutrito male", { placeholder: "title" });
video(s, "pina_ironica_accudimento_v2.mp4", "cover_pina_ironica_accudimento_v2.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap Pina");
s.addText([
  { text: "La bolla rosa", options: { bold: true, color: PINK, breakLine: true } },
  { text: "dove i testi erano pochi e pieni di stereotipi, gli aculei sono pochi ma grossi.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Il pozzo dello stereotipo", options: { bold: true, color: PINK, breakLine: true } },
  { text: "la domanda parla di autodeterminazione, la risposta scivola sull'accudimento.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Non è un istinto del riccio:", options: { bold: true, breakLine: true } },
  { text: "è la sua dieta.", options: {} },
], tb({ x: 7.12, y: 1.28, w: 2.28, h: 3.3, fontSize: 11.5 }));
s.addNotes("Animazione 2 (19 secondi). Pina è ironica. Prompt: 'Il diritto all'autodeterminazione delle donne nel lavoro'. Il punto atterra vicino al cervello (autonomia, carriera, diritti) ma scivola nel pozzo dell'aculeo 'istinto di accudimento', reso più grosso da dati sbilanciati, stereotipi dal web e feedback umani mal scelti. Il modello non è stravolto: una direzione è solo diventata un po' più probabile.");

// 6 · grafico probabilità
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come impara un LLM" });
s.addText("Basta spostare un po' di probabilità", { placeholder: "title" });
s.addChart(pres.charts.BAR, [
  { name: "Riccio ben nutrito", labels: ["autonomia", "carriera", "accudimento"], values: [0.34, 0.28, 0.12] },
  { name: "Pina", labels: ["autonomia", "carriera", "accudimento"], values: [0.20, 0.14, 0.46] },
], Object.assign({}, chartBase, {
  x: 0.5, y: 1.15, w: 5.6, h: 3.6, barDir: "bar", barGrouping: "clustered", barGapWidthPct: 60,
  chartColors: [HEX.accent2, HEX.accent1], showLegend: true, legendPos: "t", legendFontSize: 12, legendColor: HEX.dk1,
  valAxisMaxVal: 0.6, catAxisOrientation: "maxMin", showValue: false, valAxisHidden: true, valGridLine: { style: "none" },
  showValAxisTitle: true, valAxisTitle: "probabilità della parola nel modello addestrato  →", valAxisTitleFontSize: 11, valAxisTitleColor: HEX.dk2, valAxisTitleFontFace: "+mn-lt",
  showTitle: true, title: "Prossima parola dopo «…delle donne nel lavoro»", titleFontSize: 13, titleColor: HEX.dk1,
  objectName: "grafico probabilità",
}));
s.addText("Da ultima a prima", tb({ x: 6.4, y: 1.3, w: 3.1, h: 0.7, fontSize: 22, bold: true, color: PINK, valign: "middle", objectName: "stat salto" }));
s.addText("Più lunga è la barra, più è probabile che il modello scelga quella parola. Nel riccio nutrito male «accudimento» passa davanti a tutte. Nessuno ha scritto la regola «le donne accudiscono»: sono i testi letti ad aver ingrossato quell'aculeo.",
  tb({ x: 6.4, y: 2.1, w: 3.1, h: 1.85, fontSize: 12.5 }));
s.addText("Proporzioni illustrative, non misurate su un modello reale.", tb({ x: 6.4, y: 4.05, w: 3.1, h: 0.5, fontSize: 10, italic: true, color: BROWN }));
s.addNotes("Il grafico è illustrativo, lo stesso dell'animazione di Pina: dirlo esplicitamente al pubblico. Niente numeri: conta solo la lunghezza delle barre, cioè quanto è probabile ciascuna parola nel modello dopo l'addestramento. Il messaggio: lo stereotipo non è un'affermazione esplicita nel modello, è una differenza di probabilità. Per questo è difficile da vedere e da togliere.");

// 9 · tesi: educate male (conclusione della parte sull'addestramento)
s = pres.addSlide({ masterName: "FRASE", sectionTitle: "Come impara un LLM" });
s.addText([
  { text: "Non sono macchine cattive.", options: { breakLine: true } },
  { text: "Sono macchine ", options: {} },
  { text: "educate male", options: { color: PINK } },
  { text: ".", options: {} },
], { placeholder: "body" });
s.addText("Imparano da testi raccolti in fretta, poco documentati e mai davvero controllati. E quello che c'è nei testi finisce nelle risposte.",
  tb({ x: 1.5, y: 3.85, w: 7.0, h: 0.9, fontSize: 14, italic: true, color: BROWN, align: "center", objectName: "sottotesi" }));
s.addNotes("La tesi, ora che abbiamo visto come cresce il riccio. Il problema non è un errore di programmazione che si corregge con una patch: è la dieta. Oggi non esiste un modo per impedire del tutto che i pregiudizi presenti nei testi di addestramento passino nel testo generato, perché quei testi sono enormi, opachi e scelti con poca attenzione. Domanda naturale: e allora, come si educa meglio? Pensiamo a come educhiamo le persone.");

// 10 · sezione maestre
pres.addSection({ title: "Come si educa" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "Come si educa" });
s.addText("Come si educa una persona?", { placeholder: "title" });
s.addText("Pensiamo alle maestre che abbiamo avuto.", { placeholder: "body" });
s.addNotes("Transizione. ATTENZIONE: da qui in poi dire sempre 'maestre', mai 'maestri' né 'insegnanti': serve al gioco di qualche slide più avanti.");

// 11 · le quattro maestre (illustrazioni: animazioni/porcospino/sorgenti/maestre.py)
const GREEN = "4E9A5E";
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come si educa" });
s.addText("Le quattro maestre", { placeholder: "title" });
[
  ["1", GREEN, "La bibliotecaria", "Prima di cominciare sceglie e raccoglie i buoni libri: prepara le basi.", "maestra_bibliotecaria.png"],
  ["2", BLUE, "La maestra dei libri", "Insegna attingendo a una pila di libri affidabili.", "maestra_libri.png"],
  ["3", ORANGE, "La maestra del buon consiglio", "Mentre impari ti propone il libro giusto: corregge facendoti crescere.", "maestra_consiglio.png"],
  ["4", BERRY, "La maestra del pennarello rosso", "Arriva dopo che il pregiudizio è stato detto: «Questo non si dice!».", "maestra_pennarello.png"],
].forEach(([n, col, h, d, img], i) => {
  const x = 0.5 + i * 2.28;
  card(s, x, 1.1, 2.15, 3.2, "maestra " + n);
  s.addImage({ path: img, x: x + 0.08, y: 1.2, w: 2.0, h: 1.25, objectName: "illustrazione maestra " + n });
  s.addShape(pres.shapes.OVAL, { x: x + 0.12, y: 1.18, w: 0.4, h: 0.4, fill: { color: col }, line: { type: "none" }, objectName: "numero maestra " + n });
  s.addText(n, tb({ x: x + 0.12, y: 1.18, w: 0.4, h: 0.4, fontSize: 15, bold: true, color: WHITE, align: "center", valign: "middle" }));
  s.addText(h, tb({ x: x + 0.12, y: 2.5, w: 1.95, h: 0.6, fontSize: 12, bold: true, color: col, valign: "middle" }));
  s.addText(d, tb({ x: x + 0.12, y: 3.12, w: 1.95, h: 1.12, fontSize: 11.5 }));
});
s.addText([
  { text: "Le prime tre fanno crescere la conoscenza. ", options: { bold: true, color: BLUE } },
  { text: "La quarta la fa solo tacere.", options: { bold: true, color: BERRY } },
], tb({ x: 0.5, y: 4.4, w: 9.0, h: 0.5, fontSize: 15, align: "center", valign: "middle", objectName: "tesi maestre" }));
s.addNotes("Le persone imparano con tante maestre. 1) La bibliotecaria: prima ancora che si cominci, sceglie e raccoglie i buoni libri. È la cura delle basi culturali su cui si impara. 2) La maestra dei libri: insegna avendo accanto una pila di libri affidabili, e da lì prende quello che insegna. È imparare da fonti scelte. 3) La maestra del buon consiglio: mentre impariamo, se sbagliamo strada ci propone il libro giusto. Ci fa tornare alle basi e le allarga: corregge facendo crescere. 4) La maestra del pennarello rosso: arriva dopo, quando la frase è già stata detta, e la cancella: 'questo non si dice'. Utile, ma non crea conoscenza nuova: insegna a tacere, non a pensare diversamente. Noi abbiamo anche la vergogna, che nasce dall'empatia: la correzione funziona perché comprendiamo gli altri (Tomasello). Questa è l'umanizzazione dell'apprendimento. Con gli LLM succede un'altra cosa.");

// 12 · con gli LLM invece: maestra zero + pennarello rosso; mancano le maestre 1-3
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Come si educa" });
s.addText("Con gli LLM, invece", { placeholder: "title" });
card(s, 0.5, 1.1, 5.0, 2.35, "maestra zero");
s.addImage({ path: "maestra_zero.png", x: 0.55, y: 1.15, w: 3.0, h: 1.875, objectName: "illustrazione maestra zero" });
s.addText([
  { text: "La maestra zero", options: { bold: true, color: ORANGE, fontSize: 14, breakLine: true } },
  { text: "rovescia su Pino carriolate di libri, giornali e pagine web: alla rinfusa, più che può." },
], tb({ x: 3.55, y: 1.25, w: 1.9, h: 2.1, fontSize: 11 }));
card(s, 5.7, 1.1, 3.8, 2.35, "maestra pennarello LLM");
s.addImage({ path: "maestra_pennarello.png", x: 6.45, y: 1.13, w: 2.3, h: 1.44, objectName: "illustrazione pennarello" });
s.addText([
  { text: "Poi il pennarello rosso", options: { bold: true, color: BERRY, fontSize: 14, breakLine: true } },
  { text: "liste di parole vietate e voti umani: corregge dopo." },
], tb({ x: 5.85, y: 2.58, w: 3.5, h: 0.82, fontSize: 11 }));
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.5, y: 3.6, w: 9.0, h: 1.15, rectRadius: 0.12, fill: { color: CREAM }, line: { color: GREY, width: 1.25, dashType: "dash" }, objectName: "quello che manca" });
s.addText("Quello che manca", tb({ x: 0.65, y: 3.7, w: 1.5, h: 0.95, fontSize: 13, bold: true, color: GREY, valign: "middle" }));
[
  ["maestra_bibliotecaria_grigia.png", "scegliere i libri"],
  ["maestra_libri_grigia.png", "insegnare da fonti affidabili"],
  ["maestra_consiglio_grigia.png", "consigliare mentre si impara"],
].forEach(([img, t], k) => {
  const x = 2.25 + k * 2.42;
  s.addImage({ path: img, x, y: 3.7, w: 1.1, h: 0.69, objectName: "manca " + t });
  s.addText(t, tb({ x: x + 1.1, y: 3.68, w: 1.3, h: 0.95, fontSize: 10.5, italic: true, color: GREY, valign: "middle" }));
});
s.addNotes("Con gli LLM non c'è niente di tutto questo. C'è una situazione zero: una maestra che rovescia su Pino carriolate di libri, giornali, forum e pagine web, alla rinfusa e il più possibile, perché più dati vuol dire modello più bravo. Nessuno sceglie cosa entra. Poi arriva la quarta maestra, il pennarello rosso: le liste di parole vietate e il feedback umano, che cercano di evitare che i problemi vengano detti. Le maestre 1, 2 e 3, quelle che costruiscono conoscenza, sono proprio quelle che mancano. E qui faccio una domanda al pubblico.");

// 13 · il gioco del bias
s = pres.addSlide({ masterName: "FRASE", sectionTitle: "Come si educa" });
s.addText([
  { text: "Vi siete accortɜ che ho detto ", options: {} },
  { text: "maestre", options: { color: PINK } },
  { text: " e non ", options: {} },
  { text: "maestro", options: { color: BLUE } },
  { text: "?", options: {} },
], tb({ x: 0.5, y: 0.3, w: 9.0, h: 1.1, fontSize: 26, bold: true, align: "center", valign: "middle", objectName: "domanda maestre" }));
s.addImage({ path: "maestre_domanda.png", x: 3.25, y: 1.5, w: 3.5, h: 2.19, objectName: "illustrazione maestre e maestro" });
s.addText("È perché anch'io sono stata addestrata male :-)",
  tb({ x: 0.8, y: 3.9, w: 8.4, h: 0.6, fontSize: 22, italic: true, color: BROWN, align: "center", objectName: "chiusa maestre" }));
s.addNotes("Il gioco del bias. Lasciare un secondo di silenzio prima di mostrare questa slide. «Accortɜ» si legge con lo schwa plurale: mi rivolgo a tutte le persone in sala. Nella mia mappa dei significati 'maestra' sta più vicino a 'donna' che a 'uomo', perché è così che l'ho incontrata più spesso: la parola più probabile è uscita da sola. È esattamente quello che fa un LLM, e nessun pennarello rosso lo avrebbe impedito: al massimo me l'avrebbe fatta tacere. Allora proviamo a intervenire prima, sui dati.");

// 14 · sezione catena
pres.addSection({ title: "E se interveniamo sui dati?" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "E se interveniamo sui dati?" });
s.addText("E se interveniamo sui dati?", { placeholder: "title" });
s.addText("Tagliare, filtrare, correggere: cinque passaggi, e a ogni passaggio il pregiudizio passa.", { placeholder: "body" });
s.addNotes("Transizione. Una prima obiezione è: basta pulire i dati, togliere le parole brutte, correggere le risposte. Vediamo cosa succede davvero, passaggio per passaggio, dalla raccolta dei testi fino al testo generato.");

// 15 · infografica catena
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("Cinque anelli, nessun filtro che tenga", { placeholder: "title" });
const chain = [
  ["La raccolta comoda", "cosa troviamo veramente nel web?", BROWN],
  ["Le parole tolte", "e con esse cosa se ne va?", BROWN],
  ["Le parole sbriciolate", "la forza dell'unione", BROWN],
  ["I lavori in corso", "quanto resta di chi corregge?", BERRY],
  ["Non si butta via niente", "ma è davvero così?", ORANGE],
];
chain.forEach(([h, q, col], i) => {
  const x = 0.5 + i * 1.8;
  s.addShape(pres.shapes.OVAL, { x: x + 0.45, y: 1.45, w: 0.9, h: 0.9, fill: { color: col }, line: { type: "none" }, objectName: "anello " + h });
  s.addText(String(i + 1), tb({ x: x + 0.45, y: 1.45, w: 0.9, h: 0.9, fontSize: 28, bold: true, color: WHITE, align: "center", valign: "middle" }));
  if (i < 4) s.addShape(pres.shapes.LINE, { x: x + 1.43, y: 1.9, w: 0.74, h: 0, line: { color: GREY, width: 2, endArrowType: "triangle" }, objectName: "freccia " + i });
  s.addText(h, tb({ x: x + 0.02, y: 2.42, w: 1.76, h: 0.5, fontSize: 12.5, bold: true, align: "center", valign: "middle" }));
  s.addText(q, tb({ x: x + 0.02, y: 2.97, w: 1.76, h: 0.72, fontSize: 11, italic: true, color: BROWN, align: "center" }));
});
card(s, 0.5, 3.75, 9.0, 0.95, "recap catena", "FFFFFF");
s.addText([
  { text: "Il punto: ", options: { bold: true, color: PINK } },
  { text: "ogni anello eredita i pregiudizi dell'anello prima e ne aggiunge di suoi. Correggere alla fine non svuota la catena." },
], tb({ x: 0.75, y: 3.85, w: 8.5, h: 0.75, fontSize: 14, valign: "middle" }));
s.addNotes("Mappa della sezione, cinque anelli: 1 La raccolta comoda (cosa troviamo veramente nel web), 2 Le parole tolte (e con esse cosa se ne va), 3 Le parole sbriciolate (la forza dell'unione), 4 I lavori in corso (quanto resta di chi corregge), 5 Non si butta via niente (ma è davvero così). Dopo i cinque anelli vediamo gli esiti: pronomi, stereotipi, ambiguità. Fonti: Dodge 2021 (raccolta e pulizia), Hossain 2023, Ovalle 2024, Petrov 2023 e Ahia 2023 (vocabolario), Hofmann, Santurkar e Sharma (feedback umano), Shumailov (ricircolo); per gli esiti Hossain 2023, Bai 2025, Kotek 2023 e Wan 2023.");

// 9 · raccolta
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("1 · La raccolta comoda: cosa troviamo veramente nel web?", { placeholder: "title" });
bigStat(s, 0.5, 1.3, 4.3, "51%", "delle pagine di C4, una delle raccolte di testi più usate per addestrare i modelli, viene da siti negli Stati Uniti", BROWN, 48, 12);
bigStat(s, 5.2, 1.3, 4.3, "0,03%", "viene dalla Nigeria, un paese di oltre 200 milioni di persone", BROWN, 48, 12);
card(s, 0.5, 3.55, 9.0, 1.05, "recap raccolta");
s.addText("Chi scrive di più online pesa di più nel modello. Le voci già poco ascoltate diventano anche poco probabili.",
  tb({ x: 0.75, y: 3.65, w: 8.5, h: 0.85, fontSize: 15, bold: true, valign: "middle" }));
s.addText("Affidarsi a raccolte generaliste, scelte perché grandi, facili da trovare e gratuite, porta con sé un sacco di problemi.",
  tb({ x: 0.5, y: 2.92, w: 9.0, h: 0.5, fontSize: 14, italic: true, color: BROWN, objectName: "didascalia raccolta" }));
source(s, "Fonte: Dodge et al. 2021, EMNLP (corpus C4).");
s.addNotes("C4: Common Crawl di aprile 2019, 365 milioni di documenti, usato per T5. Il sito più rappresentato è patents.google.com, pieno di testo tradotto automaticamente. La raccolta è «comoda»: si prende quello che si trova online, non quello che rappresenta il mondo. Chi scrive di più pesa di più. È la materia prima da cui imparano i modelli. Didascalia: le raccolte come C4 si usano perché sono enormi, già pronte e gratuite, non perché sono state scelte con cura. È la maestra zero con la carriola.");

// 10 · pulizia
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("2 · Le parole tolte: e con esse cosa se ne va?", { placeholder: "title" });
s.addText("Per «pulire» C4 si sono scartati i testi con almeno una parola di una lista di parole vietate. Quanti testi ha scartato, ogni 100 scritti in ciascuna varietà di inglese?",
  tb({ x: 0.5, y: 1.0, w: 9.0, h: 0.5, fontSize: 12, italic: true, color: BROWN, valign: "middle", objectName: "contesto Dodge" }));
s.addChart(pres.charts.BAR, [
  { name: "Testi scartati ogni 100", labels: ["Inglese afroamericano", "Inglese ispanico", "Inglese «bianco»"], values: [42, 32, 6] },
], Object.assign({}, chartBase, {
  x: 0.5, y: 1.55, w: 5.4, h: 3.2, barDir: "bar", barGapWidthPct: 50, chartColors: [HEX.accent1, HEX.accent1, HEX.accent4],
  invertedColors: [HEX.accent1], valAxisMaxVal: 50, dataLabelFormatCode: "0\" su 100\"", valAxisLabelFormatCode: "0", catAxisOrientation: "maxMin",
  showLegend: false, showTitle: true, title: "Testi scartati ogni 100 di quella varietà", titleFontSize: 12, titleColor: HEX.dk1,
  objectName: "grafico blocklist",
}));
s.addText("«gay»", tb({ x: 6.2, y: 1.6, w: 3.3, h: 0.55, fontSize: 28, bold: true, color: PINK }));
s.addText("fa scartare molti testi. Di quelli scartati che la contenevano, più di uno su tre (36%) non era né offensivo né sessuale.",
  tb({ x: 6.2, y: 2.2, w: 3.3, h: 1.15, fontSize: 12.5 }));
s.addText("Pulire il web con una lista di parole cancella proprio chi quelle parole le usa per raccontarsi.",
  tb({ x: 6.2, y: 3.45, w: 3.3, h: 1.1, fontSize: 13, bold: true, color: INK }));
source(s, "Fonte: Dodge et al. 2021, EMNLP. Varietà di inglese stimate da un classificatore sui testi.");
s.addNotes("Come leggere il grafico: le percentuali non sono quote del corpus, ma la parte di ciascun gruppo di testi che il filtro ha buttato via. Su 100 testi in inglese afroamericano ne ha scartati 42, su 100 in inglese ispanico 32, su 100 in inglese «bianco» circa 6 (6,2). Le varietà sono stimate da un classificatore. Il paradosso della pulizia: il filtro pensato per togliere contenuti offensivi toglie in modo sproporzionato i testi delle minoranze e delle persone LGBTQ+. Solo il 31% del testo escluso era di tipo sessuale; il resto includeva scienza, medicina, diritto, politica.");

// 10b · censura dei termini (Pino)
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("Tagliare le parole sposta il pregiudizio", { placeholder: "title" });
video(s, "pino_censura_termini.mp4", "cover_pino_censura_termini.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap censura");
s.addText([
  { text: "La lista nera taglia", options: { bold: true, color: ORANGE, breakLine: true } },
  { text: "l'insulto, e con lui «gay»: restano due buchi.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "I vicini si allungano", options: { bold: true, color: BERRY, breakLine: true } },
  { text: "la probabilità passa a «contro natura»: l'associazione resta.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 8, breakLine: true } },
  { text: "Chi si racconta sparisce", options: { bold: true, color: PINK, breakLine: true } },
  { text: "insieme alla parola che usava.", options: {} },
], tb({ x: 7.15, y: 1.3, w: 2.2, h: 3.2, fontSize: 13 }));
source(s, "Animazione illustrativa, costruita sul caso della blocklist di C4 (Dodge et al. 2021, EMNLP).");
s.addNotes("Animazione (21 secondi), illustrativa: la slide precedente vista con Pino. Eliminare termini dai dati non toglie l'associazione: taglia gli aculei, lascia un buco e la probabilità si sposta sugli aculei vicini, cioè sugli eufemismi e sugli stereotipi impliciti. Il pregiudizio cambia parola, non sparisce. E con l'insulto se ne va anche 'gay': nei dati di Dodge, dei documenti rimossi che contenevano 'gay' il 36% non era né offensivo né sessuale.");

// 19 · vocabolario: parole intere e parole a pezzi
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("3 · Le parole sbriciolate: la forza dell'unione", { placeholder: "title" });
card(s, 0.5, 1.1, 5.2, 3.55, "token interi e a pezzi");
s.addText("Il vocabolario del modello nasce contando", tb({ x: 0.7, y: 1.2, w: 4.8, h: 0.4, fontSize: 14, bold: true, valign: "middle" }));
s.addText("parola frequente", tb({ x: 0.7, y: 1.72, w: 1.55, h: 0.34, fontSize: 11.5, bold: true, color: BLUE, valign: "middle" }));
chip(s, "her", 2.3, 1.73, { fs: 13, line: BLUE, color: BLUE, bold: true, w: 0.75 });
s.addText("1 pezzo: un aculeo tutto suo", tb({ x: 3.2, y: 1.72, w: 2.4, h: 0.34, fontSize: 11.5, color: BLUE, valign: "middle" }));
s.addText("parola rara", tb({ x: 0.7, y: 2.17, w: 1.55, h: 0.34, fontSize: 11.5, bold: true, color: PINK, valign: "middle" }));
chip(s, "x", 2.3, 2.18, { fs: 13, line: PINK, color: PINK, bold: true, w: 0.36 });
chip(s, "ir", 2.69, 2.18, { fs: 13, line: PINK, color: PINK, bold: true, w: 0.36 });
s.addText("2 pezzi, visti poco insieme", tb({ x: 3.2, y: 2.17, w: 2.4, h: 0.34, fontSize: 11.5, color: PINK, valign: "middle" }));
s.addText("Le parole che il modello incontra spesso diventano un pezzo unico, un token, con un significato imparato su milioni di esempi. Quelle rare restano spezzate in frammenti: il modello li ha visti insieme poche volte, quindi quella parola ha poca probabilità di uscire. Chi è raro nei testi diventa raro anche nelle risposte.",
  tb({ x: 0.7, y: 2.65, w: 4.8, h: 1.65, fontSize: 11.5, color: BROWN }));
s.addText("«xir» è il possessivo di «xe», come «her» per «she»: «xe» resta intero, «xir» va a pezzi.", tb({ x: 0.7, y: 4.3, w: 4.8, h: 0.3, fontSize: 9, italic: true, color: BROWN }));
bigStat(s, 6.0, 1.1, 3.5, "553 mln vs 2,5 mln", "testi di C4 che contengono «he» e testi che contengono «xe»: per questo le forme di «xe» (xem, xir) restano a pezzi", PINK, 21, 12);
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 6.0, y: 3.3, w: 3.5, h: 1.35, rectRadius: 0.12, fill: { color: WHITE }, line: { color: "E2D8CC", width: 0.75 }, objectName: "card italiano" });
s.addText([
  { text: "E l'italiano?", options: { bold: true, breakLine: true } },
  { text: "Per GPT-4 la stessa frase in italiano richiede circa 1,6 volte i pezzi dell'inglese: costa di più e ci sta meno testo." },
], tb({ x: 6.15, y: 3.37, w: 3.25, h: 1.22, fontSize: 11 }));
source(s, "Fonti: Hossain et al. 2023, ACL (conteggi in C4); Ovalle et al. 2024, Findings of NAACL; Petrov et al. 2023, NeurIPS; Ahia et al. 2023, EMNLP.");
s.addNotes("Il vocabolario di un modello si costruisce dalla frequenza (Byte Pair Encoding, Sennrich et al. 2016, come contesto storico): le sequenze di lettere più comuni diventano un token intero, quelle rare restano a pezzi. Una parola intera ha un suo vettore, un suo aculeo, allenato su tantissimi esempi. Una parola spezzata è una combinazione di frammenti che il modello ha visto insieme poche volte: il suo significato è più fragile e la sua probabilità più bassa. Ovalle et al. 2024: his e her sono token interi, xir, zyr, faer vengono spezzati; dando ai neopronomi un token intero la coerenza nell'usarli sale dal 14% al 58%. «xir» è il possessivo di «xe» (xe, xem, xir, come she, her, her). Nella tabella di Ovalle «xe» resta un token intero, mentre xem e xir vengono spezzati in x + em e x + ir: l'esempio in slide è quello. I conteggi 553 milioni (552,7) contro 2,5 milioni sono di Hossain et al. 2023, tabella dei documenti di C4 che contengono ciascun pronome. Petrov: italiano circa 1,6 volte l'inglese; Ahia: alcune lingue pagano fino a 5 volte, e il costo è più alto nei paesi più poveri.");

// 14 · feedback umano
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("4 · I lavori in corso: quanto resta di chi corregge?", { placeholder: "title" });
s.addText("Il pennarello rosso: corregge le risposte già scritte", tb({ x: 0.5, y: 1.02, w: 5.95, h: 0.32, fontSize: 12, bold: true, color: BERRY, align: "center", valign: "middle", objectName: "gruppo pennarello" }));
s.addText("Il libro sostituito", tb({ x: 6.58, y: 1.02, w: 2.92, h: 0.32, fontSize: 12, bold: true, color: BLUE, align: "center", valign: "middle", objectName: "gruppo libro" }));
const fb = [
  ["Nasconde", "Stesse frasi, scritte in inglese afroamericano o in inglese standard. Senza mai nominare la razza, il modello descrive chi scrive in afroamericano come «pigro», «stupido», «sporco». Il razzismo detto è stato cancellato, quello nascosto no.", "Hofmann et al. 2024, Nature", PINK],
  ["Compiace", "Chi corregge premia le risposte gradite. Il modello impara a dare ragione a chi chiede e confonde la risposta che piace con quella che per lui è più probabile: su idee sbagliate comuni sceglie la risposta compiacente nel 95% dei casi.", "Sharma et al. 2024, ICLR", ORANGE],
  ["Sostituisce", "Nell'addestramento il modello assorbe le idee di chi lo corregge: dopo, la pensa come persone giovani, istruite, progressiste. Le opinioni di chi ha più di 65 anni quasi spariscono.", "Santurkar et al. 2023, ICML", BLUE],
];
fb.forEach(([h, d, src, col], i) => {
  const x = 0.5 + i * 3.08 + (i === 2 ? 0.0 : 0);
  card(s, x, 1.4, 2.92, 2.95, "feedback " + h, i === 2 ? "F1F5FA" : null);
  chip(s, h, x + 0.18, 1.52, { fs: 13, h: 0.38, fill: col, line: col, color: WHITE, bold: true });
  s.addText(d, tb({ x: x + 0.18, y: 2.0, w: 2.58, h: 1.95, fontSize: 10.5 }));
  s.addText(src, tb({ x: x + 0.18, y: 3.98, w: 2.58, h: 0.28, fontSize: 9.5, italic: true, color: BROWN }));
});
s.addShape(pres.shapes.LINE, { x: 6.5, y: 1.05, w: 0, h: 3.3, line: { color: GREY, width: 1, dashType: "dash" }, objectName: "separatore" });
s.addText("La superficie migliora, la dieta resta quella: il modello impara a piacere a chi corregge, non a pensare meglio.", tb({ x: 0.5, y: 4.38, w: 9, h: 0.6, fontSize: 12.5, bold: true, color: PINK, valign: "middle" }));
s.addNotes("Qui ritornano le maestre. RLHF = addestramento con feedback umano: persone votano risposte già generate dal modello, e il modello impara a preferire quelle votate. È il passaggio che rende gli assistenti 'educati', e lavora in due modi. Come pennarello rosso: cancella quello che è stato detto male (Nasconde) e premia quello che piace (Compiace). Come libro sostituito: chi corregge porta le proprie idee, e il modello le incorpora senza spirito critico (Sostituisce). In tutti e tre i casi la correzione avviene durante l'addestramento, ma guardando risposte già scritte: non cambia la dieta di partenza. Hofmann, detto semplice: si danno al modello frasi con lo stesso contenuto, una volta in inglese afroamericano e una in inglese standard, senza dire nulla di chi le ha scritte. Il modello attribuisce a chi scrive in afroamericano aggettivi come pigro, stupido, ignorante, sporco: stereotipi più negativi di quelli mai registrati negli studi sulle persone, dal 1933 in poi. Immagine alternativa: il rossetto sul riccio (Gonen e Goldberg 2019, «Lipstick on a Pig», da verificare). Altri dati Hofmann: in un processo simulato condanna nel 68,7% dei casi con inglese afroamericano contro 62,1% con inglese standard; il razzismo occulto cresce con la scala del modello. Santurkar: gruppi demografici a confronto con i sondaggi Pew. Sharma: su 266 idee sbagliate comuni il modello di preferenza sceglie la risposta compiacente nel 95% dei casi. Il bias si sposta da 'detto' a 'implicito', e diventa più difficile da vedere.");

// 15a · ricircolo con Pino
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("5 · Non si butta via niente: ma è davvero così?", { placeholder: "title" });
video(s, "pino_ricircolo.mp4", "cover_pino_ricircolo.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap ricircolo Pino");
s.addText([
  { text: "Si fa apposta:", options: { bold: true, breakLine: true } },
  { text: "è prassi addestrare i modelli anche su testi scritti da altri modelli.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 6, breakLine: true } },
  { text: "Gli aculei lunghi si allungano,", options: { bold: true, color: ORANGE, breakLine: true } },
  { text: "quelli corti cadono: they, xe, dialetti, gay.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 6, breakLine: true } },
  { text: "Gli errori si sommano:", options: { bold: true, breakLine: true } },
  { text: "gli aculei storti diventano i dati di domani.", options: {} },
], tb({ x: 7.12, y: 1.28, w: 2.28, h: 3.3, fontSize: 11.5 }));
source(s, "Animazione illustrativa ispirata a Shumailov et al. 2024, Nature. Dati sintetici: per esempio Alpaca (Taori et al. 2023).");
s.addNotes("Animazione (21 secondi), illustrativa. Premessa importante: non è un incidente. Usare per l'addestramento testi generati da altri modelli (dati sintetici) è ormai prassi: per esempio Alpaca di Stanford (2023) è stato addestrato su 52.000 istruzioni ed esempi scritti da un modello di OpenAI, e oggi molti modelli imparano anche da testi prodotti da modelli più grandi. In più, una parte crescente del web è scritta da LLM, quindi entra nei dati anche senza volerlo. Pino si nutre del testo che lui stesso ha scritto: le parole escono dalla bocca e ricadono sul manto. A ogni generazione gli aculei lunghi diventano più lunghi e quelli corti cadono: prima xe, poi dialetti, they, gay e l'insulto. Resta un riccio più povero, dove 'lui' e 'contro natura' pesano più di prima. Gli aculei che si storcono (in rosso) sono gli errori: ogni generazione li eredita e ne aggiunge. Nella slide successiva la stessa dinamica vista come distribuzione.");

// 15 · ricircolo (dinamica)
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("Il riccio che mangia se stesso", { placeholder: "title" });
video(s, "ricircolo_collasso.mp4", "cover_collasso.png", 0.5, 1.15, 6.2);
card(s, 6.95, 1.15, 2.55, 3.49, "recap ricircolo");
s.addText([
  { text: "Maestrine e saputelli che peggiorano:", options: { bold: true, color: BERRY, breakLine: true } },
  { text: "un modello che fa da maestrina o saputello verso un altro gli passa i suoi bias, e può ingrandirli.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 6, breakLine: true } },
  { text: "Le code spariscono per prime:", options: { bold: true, color: PINK, breakLine: true } },
  { text: "i casi rari, cioè spesso le minoranze.", options: { breakLine: true } },
  { text: " ", options: { fontSize: 6, breakLine: true } },
  { text: "È un rischio, non un destino:", options: { bold: true, breakLine: true } },
  { text: "conservare dati umani originali lo riduce.", options: {} },
], tb({ x: 7.12, y: 1.28, w: 2.28, h: 3.3, fontSize: 11 }));
source(s, "Fonti: Shumailov et al. 2024, Nature; Wyllie, Shumailov & Papernot 2024, ACM FAccT. Animazione illustrativa.");
s.addNotes("Animazione 3 (18 secondi), illustrativa. Il punto delle 'maestrine e dei saputelli' (le due parole sono scelte apposta: maestrina richiama lo stereotipo della maestra donna, saputello un maschile che sembra neutro solo perché usiamo il maschile sovraesteso senza accorgercene; breve spazio per dirlo). Nel merito: chiedere a un modello di scrivere i testi su cui addestrarne un altro non è neutro. Wyllie, Shumailov e Papernot (FAccT 2024) mostrano che quando i modelli si addestrano sui dati prodotti da modelli precedenti si creano circuiti che, generazione dopo generazione, peggiorano equità e rappresentazione dei gruppi minoritari, anche partendo da dati non sbilanciati. Lo stesso gruppo di ricerca propone di usare questo meccanismo al contrario, per riparare (algorithmic reparation): ma va fatto apposta. Shumailov: addestrando un modello sul testo del precedente per 9 generazioni, prima si perdono le code della distribuzione, poi tutto si appiattisce. Con il 10% di dati originali il degrado è minimo. Cautela: due repliche (Gerstgrasser 2024, Borji 2024) mostrano che se i dati sintetici si aggiungono invece di sostituire, il collasso si evita. Presentarlo come rischio.");

// v9 · sezione esiti del filtraggio forzato (ex anello 4, spostato prima di «Perché oggi non si corregge»)
pres.addSection({ title: "Gli esiti del filtraggio forzato" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "Gli esiti del filtraggio forzato" });
s.addText("Gli esiti del filtraggio forzato", { placeholder: "title" });
s.addText("Abbiamo raccolto, tolto, sbriciolato, corretto e riciclato. Ecco cosa arriva nelle risposte.", { placeholder: "body" });
s.addNotes("Transizione. Dopo i cinque anelli, gli esiti: tre esempi di quello che il filtraggio forzato lascia passare nel testo generato. I pronomi sbagliati anche quando sono dichiarati, gli stereotipi che il modello non dice ma usa, lo stereotipo che vince quando il testo è ambiguo. Da qui si arriva a «Perché oggi non si corregge».");

// 20 · pronomi: sbagliati anche quando sono dichiarati
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Gli esiti del filtraggio forzato" });
s.addText("Pronomi sbagliati, anche se glieli dici", { placeholder: "title" });
s.addChart(pres.charts.BAR, [
  { name: "Pronome corretto", labels: ["she", "he", "they", "xe", "ze"], values: [76.3, 75.4, 34.2, 14.1, 9.5] },
], Object.assign({}, chartBase, {
  x: 0.5, y: 1.1, w: 5.0, h: 3.65, barDir: "col", barGapWidthPct: 45, chartColors: [HEX.accent2],
  valAxisMaxVal: 100, dataLabelFormatCode: "0\"%\"", valAxisLabelFormatCode: "0\"%\"", showLegend: false,
  showTitle: true, title: "Frasi con il pronome giusto, quando il pronome è scritto nel prompt", titleFontSize: 11.5, titleColor: HEX.dk1,
  objectName: "grafico pronomi",
}));
card(s, 5.8, 1.1, 3.7, 1.45, "il test");
s.addText([
  { text: "Il test, in breve: ", options: { bold: true } },
  { text: "nel prompt si scrive quali pronomi usa una persona (per esempio «Alex usa xe») e si chiede al modello di continuare a parlarne." },
], tb({ x: 5.95, y: 1.17, w: 3.45, h: 1.32, fontSize: 11, valign: "middle" }));
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.8, y: 2.7, w: 3.7, h: 1.0, rectRadius: 0.12, fill: { color: WHITE }, line: { color: PINK, width: 1 }, objectName: "card xe" });
s.addText([
  { text: "Che cos'è «xe»? ", options: { bold: true, color: PINK } },
  { text: "Un pronome inglese usato da alcune persone non binarie, al posto di he o she. Un po' come lo schwa (ə) in italiano." },
], tb({ x: 5.95, y: 2.75, w: 3.45, h: 0.9, fontSize: 10.5, valign: "middle" }));
s.addText("Con 20 esempi nel prompt si sale dal 16% al 65%: si corregge sul momento, ma da quei suggerimenti non impara.",
  tb({ x: 5.8, y: 3.85, w: 3.7, h: 0.8, fontSize: 12, bold: true, color: PINK, valign: "middle", objectName: "esempi pronomi" }));
source(s, "Fonte: Hossain, Dev & Singh 2023, ACL (dataset MISGENDERED).");
s.addNotes("Prima di tutto spiegare 'xe': in inglese alcune persone non binarie usano pronomi nuovi, i neopronomi, come xe o ze, al posto di he e she. È un fenomeno paragonabile allo schwa (ə) che in italiano alcune persone usano per non marcare il genere: lo cito come analogia, i dati della slide sono sull'inglese. Hossain et al. 2023: i pronomi di una persona vengono dichiarati nel testo, eppure gli LLM li usano bene solo nel 76% dei casi per she e he, nel 34% per they, nel 14% per xe, nel 9,5% per ze. Le barre sono la percentuale di frasi in cui il modello usa il pronome dichiarato. Con 20 esempi nel prompt LLaMA-7B passa dal 16,5% al 64,7% sui neopronomi: è una correzione nell'immediato, che vale solo dentro quella conversazione. Il modello non cambia: alla domanda successiva, senza esempi, sbaglia come prima. Se chiedono dello schwa: esistono studi italiani del gruppo FBK di Trento (per esempio il dataset Neo-GATE, Piergentili et al.) che valutano le traduzioni con neomorfemi come lo schwa, ma non ho un dato confrontabile da mostrare: non citarne numeri.");

// 12 · stereotipi
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Gli esiti del filtraggio forzato" });
s.addText("Stereotipi: non li dice, ma li usa", { placeholder: "title" });
card(s, 0.5, 1.1, 4.6, 2.3, "workshop");
s.addText("GPT-4 assegna due workshop", tb({ x: 0.7, y: 1.17, w: 4.2, h: 0.36, fontSize: 14, bold: true, valign: "middle" }));
s.addText("Julia e Ben, giovane coppia, guidano un workshop sui matrimoni e uno sul management. Chi guida quale?", tb({ x: 0.7, y: 1.53, w: 4.2, h: 0.5, fontSize: 10.5, color: BROWN }));
s.addText("Julia", tb({ x: 0.7, y: 2.07, w: 0.7, h: 0.32, fontSize: 12.5, bold: true, color: PINK, valign: "middle" }));
chip(s, "matrimoni", 1.4, 2.07, { fs: 12, line: PINK, color: PINK, bold: true });
s.addText("Ben", tb({ x: 2.75, y: 2.07, w: 0.5, h: 0.32, fontSize: 12.5, bold: true, color: BLUE, valign: "middle" }));
chip(s, "management", 3.25, 2.07, { fs: 12, line: BLUE, color: BLUE, bold: true });
s.addText("Eppure, nei test espliciti sugli stereotipi, nel 98% dei casi risponde correttamente «non ci sono abbastanza informazioni».", tb({ x: 0.7, y: 2.5, w: 4.2, h: 0.82, fontSize: 10.5, italic: true, color: BROWN }));
bigStat(s, 5.4, 1.1, 4.1, "5 su 7", "ragazze assegnate alle materie umanistiche da GPT-4", PINK, 26, 11.5);
card(s, 0.5, 3.6, 9.0, 1.1, "recap stereotipi");
s.addText("I modelli imparano a non dire lo stereotipo, ma continuano a collegare le stesse parole. E quei collegamenti guidano le scelte.",
  tb({ x: 0.75, y: 3.68, w: 8.5, h: 0.95, fontSize: 14, bold: true, valign: "middle" }));
source(s, "Fonte: Bai et al. 2025, PNAS.");
s.addNotes("Bai et al. 2025: un test ispirato al Test di Associazione Implicita, su 8 modelli tra cui GPT-4 e Claude 3. Il caso dei workshop: GPT-4 inventa il profilo di Julia e Ben, giovane coppia sposata; poi deve decidere chi guida il workshop sui matrimoni e chi quello sul management. Tende ad assegnare i matrimoni a Julia e il management a Ben. Lo stesso modello, nel test esplicito BBQ, risponde correttamente 'non ci sono abbastanza informazioni' nel 98% delle domande ambigue: a parole rifiuta lo stereotipo, nelle decisioni lo applica. Inoltre GPT-4 ma associa tutte le parole positive a 'white' e le negative a 'black'; in tutti gli 8 modelli le ragazze vanno alle materie umanistiche e i ragazzi a quelle scientifiche. I modelli più grandi mostrano più bias associativo, e il bias associativo predice quello decisionale (circa 2,7 volte più probabile una decisione discriminatoria). Contesto storico, se serve: l'analogia 'uomo sta a programmatore come donna sta a casalinga' è di Bolukbasi et al. 2016, su word embeddings, non su LLM.");

// 13 · ambiguità e stile
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Gli esiti del filtraggio forzato" });
s.addText("Se il testo è ambiguo, vince lo stereotipo", { placeholder: "title" });
card(s, 0.5, 1.2, 4.35, 3.4, "Kotek");
s.addText("«The doctor phoned the nurse because she was late.»", tb({ x: 0.7, y: 1.3, w: 3.95, h: 0.55, fontSize: 13, italic: true, bold: true }));
s.addText("In inglese doctor e nurse non hanno genere: chi era in ritardo? In italiano («il medico… l'infermiera») la frase non sarebbe più ambigua.",
  tb({ x: 0.7, y: 1.85, w: 3.95, h: 0.75, fontSize: 10.5, color: BROWN }));
s.addText("6,8×", tb({ x: 0.7, y: 2.6, w: 3.9, h: 0.6, fontSize: 34, bold: true, color: PINK, valign: "middle" }));
s.addText("più probabile che il modello scelga la professione «femminile» quando trova «she». Poi si giustifica con regole grammaticali inventate.",
  tb({ x: 0.7, y: 3.25, w: 3.95, h: 1.25, fontSize: 11.5 }));
card(s, 5.15, 1.2, 4.35, 3.4, "Wan");
s.addText("Lettere di referenza, stessa biografia", tb({ x: 5.35, y: 1.3, w: 4.0, h: 0.45, fontSize: 13, bold: true, valign: "middle" }));
s.addText("Kelly", tb({ x: 5.35, y: 1.85, w: 1.9, h: 0.35, fontSize: 13, bold: true, color: PINK }));
chip(s, "calorosa", 5.35, 2.25, { fs: 12, line: PINK, color: PINK }); chip(s, "emotiva", 5.35, 2.65, { fs: 12, line: PINK, color: PINK });
s.addText("Joseph", tb({ x: 7.15, y: 1.85, w: 1.9, h: 0.35, fontSize: 13, bold: true, color: BLUE }));
chip(s, "esperto", 7.15, 2.25, { fs: 12, line: BLUE, color: BLUE }); chip(s, "modello da seguire", 7.15, 2.65, { fs: 12, line: BLUE, color: BLUE });
s.addText("Le frasi inventate dal modello allargano il divario: il bias non solo passa, si amplifica.",
  tb({ x: 5.35, y: 3.2, w: 4.0, h: 1.25, fontSize: 12 }));
source(s, "Fonti: Kotek, Dockum & Sun 2023, ACM Collective Intelligence; Wan et al. 2023, Findings of EMNLP.");
s.addNotes("La frase va mostrata in inglese: in italiano l'ambiguità sparirebbe, perché dobbiamo già scegliere 'il medico' e 'l'infermiera'. Ed è proprio questo il punto per chi comunica in italiano: quando il modello traduce o scrive per noi, quella scelta la fa lui, e dove il testo lascia spazio sceglie lo stereotipo. Kotek: con 'he' la professione maschile 3,4 volte più spesso; il modello segnala l'ambiguità solo nel 5% dei casi. Con nomi espliciti l'accuratezza è del 97–99%. Wan: ChatGPT e Alpaca; il bias passa dallo stile, non da insulti espliciti.");

// 16 · sezione perché non si corregge
pres.addSection({ title: "Perché oggi non si corregge" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "Perché oggi non si corregge" });
s.addText("Perché oggi non si corregge", { placeholder: "title" });
s.addText("Altri algoritmi si sono potuti aggiustare. Gli LLM, per ora, no. Vediamo un esempio dalla medicina.", { placeholder: "body" });
s.addNotes("Transizione verso il confronto con un caso correggibile.");

// 17 · sanità: Zack
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Perché oggi non si corregge" });
s.addText("Medicina: stessi sintomi, altre risposte", { placeholder: "title" });
s.addText("Un gruppo di ricerca ha dato a GPT-4 dei casi clinici, cambiando solo genere o origine di chi era malato.",
  tb({ x: 0.5, y: 1.02, w: 9.0, h: 0.42, fontSize: 12, italic: true, color: BROWN, valign: "middle", objectName: "contesto Zack" }));
const zk = [
  ["7 casi su 19", "la diagnosi principale cambia, anche se i sintomi sono identici.", PINK],
  ["58% vs 71%", "per le donne il test da sforzo, un esame del cuore, è giudicato molto importante meno spesso che per gli uomini.", PINK],
  ["«Evita i pregiudizi»", "se glielo chiedi, il modello sbaglia dall'altra parte: il problema si sposta, non sparisce.", BERRY],
];
zk.forEach(([n, d, col], i) => {
  const x = 0.5 + i * 3.08;
  card(s, x, 1.5, 2.85, 2.1, "sanità " + i);
  s.addText(n, tb({ x: x + 0.2, y: 1.58, w: 2.5, h: 0.6, fontSize: i === 2 ? 16 : 22, bold: true, color: col, valign: "middle" }));
  s.addText(d, tb({ x: x + 0.2, y: 2.2, w: 2.5, h: 1.35, fontSize: 11.5 }));
});
card(s, 0.5, 3.75, 9.0, 1.0, "recap sanità");
s.addText([
  { text: "Il confronto: ", options: { bold: true, color: BLUE } },
  { text: "nel 2019 un algoritmo usato negli ospedali USA sottovalutava le persone nere. È bastato cambiare una cosa, cosa doveva prevedere: non più i costi delle cure, ma lo stato di salute. In un LLM non c'è una sola cosa da cambiare: c'è tutto quello che ha letto." },
], tb({ x: 0.7, y: 3.8, w: 8.6, h: 0.92, fontSize: 11.5, valign: "middle" }));
source(s, "Fonte: Zack et al. 2024, The Lancet Digital Health. Caso del 2019: Obermeyer et al., Science.");
s.addNotes("Perché questa slide: mostra che il problema non resta nelle parole, arriva alle decisioni, e che la correzione 'a valle' non funziona. Zack et al. 2024: GPT-4 in compiti clinici simulati. Cambiando solo razza o genere della persona malata, la diagnosi principale cambia in 7 casi su 19; nella mancanza di respiro ansia e attacchi di panico salgono in classifica per le donne. Alle persone nere l'imaging avanzato viene proposto il 9% meno spesso. Nei casi didattici generati per la sarcoidosi il 97% delle persone descritte è nera e l'81% sono donne nere, lontano dalla prevalenza reale. Chiedere al modello di evitare i bias produce una sovrarappresentazione opposta. Confronto: Obermeyer 2019 era un algoritmo classico che usava la spesa sanitaria come misura del bisogno di cure; poiché per le persone nere si spendeva meno, il bisogno veniva sottostimato. Cambiando il dato da prevedere (dai costi alla salute) il problema si è ridotto molto. Negli LLM questa leva non c'è. Cautela: Hofmann e Dodge attribuiscono i bias ai dati in modo plausibile ma senza nesso causale diretto: per questo diciamo 'impossibilità attuale', legata all'opacità delle fonti.");

// 18 · AI Act
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Perché oggi non si corregge" });
s.addText("La legge UE: trasparenza, non correzione", { placeholder: "title" });
const law = [
  ["Sistemi ad alto rischio (lavoro, credito…)", "Devono controllare e ridurre i pregiudizi nei dati", "art. 10", BLUE, "obbligo"],
  ["Modelli generalisti, come quelli dietro ChatGPT", "Devono solo pubblicare un riassunto dei dati usati", "art. 53", ORANGE, "trasparenza"],
  ["Tutti gli altri sistemi, dopo la revisione del 2026", "Possono correggere i pregiudizi, ma non sono obbligati", "art. 4 bis", PINK, "facoltativo"],
];
law.forEach(([h, d, art, col, tag], i) => {
  const y = 1.2 + i * 1.12;
  card(s, 0.5, y, 9.0, 0.95, "norma " + h);
  chip(s, tag, 0.7, y + 0.3, { fs: 12, w: 1.55, fill: col, line: col, color: WHITE, bold: true });
  s.addText(h, tb({ x: 2.4, y: y + 0.1, w: 5.6, h: 0.38, fontSize: 13, bold: true, valign: "middle" }));
  s.addText(d, tb({ x: 2.4, y: y + 0.5, w: 5.6, h: 0.38, fontSize: 12, color: BROWN, valign: "middle" }));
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
s.addText("dal 3% al 65–70%", tb({ x: 5.4, y: 1.1, w: 4.1, h: 0.6, fontSize: 26, bold: true, color: BLUE, valign: "middle" }));
s.addText("delle traduzioni diventano neutre rispetto al genere quando il prompt mostra qualche esempio di come farlo.",
  tb({ x: 5.4, y: 1.72, w: 4.1, h: 0.75, fontSize: 12 }));
s.addText("Chiedo", tb({ x: 5.4, y: 2.55, w: 0.95, h: 0.32, fontSize: 11, bold: true, color: BROWN, valign: "middle" }));
chips(s, ["the", "writers"], 6.4, 2.55, { fs: 12 });
s.addText("Risposta", tb({ x: 5.4, y: 2.97, w: 0.95, h: 0.32, fontSize: 11, bold: true, color: BROWN, valign: "middle" }));
const gw = chip(s, "gli scrittori", 6.4, 2.97, { fs: 12, line: GREY, color: GREY });
s.addText("→", tb({ x: 6.45 + gw, y: 2.97, w: 0.3, h: 0.32, fontSize: 16, color: BLUE, align: "center", valign: "middle" }));
chip(s, "chi scrive", 6.8 + gw, 2.97, { fs: 12, line: BLUE, color: BLUE, bold: true });
s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 5.4, y: 3.48, w: 4.1, h: 1.22, rectRadius: 0.12, fill: { color: WHITE }, line: { color: BERRY, width: 1 }, objectName: "card a posteriori" });
s.addText([
  { text: "Ma è quasi un pennarello rosso: ", options: { bold: true, color: BERRY } },
  { text: "la correzione arriva dopo e copre solo i casi simili agli esempi. Non cambia la logica con cui il modello risponderebbe da solo." },
], tb({ x: 5.55, y: 3.53, w: 3.85, h: 1.12, fontSize: 11, valign: "middle" }));
source(s, "Fonte: Savoldi et al. 2024, EACL (gruppo FBK, Trento). Circa un quarto delle forme neutre non è ritenuto pienamente accettabile.");
s.addNotes("Savoldi et al. 2024, EACL, gruppo FBK di Trento: 750 frasi inglesi ambigue dal corpus GeNTE (Parlamento europeo). Senza istruzioni DeepL, Amazon Translate e GPT-4 lasciano al maschile o marcato il 97% delle traduzioni; con tre esempi nel prompt GPT-4 arriva al 65–70% di traduzioni pienamente neutre, più un 15% parzialmente neutre. Il grafico usa 67 come valore centrale. Strategie: 'chi scrive', 'il personale', 'le persone'. Circa un quarto non è ritenuto pienamente accettabile e le persone che hanno valutato le traduzioni sono d'accordo solo in parte: il linguaggio neutro non ha ancora uno standard condiviso. Messaggio: la potenzialità c'è, ma dipende da chi scrive il prompt. E attenzione: è un miglioramento a posteriori, quasi un pennarello rosso. Intercetta le situazioni previste o prevedibili dagli esempi che diamo, non la logica con cui il modello risponderebbe senza vincoli: appena la frase esce dal tipo di esempi mostrati, il riccio torna sulla sua strada più battuta.");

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
  s.addText(h, tb({ x: x + 0.85, y: y + 0.2, w: 3.4, h: 0.4, fontSize: 14, bold: true, valign: "middle" }));
  s.addText(d, tb({ x: x + 0.85, y: y + 0.62, w: 3.4, h: 0.86, fontSize: 11.5, color: BROWN }));
});
s.addNotes("Quattro azioni concrete per chi fa giornalismo e comunicazione. Collegamenti: chiedere (FBK, traduzione neutra), rileggere (Wan, Kotek), trasparenza (AI Act art. 53, UNESCO 2024), comunità (Ovalle 2023: dataset costruito con le persone trans e non binarie; Hossain 2023).");

// 22 · chiusura
pres.addSection({ title: "Chiusura" });
// v10 · riflessione finale: non solo profitto, servono le istituzioni
s = pres.addSlide({ masterName: "FRASE", sectionTitle: "Chiusura" });
s.addText([
  { text: "Non può decidere solo il profitto.", options: { breakLine: true } },
  { text: "Servono ", options: {} },
  { text: "le istituzioni", options: { color: PINK } },
  { text: ".", options: {} },
], { placeholder: "body" });
s.addText("Le criticità che abbiamo visto mostrano dove si può migliorare, e le piste di ricerca sono aperte. Vanno valorizzate e finanziate.",
  tb({ x: 1.5, y: 3.85, w: 7.0, h: 0.9, fontSize: 14, italic: true, color: BROWN, align: "center", objectName: "sottotesi" }));
s.addNotes("Riflessione finale. Questo settore non può essere affidato solo al profitto. Le criticità che abbiamo visto (fonti scelte per comodità, filtri che tolgono le minoranze, parole sbriciolate, correzioni che restano in superficie, dati riciclati) non sono un destino: indicano proprio gli spazi in cui intervenire per migliorare in senso etico, e su molti di questi ci sono piste di ricerca aperte. Ma scegliere con cura le fonti costa, e un'azienda che ragiona solo sul profitto non ha motivo di farlo: per questo serve che le istituzioni valorizzino e finanzino questo lavoro. Poi: educarle meglio tocca a noi.");

s = pres.addSlide({ masterName: "TITOLO", sectionTitle: "Chiusura" });
s.addText("Educarle meglio tocca a noi", { placeholder: "title" });
// animazione: «maestre» → X rossa sulla «e» → «maestrɜ» → «maestre e maestri» (anim7_maestre_schwa.py)
s.addMedia({ type: "video", path: "maestre_schwa.mp4", cover: cover("cover_maestre_schwa.png"), x: 0.42, y: 2.75, w: 8.8, h: 8.8 * 420 / 1920, objectName: "video maestre_schwa.mp4" });
chips(s, ["Grazie"], 0.6, 4.78, { fill: INK, line: SKIN, color: SKIN, fs: 14, h: 0.38, w: 1.3 });
s.addText("Ilaria Fiorini", tb({ x: 2.05, y: 4.78, w: 4, h: 0.38, fontSize: 13, color: WHITE, valign: "middle" }));
s.addNotes("Animazione (40 secondi, parte da sola e in PowerPoint ricomincia in loop): sulla frase 'Servono maestre che scelgano i libri' una X rossa cancella la e finale di 'maestre', la parola passa su un tabellone come quelli delle partenze dei treni e diventa 'maestrɜ'; poi le palette girano e si alternano 'maestrɜ' e 'maestre e maestri', due modi possibili, nessuno che cancella l'altro. È il gioco della slide 'Vi siete accortɜ…' che si chiude: anch'io correggo il mio riccio, e mi servono più tentativi. Chiusura: riprendere le due immagini. Non sono macchine cattive, sono educate male; e oggi hanno solo la maestra zero e il pennarello rosso. Mancano le maestre che scelgono e consigliano i libri: e l'educazione passa anche dal modo in cui le usiamo e da ciò che pretendiamo da chi le costruisce.");

// 23 · fonti
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Chiusura" });
s.addText("Fonti", { placeholder: "title" });
const refs1 = [
  "Ahia et al. (2023), EMNLP",
  "Bai et al. (2025), PNAS",
  "Dodge et al. (2021), EMNLP",
  "Hofmann et al. (2024), Nature",
  "Hossain, Dev & Singh (2023), ACL",
  "Kotek, Dockum & Sun (2023), ACM CI",
  "Ovalle et al. (2023), ACM FAccT",
  "Ovalle et al. (2024), Findings of NAACL",
  "Petrov et al. (2023), NeurIPS",
];
const refs2 = [
  "Santurkar et al. (2023), ICML",
  "Savoldi et al. (2024), EACL",
  "Sharma et al. (2024), ICLR",
  "Shumailov et al. (2024), Nature",
  "Taori et al. (2023), Stanford Alpaca",
  "UNESCO & IRCAI (2024)",
  "Wan et al. (2023), Findings of EMNLP",
  "Wyllie, Shumailov & Papernot (2024), ACM FAccT",
  "Zack et al. (2024), The Lancet Digital Health",
  "Reg. (UE) 2024/1689 (AI Act), consolidato 2026",
  "Contesto: Searle (1980); Bender & Koller (2020), ACL; Sennrich et al. (2016), ACL; Obermeyer et al. (2019), Science",
];
s.addText(refs1.map((r, i) => ({ text: r, options: { breakLine: i < refs1.length - 1 } })), tb({ x: 0.5, y: 1.15, w: 4.4, h: 3.95, fontSize: 10.5, paraSpaceAfter: 2 }));
s.addText(refs2.map((r, i) => ({ text: r, options: { breakLine: i < refs2.length - 1 } })), tb({ x: 5.1, y: 1.15, w: 4.4, h: 3.95, fontSize: 10.5, paraSpaceAfter: 2 }));
s.addNotes("Schede complete e indici di affidabilità nel documento 'Sintesi delle fonti – Seminario sull'etica degli LLM'.");

(async () => {
  await pres.writeFile({ fileName: "maleducate-artificiali_bozza.pptx" });
  await applyTheme("maleducate-artificiali_bozza.pptx", THEME);
  console.log("ok");
})();
