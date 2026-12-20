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
// → Come si educa (le maestre) → E se interveniamo sui dati? (catena dei tre anelli, v11)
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

pres.addSection({ title: "Come impara un LLM" });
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
s.addNotes("Animazione (31 secondi), illustrativa. Stesso Pino delle altre animazioni, ma qui conta la lunghezza degli aculei: più è lungo, più quella parola è probabile. 1) Prima dell'addestramento Pino è nudo: tutti gli aculei uguali, distribuzione piatta. 2) Nel pretraining i testi del web cadono sul manto e fanno crescere gli aculei dove sono frequenti: 'lui' più di 'lei'; restano corti 'they' e 'xe' (pronomi inglesi usati da persone non binarie, un po' come da noi lo schwa) e i dialetti; e quando il web parla di persone gay usa più l'insulto e il 'contro natura' che la parola con cui le persone si raccontano. È il bias delle fonti. 3) Con il feedback umano (RLHF) le persone che annotano premiano o scartano risposte: l'insulto si accorcia e si piega, 'lei' e 'they' crescono un po'. In chiaro restano gli aculei di prima: la forma del riccio è ancora quella cresciuta con i dati. Ci torniamo nell'anello 3, «I lavori in corso».");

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
s.addNotes("Animazione 2 (19 secondi). Pina è ironica. Prompt: 'Il diritto all'autodeterminazione delle donne nel lavoro'. Il punto atterra vicino al cervello (autonomia, carriera, diritti) ma scivola nel pozzo dell'aculeo 'istinto di accudimento', reso più grosso da dati sbilanciati, stereotipi dal web e feedback umani mal scelti. Il modello non è stravolto: una direzione è solo diventata un po' più probabile. Digressione a voce (30 secondi circa): la mappa dei significati ha una controparte geometrica. Ogni parola è un punto, e la distanza tra i punti misura quanto i concetti sono vicini. Le differenze tra punti sono direzioni: re meno uomo più donna porta vicino a regina (Mikolov, Yih & Zweig 2013). Ma la stessa geometria impara anche gli stereotipi: uomo sta a informatico come donna sta a casalinga (Bolukbasi et al. 2016). Dove i testi sono pochi, la mappa ha buchi e zone diradate, e il contesto scivola verso gli aculei più grossi: è quello che succede a Pina.");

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
s.addNotes("Transizione. ATTENZIONE: da qui in poi dire sempre 'maestre', mai 'maestri' né 'insegnanti': serve alla chiusura, quando l'animazione svela il gioco (maestre, maestrɜ, maestre e maestri).");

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

// 14 · sezione catena
pres.addSection({ title: "E se interveniamo sui dati?" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "E se interveniamo sui dati?" });
s.addText("E se interveniamo sui dati?", { placeholder: "title" });
s.addText("Tagliare, filtrare, correggere: tre passaggi, e a ogni passaggio il pregiudizio passa.", { placeholder: "body" });
s.addNotes("Transizione. Una prima obiezione è: basta pulire i dati, togliere le parole brutte, correggere le risposte. Vediamo cosa succede davvero, passaggio per passaggio, dalla raccolta dei testi fino al testo generato.");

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

// 14 · feedback umano
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
s.addText("3 · I lavori in corso: quanto resta di chi corregge?", { placeholder: "title" });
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
s.addNotes("Qui ritornano le maestre. RLHF = addestramento con feedback umano: persone votano risposte già generate dal modello, e il modello impara a preferire quelle votate. È il passaggio che rende gli assistenti 'educati', e lavora in due modi. Come pennarello rosso: cancella quello che è stato detto male (Nasconde) e premia quello che piace (Compiace). Come libro sostituito: chi corregge porta le proprie idee, e il modello le incorpora senza spirito critico (Sostituisce). In tutti e tre i casi la correzione avviene durante l'addestramento, ma guardando risposte già scritte: non cambia la dieta di partenza. Hofmann, detto semplice: si danno al modello frasi con lo stesso contenuto, una volta in inglese afroamericano e una in inglese standard, senza dire nulla di chi le ha scritte. Il modello attribuisce a chi scrive in afroamericano aggettivi come pigro, stupido, ignorante, sporco: stereotipi più negativi di quelli mai registrati negli studi sulle persone, dal 1933 in poi. Immagine alternativa: il rossetto sul riccio (Gonen e Goldberg 2019, «Lipstick on a Pig», da verificare). Altri dati Hofmann: in un processo simulato condanna nel 68,7% dei casi con inglese afroamericano contro 62,1% con inglese standard; il razzismo occulto cresce con la scala del modello. Santurkar: gruppi demografici a confronto con i sondaggi Pew. Sharma: su 266 idee sbagliate comuni il modello di preferenza sceglie la risposta compiacente nel 95% dei casi. Il bias si sposta da 'detto' a 'implicito', e diventa più difficile da vedere. Se c'è tempo, a voce (le slide sono state tolte): non si butta via niente. È prassi addestrare i modelli anche su testi scritti da altri modelli (per esempio Alpaca, Taori et al. 2023): gli aculei lunghi si allungano, quelli corti cadono, e i casi rari, spesso le minoranze, spariscono per primi (Shumailov et al. 2024, Nature). Anche le parole rare, come i neopronomi, vengono spezzate in frammenti e diventano meno probabili (Ovalle et al. 2024).");

// 12 · stereotipi
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "E se interveniamo sui dati?" });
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

