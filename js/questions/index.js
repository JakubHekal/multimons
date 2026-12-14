// Sbírka všech bank otázek. Vizuální otázky (plots.js) a okruhová banka (exam.js) se připojí podle creature id.
const QUESTIONS = window.MMQ;
const OKRUH_LABELS = window.MMQ_OKRUHY || {};
const TYPE_LABELS = window.MMQ_TYPES || {};

// default circuit per creature (for older questions without an explicit okruh tag)
const OKRUH_BY_CREATURE = {
  korelacka: 4, standardak: 3, manovalek: 2, pcardo: 6, kmeansk: 5, umapetak: 11,
  transformon: 3, nulohlav: 3, shlukosaur: 5, eigenvalor: 8, faktorak: 9, tsnezka: 10, multivarion: 2,
};
// heuristic task type for untagged legacy questions (explicit `type` always wins)
function inferType(q) {
  const s = q.q || "";
  if (q.img) return "graf";
  if (/vypoč|spočítej|jakou hodnotu|jaká je hodnota|jaké je .*pokud|určete|kolik (procent|je|různých)/i.test(s)) return "vypocet";
  if (/čím se liší|jak se liší|rozdíl mezi|porovnej/i.test(s)) return "porovnani";
  if (/pořadí kroků|správný postup|jak správně|který krok/i.test(s)) return "postup";
  if (/chyb|co je špatně|není správně|neodpovídá/i.test(s)) return "chyba";
  if (/chceme|máme|kolega|experiment|pacient|v datasetu|v datech|přiřaď|rozhodni|zvol/i.test(s)) return "scenar";
  return "teorie";
}
Object.entries(window.MMQ_EXAM || {}).forEach(([cid, arr]) => {
  QUESTIONS[cid] = (QUESTIONS[cid] || []).concat(arr);
});
Object.entries(window.MMQ_PLOT_QUESTIONS || {}).forEach(([cid, arr]) => {
  QUESTIONS[cid] = (QUESTIONS[cid] || []).concat(arr);
});
// legacy questions without an explicit okruh: refine the creature default by keywords where a
// creature's bank spans two circuits (e.g. umapetak = t-SNE + UMAP, multivarion = boss mix)
function inferOkruh(cid, q) {
  const s = q.q || "";
  if (cid === "umapetak" || cid === "tsnezka") {
    if (/UMAP|min_dist|n_neighbors|fuzzy/i.test(s)) return 11;
    if (/t-SNE|perplex|KL diverg|Student/i.test(s)) return 10;
  }
  if (cid === "eigenvalor") {
    if (/jádro|RBF|kernel/i.test(s)) return 7;
    if (/SVD|singulár|spektr|ED\b|matic/i.test(s)) return 8;
  }
  if (cid === "pcardo" && /Kernel|jádro/i.test(s)) return 7;
  if (cid === "multivarion") {
    if (/standardiz|normaliz|3 sigma|3σ|pravidlo 3/i.test(s)) return 3;
    if (/DBSCAN|Ward|shluk|dendrogram/i.test(s)) return 5;
    if (/PCA|hlavní komponent/i.test(s)) return 6;
  }
  return OKRUH_BY_CREATURE[cid] || 1;
}
// normalise: every question has an okruh (1..11) and a type
Object.keys(QUESTIONS).forEach((cid) => {
  QUESTIONS[cid].forEach((q, i) => {
    if (!q.type) q.type = inferType(q);
    if (!q.okruh) q.okruh = inferOkruh(cid, q);
    if (!q.id) q.id = cid + "#" + i;
  });
});
