// Answer-length bias audit. Usage: node tools/audit_lengths.js [file.js] [--strict] [--list N]
// Flags MCQ sets where the correct option tends to be the longest (test-wiseness cue).
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.join(__dirname, "..");
const QDIR = path.join(ROOT, "js", "questions");
const ALL = ["aleksandrenko.js", "smisek.js", "plesinger.js", "filipenska.js", "plots.js", "exam.js"];

function loadFile(file) {
  const ctx = { window: {} };
  ctx.window = ctx;
  ctx.globalThis = ctx;
  vm.createContext(ctx);
  const src = fs.readFileSync(path.join(QDIR, file), "utf8");
  vm.runInContext(src, ctx, { filename: file, timeout: 5000 });
  const out = [];
  if (ctx.MMQ) {
    Object.keys(ctx.MMQ).forEach((cid) => ctx.MMQ[cid].forEach((q, i) => out.push({ cid, i, q })));
  }
  if (ctx.MMQ_EXAM) {
    Object.keys(ctx.MMQ_EXAM).forEach((cid) => ctx.MMQ_EXAM[cid].forEach((q, i) => out.push({ cid, i, q })));
  }
  if (ctx.MMQ_PLOT_QUESTIONS) {
    Object.keys(ctx.MMQ_PLOT_QUESTIONS).forEach((cid) => ctx.MMQ_PLOT_QUESTIONS[cid].forEach((q, i) => out.push({ cid, i, q })));
  }
  return out;
}

function audit(file) {
  const qs = loadFile(file);
  const rows = qs.map(({ cid, i, q }) => {
    const ls = (q.options || []).map((o) => String(o).length);
    const cl = ls[q.correct];
    const dl = ls.filter((_, k) => k !== q.correct);
    const maxD = Math.max(...dl);
    const avgD = dl.reduce((a, b) => a + b, 0) / dl.length;
    return { cid, i, cl, maxD, avgD, ratio: cl / avgD, longest: cl > maxD, tieLongest: cl === maxD, gap: cl - maxD, q };
  });
  const n = rows.length;
  const longest = rows.filter((r) => r.longest).length;
  const share = n ? longest / n : 0;
  const maxRatio = rows.reduce((m, r) => Math.max(m, r.ratio), 0);
  const avgRatio = n ? rows.reduce((m, r) => m + r.ratio, 0) / n : 0;
  const flagged = rows.filter((r) => r.ratio > 1.25 || r.longest).sort((a, b) => b.ratio - a.ratio);
  return { file, n, longest, share, maxRatio, avgRatio, rows, flagged };
}

const args = process.argv.slice(2);
const strict = args.includes("--strict");
const listN = args.includes("--list") ? +args[args.indexOf("--list") + 1] : 0;
const fileArg = args.find((a) => a.endsWith(".js"));
const files = fileArg ? [fileArg] : ALL;

let fail = false;
files.forEach((file) => {
  const a = audit(file);
  console.log(
    `${file}: n=${a.n} correct-longest=${a.longest} (${(a.share * 100).toFixed(0)}%) maxRatio=${a.maxRatio.toFixed(2)} avgRatio=${a.avgRatio.toFixed(2)}`
  );
  if (a.share > 0.3 || a.maxRatio > 1.35 || a.avgRatio > 1.08) fail = true;
  if (listN) {
    console.log("  flagged (correct longest or ratio>1.25):");
    a.flagged.slice(0, listN).forEach((r) => {
      console.log(
        `  ${r.cid}#${r.i} len=${r.cl} maxDistr=${r.maxD} ratio=${r.ratio.toFixed(2)} longest=${r.longest} | ${r.q.q.slice(0, 70).replace(/\s+/g, " ")}`
      );
    });
  }
});
if (strict) {
  console.log(fail ? "LENGTH AUDIT: FAIL (need longest-share <= 30%, maxRatio <= 1.35, avgRatio <= 1.08 per file)" : "LENGTH AUDIT: OK");
  process.exit(fail ? 1 : 0);
}
