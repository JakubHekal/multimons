// Question bank audit: schema, exact duplicates and near-duplicate stems (word Jaccard >= threshold).
// Usage: node tools/audit_questions.js [--near 0.6]
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const root = path.resolve(__dirname, "..");
const qdir = path.join(root, "js", "questions");
const files = ["aleksandrenko", "smisek", "plesinger", "filipenska", "plots", "exam"];
const ctx = {};
ctx.window = ctx;
ctx.globalThis = ctx;
vm.createContext(ctx);
for (const f of files) vm.runInContext(fs.readFileSync(path.join(qdir, f + ".js"), "utf8"), ctx, { filename: f });
vm.runInContext(fs.readFileSync(path.join(qdir, "index.js"), "utf8"), ctx, { filename: "index" });
const Q = vm.runInContext("QUESTIONS", ctx);
const TL = vm.runInContext("TYPE_LABELS", ctx);
const OL = vm.runInContext("OKRUH_LABELS", ctx);

let errs = 0;
const all = [];
for (const cid of Object.keys(Q)) {
  Q[cid].forEach((q, i) => {
    all.push({ cid, idx: i, q, key: cid + "#" + i });
    if (!q.q || !q.why) { console.log("ERR empty q/why:", cid + "#" + i); errs++; }
    if (!Array.isArray(q.options) || q.options.length !== 4) { console.log("ERR options count:", cid + "#" + i); errs++; }
    else if (new Set(q.options.map((s) => s.toLowerCase().trim())).size < 4) { console.log("ERR duplicate options:", cid + "#" + i); errs++; }
    if (!(Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 3)) { console.log("ERR correct index:", cid + "#" + i); errs++; }
    if (!TL[q.type]) { console.log("ERR unknown type:", cid + "#" + i, q.type); errs++; }
    if (!OL[q.okruh]) { console.log("ERR unknown okruh:", cid + "#" + i, q.okruh); errs++; }
    if (/\s{2,}/.test(q.q.replace(/\n/g, " ")) || /\s+$/.test(q.q)) { console.log("WARN whitespace in stem:", cid + "#" + i); }
  });
}

// exact + near duplicates on stems
const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const toks = (s) => new Set(norm(s).split(" ").filter((w) => w.length > 2));
const nearArg = process.argv.indexOf("--near");
const TH = nearArg > 0 ? parseFloat(process.argv[nearArg + 1]) : 0.6;
const exact = new Map();
for (const it of all) {
  const k = norm(it.q.q);
  if (exact.has(k)) { console.log("EXACT DUP:", exact.get(k), "==", it.key); errs++; }
  else exact.set(k, it.key);
}
const sets = all.map((it) => ({ key: it.key, q: it.q.q, t: toks(it.q.q) }));
let near = 0;
for (let i = 0; i < sets.length; i++) {
  for (let j = i + 1; j < sets.length; j++) {
    const a = sets[i].t, b = sets[j].t;
    let inter = 0;
    for (const w of a) if (b.has(w)) inter++;
    const jac = inter / (a.size + b.size - inter);
    if (jac >= TH) { near++; console.log(`NEAR(${jac.toFixed(2)}): ${sets[i].key} ~ ${sets[j].key} :: ${sets[i].q.slice(0, 62)} || ${sets[j].q.slice(0, 62)}`); }
  }
}

const perCreature = Object.keys(Q).map((c) => c + "=" + Q[c].length).join(" ");
const okr = {}, typ = {};
all.forEach((it) => { okr[it.q.okruh] = (okr[it.q.okruh] || 0) + 1; typ[it.q.type] = (typ[it.q.type] || 0) + 1; });
console.log("questions:", all.length, "| per creature:", perCreature);
console.log("okruhy:", Object.keys(OL).map((k) => k + "=" + (okr[k] || 0)).join(" "));
console.log("typy:", Object.keys(TL).map((k) => k + "=" + (typ[k] || 0)).join(" "));
console.log("errors:", errs, "| near-duplicates (>= " + TH + "):", near);
process.exit(errs || near ? 1 : 0);
