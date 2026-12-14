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
// normalise: every question has an okruh (1..11) and a type
Object.keys(QUESTIONS).forEach((cid) => {
  QUESTIONS[cid].forEach((q, i) => {
    if (!q.type) q.type = inferType(q);
    if (!q.okruh) q.okruh = OKRUH_BY_CREATURE[cid] || 1;
    if (!q.id) q.id = cid + "#" + i;
  });
});