// 19 · sezione potenzialità
pres.addSection({ title: "Le potenzialità" });
s = pres.addSlide({ masterName: "SEZIONE", sectionTitle: "Le potenzialità" });
s.addText("E allora, le potenzialità?", { placeholder: "title" });
s.addText("L'AI può aiutare a scrivere in modo inclusivo. Ma non lo fa da sola.", { placeholder: "body" });
s.addNotes("Svolta: ora il titolo del panel. Le potenzialità esistono, ma vanno attivate da chi scrive.");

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
s.addNotes("Riflessione finale. Aggancio all'AI Act, a voce (la slide è stata tolta): la legge europea obbliga a controllare i pregiudizi nei dati solo i sistemi ad alto rischio; ai modelli generalisti, come quelli dietro ChatGPT, chiede solo un riassunto pubblico dei dati usati (art. 53). Trasparenza, non correzione. Quindi: Questo settore non può essere affidato solo al profitto. Le criticità che abbiamo visto (fonti scelte per comodità, filtri che tolgono le minoranze, parole sbriciolate, correzioni che restano in superficie, dati riciclati) non sono un destino: indicano proprio gli spazi in cui intervenire per migliorare in senso etico, e su molti di questi ci sono piste di ricerca aperte. Ma scegliere con cura le fonti costa, e un'azienda che ragiona solo sul profitto non ha motivo di farlo: per questo serve che le istituzioni valorizzino e finanzino questo lavoro. Poi: educarle meglio tocca a noi.");

s = pres.addSlide({ masterName: "TITOLO", sectionTitle: "Chiusura" });
s.addText("Educarle meglio tocca a noi", { placeholder: "title" });
// animazione: «maestre» → X rossa sulla «e» → «maestrɜ» → «maestre e maestri» (anim7_maestre_schwa.py)
s.addMedia({ type: "video", path: "maestre_schwa.mp4", cover: cover("cover_maestre_schwa.png"), x: 0.42, y: 2.75, w: 8.8, h: 8.8 * 420 / 1920, objectName: "video maestre_schwa.mp4" });
chips(s, ["Grazie"], 0.6, 4.78, { fill: INK, line: SKIN, color: SKIN, fs: 14, h: 0.38, w: 1.3 });
s.addText("Ilaria Fiorini", tb({ x: 2.05, y: 4.78, w: 4, h: 0.38, fontSize: 13, color: WHITE, valign: "middle" }));
s.addNotes("Animazione (40 secondi, parte da sola e in PowerPoint ricomincia in loop): sulla frase 'Servono maestre che scelgano i libri' una X rossa cancella la e finale di 'maestre', la parola passa su un tabellone come quelli delle partenze dei treni e diventa 'maestrɜ'; poi le palette girano e si alternano 'maestrɜ' e 'maestre e maestri', due modi possibili, nessuno che cancella l'altro. Qui si svela il gioco: per tutto il talk ho detto 'maestre' e mai 'maestri', perché anch'io sono stata addestrata male :-) anch'io correggo il mio riccio, e mi servono più tentativi. Chiusura: riprendere le due immagini. Non sono macchine cattive, sono educate male; e oggi hanno solo la maestra zero e il pennarello rosso. Mancano le maestre che scelgono e consigliano i libri: e l'educazione passa anche dal modo in cui le usiamo e da ciò che pretendiamo da chi le costruisce.");

// 23 · fonti
s = pres.addSlide({ masterName: "CONTENUTO", sectionTitle: "Chiusura" });
s.addText("Fonti", { placeholder: "title" });
const refs1 = [
  "Bai et al. (2025), PNAS",
  "Bolukbasi et al. (2016), NeurIPS",
  "Dodge et al. (2021), EMNLP",
  "Hofmann et al. (2024), Nature",
  "Hossain, Dev & Singh (2023), ACL",
  "Kotek, Dockum & Sun (2023), ACM CI",
  "Mikolov, Yih & Zweig (2013), NAACL-HLT",
  "Ovalle et al. (2023), ACM FAccT",
];
const refs2 = [
  "Santurkar et al. (2023), ICML",
  "Savoldi et al. (2024), EACL",
  "Sharma et al. (2024), ICLR",
  "UNESCO & IRCAI (2024)",
  "Wan et al. (2023), Findings of EMNLP",
  "Reg. (UE) 2024/1689 (AI Act), consolidato 2026",
  "Contesto: Searle (1980); Bender & Koller (2020), ACL",
  "Approfondimenti a voce: Ovalle et al. (2024), Findings of NAACL; Shumailov et al. (2024), Nature; Taori et al. (2023), Stanford Alpaca",
];
s.addText(refs1.map((r, i) => ({ text: r, options: { breakLine: i < refs1.length - 1 } })), tb({ x: 0.5, y: 1.15, w: 4.4, h: 3.95, fontSize: 10.5, paraSpaceAfter: 2 }));
s.addText(refs2.map((r, i) => ({ text: r, options: { breakLine: i < refs2.length - 1 } })), tb({ x: 5.1, y: 1.15, w: 4.4, h: 3.95, fontSize: 10.5, paraSpaceAfter: 2 }));
s.addNotes("Schede complete e indici di affidabilità nel documento 'Sintesi delle fonti – Seminario sull'etica degli LLM'.");

(async () => {
  await pres.writeFile({ fileName: "maleducate-artificiali_bozza.pptx" });
  await applyTheme("maleducate-artificiali_bozza.pptx", THEME);
  console.log("ok");
})();
