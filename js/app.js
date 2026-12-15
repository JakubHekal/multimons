// MULTIMONS — engine: screens, battle, trénink, dex, audio, debug. UTF-8.
"use strict";

/* ================= save ================= */
const SAVE_KEY = "multimons-save";
const defaultSave = () => ({
  badges: [], evolution: 0,
  stats: { battles: 0, correct: 0, total: 0, bestStreak: 0 },
  wrong: {}, dex: {}, asked: {}, visited: [], seen: [], muted: false, readable: false, introSeen: false,
  champion: false,
});
function loadSave() {
  try { return Object.assign(defaultSave(), JSON.parse(localStorage.getItem(SAVE_KEY) || "{}")); }
  catch { return defaultSave(); }
}
function store() { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); }
let save = loadSave();

const $ = (id) => document.getElementById(id);
const screens = ["title", "intro", "map", "battle", "end", "win", "dex", "stats"];
let currentScreen = "title";

function go(name) {
  currentScreen = name;
  screens.forEach((s) => $("screen-" + s).classList.toggle("active", s === name));
  $("topbar").classList.toggle("hidden", name === "title");
  renderTopbar();
  if (name === "map") renderMap();
  Music.forScreen(name);
}

/* ================= topbar ================= */
function renderTopbar() {
  const row = $("badge-row");
  row.innerHTML = `<span class="badge-label">Odznaky <b>${save.badges.length}/4</b></span>`;
  TRAINERS.forEach((t) => {
    const earned = save.badges.includes(t.id);
    const d = document.createElement("span");
    d.className = "badge-slot" + (earned ? " earned" : "");
    d.style.setProperty("--accent", t.accent);
    d.title = earned ? t.name + " — odznak získán" : t.name + " — zatím neporažen";
    d.setAttribute("role", "img");
    d.setAttribute("aria-label", d.title);
    d.innerHTML = `<img src="assets/icons/badge.png" alt="">`;
    row.appendChild(d);
  });
  const mb = $("btn-mute");
  mb.innerHTML = `<img src="assets/icons/${save.muted ? "sound_off" : "sound_on"}.png" alt="">`;
  mb.setAttribute("aria-pressed", save.muted ? "true" : "false");
  mb.title = save.muted ? "Zvuk vypnut — klikni pro zapnutí" : "Zvuk zapnut — klikni pro vypnutí";
  const fb = $("btn-font");
  fb.classList.toggle("active", !!save.readable);
  fb.setAttribute("aria-pressed", save.readable ? "true" : "false");
  fb.title = save.readable ? "Čitelný font zapnut — klikni pro pixelový" : "Pixelový font — klikni pro čitelný";
}
// readable mode swaps the pixel display font for a plain sans-serif UI font (persisted)
function applyFont() { document.body.classList.toggle("readable", !!save.readable); }
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// "Ing. Radovan Smíšek, Ph.D." -> "Smíšek" (strip academic titles, take the actual family name)
const surname = (t) => t.name.replace(/,?\s*(Ph\.D\.|Ing\.|MSc\.|Bc\.)/g, "").trim().split(/\s+/).pop();
// short circuit names for the compact gym panel on the map (full labels stay in the VS card chips)
const OKRUH_SHORT = {
  1: "Úvod a data", 2: "Rozdělení a testy", 3: "Předzpracování", 4: "Vztahy", 5: "Shlukování", 6: "PCA",
  7: "Kernel PCA", 8: "Maticové rozklady", 9: "Faktorová analýza", 10: "t-SNE", 11: "UMAP",
};
// exam circuits (okruhy) covered by the trainer's team — shown before the battle starts
function trainerOkruhy(t) {
  const set = new Set();
  t.team.forEach((cid) => (QUESTIONS[cid] || []).forEach((q) => set.add(q.okruh)));
  return [...set].sort((a, b) => a - b);
}

/* ================= audio ================= */
const Music = {
  current: null, started: false, track: null,
  forScreen(name) {
    if (name === "battle") this.play("battle", true);
    else if ((name === "end" && battle && battle.result === "win") || name === "win") this.play("victory", false);
    else this.play("title", true);
  },
  stop() {
    if (this.current) { this.current.pause(); this.current = null; }
    this.track = null;
  },
  play(track, loop) {
    // keep the same track running across menus (map -> dex -> stats -> intro) instead of restarting it
    if (this.track === track && this.current && !this.current.paused && this.current.ended !== true) return;
    this.stop();
    if (save.muted || !this.started || document.hidden) return;
    const a = new Audio("assets/audio/" + track + ".wav");
    a.loop = loop;
    a.volume = 0.35;
    this.current = a;
    this.track = track;
    a.play().then(() => { if (this.current !== a) a.pause(); }).catch(() => {});
  },
  start() {
    if (this.started) return;
    this.started = true;
    Sfx.init();
    if (!save.muted) this.forScreen(currentScreen);
  },
};
// pause music while the browser window/tab is in the background; resume when it comes back
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    if (Music.current) Music.current.pause();
  } else if (!save.muted) {
    if (Music.current && Music.current.paused) Music.current.play().catch(() => {});
    else if (!Music.current) Music.forScreen(currentScreen);
  }
});
const Sfx = {
  ctx: null,
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} } },
  beep(freq, dur, type = "square", vol = 0.12, when = 0) {
    if (!this.ctx || save.muted) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type; o.frequency.value = freq;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(t); o.stop(t + dur);
  },
  click() { this.beep(600, 0.06); },
  correct() { this.beep(660, 0.09); this.beep(880, 0.14, "square", 0.12, 0.09); },
  wrong() { this.beep(160, 0.28, "sawtooth", 0.1); },
  ko() { [520, 400, 300, 200].forEach((f, i) => this.beep(f, 0.12, "square", 0.12, i * 0.1)); },
  heal() { this.beep(700, 0.1, "triangle"); this.beep(1050, 0.15, "triangle", 0.12, 0.1); },
  evolve() { [440, 550, 660, 880].forEach((f, i) => this.beep(f, 0.16, "triangle", 0.14, i * 0.12)); },
  start() { [392, 523, 659, 784].forEach((f, i) => this.beep(f, 0.11, "square", 0.11, i * 0.07)); },
  hit() { this.beep(220, 0.08, "square", 0.13); this.beep(140, 0.12, "sawtooth", 0.09, 0.05); },
  crit() { this.beep(990, 0.07); this.beep(1320, 0.08, "square", 0.12, 0.06); this.beep(1760, 0.16, "square", 0.12, 0.12); },
};

/* ================= ledger / weak questions ================= */
const qId = (cid, idx) => cid + "#" + idx;
function markAnswer(cid, idx, ok) {
  const id = qId(cid, idx);
  const e = save.wrong[id] || { w: 0, c: 0 };
  if (ok) { e.c++; if (e.c >= 2) e.b = save.stats.battles; } // cleared: remember when (Leitner decay)
  else { e.w++; e.c = 0; delete e.b; }
  save.wrong[id] = e;
  save.stats.total++;
  if (ok) save.stats.correct++;
  store();
}
const isWeak = (cid, idx) => { const e = save.wrong[qId(cid, idx)]; return !!e && e.w > 0 && e.c < 2; };
// spaced repetition: a cleared question becomes "due" again after 5 battles and resurfaces with extra weight
const DUE_AFTER_BATTLES = 5;
const isDue = (cid, idx) => { const e = save.wrong[qId(cid, idx)]; return !!e && e.c >= 2 && (save.stats.battles - (e.b || 0)) >= DUE_AFTER_BATTLES; };
// short labels in announcements / aria-live
function srAnnounce(text) { const el = $("sr-live"); if (el) el.textContent = text; }
function weakCountFor(creatureIds) {
  let n = 0;
  creatureIds.forEach((cid) => (QUESTIONS[cid] || []).forEach((_, i) => { if (isWeak(cid, i)) n++; }));
  return n;
}
function allWeak() {
  const out = [];
  Object.keys(QUESTIONS).forEach((cid) =>
    QUESTIONS[cid].forEach((_, i) => { if (isWeak(cid, i)) out.push({ cid, idx: i }); })
  );
  return out;
}

/* ================= map ================= */
let mapSel = null; // selected place id on the Brno map
const isVisited = (id) => (save.visited || []).includes(id);
const STOPS = MAP_PLACES.filter((p) => !p.trainer);
const postcardsCount = () => STOPS.filter((p) => isVisited(p.id)).length;
// boss gate: 3 badges AND all 9 Brno postcards collected (exploration matters)
function bossLockReason() {
  if (save.badges.length < 3) return "Zamčeno — nejdřív poraz 3 trenéry";
  const left = STOPS.length - postcardsCount();
  if (left > 0) return `Zamčeno — chybí ${left} ${left === 1 ? "pohlednice" : left < 5 ? "pohlednice" : "pohlednic"} z Brna (celkem ${STOPS.length})`;
  return "";
}

// The page never scrolls. When the stage is too short for a readable map, the map keeps a
// comfortable size and can be dragged inside the clipped stage (pointer pan, clamped).
const mapView = { x: 0, y: 0, w: 0, h: 0, rw: 0, rh: 0, drag: null, moved: false };

function clampPan() {
  const maxX = Math.max(0, (mapView.w - mapView.rw) / 2);
  const maxY = Math.max(0, (mapView.h - mapView.rh) / 2);
  mapView.x = Math.max(-maxX, Math.min(maxX, mapView.x));
  mapView.y = Math.max(-maxY, Math.min(maxY, mapView.y));
  $("map-wrap").style.transform = `translate(calc(-50% + ${Math.round(mapView.x)}px), calc(-50% + ${Math.round(mapView.y)}px))`;
}
function centerMapOn(p) {
  if (mapView.h <= mapView.rh && mapView.w <= mapView.rw) { mapView.x = 0; mapView.y = 0; clampPan(); return; }
  mapView.x = (0.5 - p.x / 100) * mapView.w;
  mapView.y = (0.5 - p.y / 100) * mapView.h;
  clampPan();
}
function fitMap() {
  const stage = $("map-stage");
  const wrap = $("map-wrap");
  const r = stage.getBoundingClientRect();
  if (r.width < 10 || r.height < 10) return;
  // always fit the whole map inside the stage (no pan / no scrolling needed); stage grows when panel is compact
  let w;
  if (window.matchMedia("(min-width: 900px)").matches) {
    // desktop: snap to integer multiples of the 180x200 native map (2x = 360, 3x = 540) so pixels stay crisp
    const n = Math.max(1, Math.min(3, Math.floor(Math.min(r.width / 180, r.height / 200))));
    w = 180 * n;
    mapView.w = w; mapView.h = 200 * n;
  } else {
    w = Math.floor(Math.max(140, Math.min(r.width, r.height * 0.9, 440)));
    mapView.w = w; mapView.h = Math.floor(w / 0.9);
  }
  mapView.rw = r.width; mapView.rh = r.height;
  wrap.style.width = mapView.w + "px";
  wrap.style.height = mapView.h + "px";
  clampPan();
}

function renderMap() {
  const evo = EVO[save.evolution];
  const stops = MAP_PLACES.filter((p) => !p.trainer);
  const visitedCount = stops.filter((p) => isVisited(p.id)).length;
  $("map-hero").innerHTML =
    `<img src="${evo.back}" alt="${evo.name}">` +
    `<div><b>${evo.name}</b><span>${save.badges.length}/4 odznaků · ${visitedCount}/${stops.length} pohlednic</span></div>`;
  const nodes = $("map-nodes");
  nodes.innerHTML = "";
  const bossLocked = !!bossLockReason();
  MAP_PLACES.forEach((p) => {
    const t = p.trainer ? TRAINERS.find((tr) => tr.id === p.trainer) : null;
    const locked = !!(t && t.boss && bossLocked);
    const beaten = !!(t && save.badges.includes(t.id));
    const weak = t ? weakCountFor(t.team) : 0;
    const visited = !t && isVisited(p.id);
    const b = document.createElement("button");
    b.type = "button";
    b.className = "map-node" + (t ? " gym" : " landmark") + (locked ? " locked" : "") + (beaten ? " beaten" : "") + (visited ? " visited" : "") + (p.lab === "top" ? " lab-top" : "");
    b.dataset.id = p.id;
    b.style.left = p.x + "%";
    b.style.top = p.y + "%";
    b.setAttribute("aria-label", p.label + (t ? " — " + t.name : ""));
    if (t) { b.style.setProperty("--accent", t.accent); if (t.boss) b.classList.add("boss"); }
    let marks = "";
    if (beaten) marks += `<img class="node-mark mark-badge" src="assets/icons/badge.png" alt="Odznak">`;
    if (locked) marks += `<img class="node-mark mark-lock" src="assets/icons/lock.png" alt="Zamčeno">`;
    if (visited) marks += `<img class="node-mark mark-done" src="assets/icons/check.png" alt="Prozkoumáno">`;
    if (weak) marks += `<span class="node-weak"><img src="assets/icons/weak.png" alt="">${weak}</span>`;
    b.innerHTML =
      `<span class="node-icon"><img src="assets/map/${p.id}.png" alt="">${marks}</span>` +
      `<span class="node-label">${p.label}</span>`;
    b.addEventListener("click", () => {
      if (mapView.moved) return;
      Sfx.click(); mapSel = p.id; renderMapPanel(); centerMapOn(p);
    });
    nodes.appendChild(b);
  });
  if (!mapSel || !MAP_PLACES.some((p) => p.id === mapSel)) {
    // default: next unbeaten unlocked gym, else the boss
    const next = TRAINERS.find((t) => !save.badges.includes(t.id) && !(t.boss && bossLocked)) || TRAINERS[TRAINERS.length - 1];
    mapSel = MAP_PLACES.find((p) => p.trainer === next.id).id;
  }
  renderMapPanel();
  $("btn-finale").classList.toggle("hidden", !save.champion);
  fitMap();
  centerMapOn(MAP_PLACES.find((p) => p.id === mapSel));
}

function renderMapPanel() {
  const p = MAP_PLACES.find((x) => x.id === mapSel);
  const panel = $("map-panel");
  document.querySelectorAll(".map-node").forEach((n) => n.classList.toggle("selected", n.dataset.id === mapSel));
  if (!p) { panel.innerHTML = ""; return; }
  const t = p.trainer ? TRAINERS.find((tr) => tr.id === p.trainer) : null;
  if (!t) {
    const visited = isVisited(p.id);
    panel.innerHTML =
      `<div class="place-head"><img class="place-icon" src="assets/map/${p.id}.png" alt=""><div><div class="place-name">${p.label}</div><div class="place-sub">Brno · zastávka s pohlednicí</div></div></div>` +
      `<p class="place-quip">${p.quip}</p>` +
      (visited
        ? `<div class="postcard" tabindex="0"><div class="pc-head"><span class="pc-title">Pohlednice z Brna: ${esc(p.label)}</span><span class="pc-stamp"><img src="assets/icons/check.png" alt="">ve sbírce</span></div>` +
          `<div class="pc-fact">${esc(p.fact)}</div></div>`
        : `<p class="tip-hint"><img class="inline-icon" src="assets/icons/book.png" alt="">Zastávka skrývá pohlednici z Brna. Prozkoumej ji a přidej do sbírky.</p>` +
          `<button id="btn-explore" class="btn wide">Prozkoumat zastávku</button>`);
    if (!visited) $("btn-explore").addEventListener("click", () => {
      save.visited.push(p.id); store(); Sfx.evolve(); renderMap();
    });
    fitMap();
    return;
  }
  const lockReason = t.boss ? bossLockReason() : "";
  const locked = !!lockReason;
  const beaten = save.badges.includes(t.id);
  const weak = weakCountFor(t.team);
  const status = beaten
    ? `<span class="panel-status done"><img src="assets/icons/badge.png" alt="">Odznak získán</span>`
    : locked
      ? `<span class="panel-status locked"><img src="assets/icons/lock.png" alt="">${esc(lockReason)}</span>`
      : `<span class="panel-status open">Připraven k souboji</span>`;
  panel.innerHTML =
    `<div class="panel-gym">` +
      `<img class="gym-portrait" src="${t.sprite}" alt="">` +
      `<div class="gym-info">` +
        `<div class="gym-name">${t.name}</div>` +
        `<div class="gym-title">${t.title}</div>` +
        `<div class="gym-themes"><b>Témata:</b> ${trainerOkruhy(t).map((k) => esc(OKRUH_SHORT[k] || OKRUH_LABELS[k] || "")).join(" · ")}</div>` +
        `<p class="gym-quip">${p.label}: ${p.quip}</p>` +
        `<div class="gym-team">${t.team.map((cid) => `<span class="team-mon"><img src="${CREATURES[cid].sprite}" alt="${CREATURES[cid].name}" title="${CREATURES[cid].name} — ${CREATURES[cid].topic}"><i>${CREATURES[cid].name}</i></span>`).join("")}</div>` +
        (weak ? `<span class="weak-chip"><img src="assets/icons/weak.png" alt="">${weak} slabá místa — vrací se v soubojích</span>` : "") +
        status +
      `</div>` +
    `</div>` +
    `<button id="btn-gym-start" class="btn wide${locked ? " btn-locked" : ""}">${beaten ? "Rematch" : locked ? "Zamčeno" : "Vyzvat na souboj!"}</button>`;
  $("btn-gym-start").addEventListener("click", () => {
    Sfx.click();
    if (locked) alert(lockReason);
    else startBattle(t.id);
  });
  fitMap();
}

/* ================= battle engine ================= */
let battle = null;

// Draw weights: weak questions come back 3x more often until cleared (2 correct in a row),
// questions seen recently fade out so the same ones do not repeat battle after battle.
function qWeight(cid, i) {
  const weak = isWeak(cid, i);
  const due = !weak && isDue(cid, i);
  let w = weak ? RULES.weakWeight : due ? 2.5 : 1;
  if (!weak && !due && (save.seen || []).includes(qId(cid, i))) w *= 0.15;
  return w;
}
function markSeen(cid, idx) {
  const id = qId(cid, idx);
  save.seen = (save.seen || []).filter((x) => x !== id);
  save.seen.push(id);
  if (save.seen.length > 40) save.seen.shift();
  if (!save.asked) save.asked = {};
  save.asked[id] = true; // permanent: Multidex review shows every question met in battle
  store();
}
function weightedPick(pool, exclude, count) {
  const avail = pool.map((_, i) => i).filter((i) => !exclude.has(i));
  const picked = [];
  while (picked.length < count && avail.length) {
    let total = 0;
    const ws = avail.map((i) => {
      const w = qWeight(pool[i]._cid, i);
      total += w;
      return w;
    });
    let r = Math.random() * total;
    let chosen = avail[avail.length - 1];
    for (let k = 0; k < avail.length; k++) { r -= ws[k]; if (r <= 0) { chosen = avail[k]; break; } }
    picked.push(chosen);
    avail.splice(avail.indexOf(chosen), 1);
  }
  // shuffle the hand so creature questions never come in bank order
  for (let i = picked.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [picked[i], picked[j]] = [picked[j], picked[i]]; }
  return picked;
}
// Opening hand for one creature: random weighted pick, but up to 2 weak questions are guaranteed in.
function drawHand(cid, pool, used) {
  const picked = weightedPick(pool, used, RULES.drawPerCreature);
  const weakAvail = pool.map((_, i) => i).filter((i) => !used.has(i) && isWeak(cid, i));
  const want = Math.min(2, weakAvail.length);
  let have = picked.filter((i) => isWeak(cid, i)).length;
  for (const wi of weakAvail) {
    if (have >= want) break;
    if (picked.includes(wi)) continue;
    const pos = picked.map((p, k) => k).reverse().find((k) => !isWeak(cid, picked[k]));
    if (pos == null) break;
    picked[pos] = wi;
    have++;
  }
  return picked;
}

function startBattle(trainerId) {
  const trainer = TRAINERS.find((t) => t.id === trainerId);
  const evo = EVO[save.evolution];
  battle = {
    trainer, result: null,
    teamIdx: 0,
    creatureHp: trainer.team.map((cid) => CREATURES[cid].hp),
    used: trainer.team.map(() => new Set()),
    queues: [],
    playerHp: evo.maxHp, maxHp: evo.maxHp,
    timerSeconds: RULES.timerSeconds,
    streak: 0, bestStreak: 0, correct: 0, total: 0,
    missed: new Map(),
    timer: null, locked: true,
    clickFrac: 0, clickChoice: -1,
  };
  trainer.team.forEach((cid, ti) => {
    const pool = QUESTIONS[cid].map((q) => Object.assign({ _cid: cid }, q));
    const picked = drawHand(cid, pool, battle.used[ti]);
    battle.queues.push(picked);
    picked.forEach((i) => battle.used[ti].add(i));
  });
  // DOM setup
  const scene = $("battle-scene");
  scene.className = "battle-scene theme-" + trainer.theme;
  $("screen-battle").classList.remove("media");
  $("enemy-trainer").src = trainer.sprite;
  $("enemy-trainer").alt = trainer.name;
  $("player-creature").src = evo.back;
  $("player-creature").alt = evo.name;
  $("player-lv").textContent = 18 + save.evolution * 4;
  $("player-name").textContent = evo.name;
  renderTeamDots();
  go("battle");
  showVsBanner(trainer, evo);
  activateCreature(true);
}
// Pre-battle card (covers the whole battle screen): who you face, which exam circuits (témata)
// the trainer's team goes through, and their taunt. Click anywhere to skip.
function showVsBanner(trainer, evo) {
  document.querySelectorAll(".vs-banner").forEach((n) => n.remove());
  $("question-card").classList.add("wait-start");
  const okruhy = trainerOkruhy(trainer);
  const v = document.createElement("div");
  v.className = "vs-banner";
  v.innerHTML =
    `<div class="vs-top"><div class="vs-side vs-player"><img src="${evo.sprite}" alt=""><span>${evo.name}</span></div>` +
    `<div class="vs-text">VS</div>` +
    `<div class="vs-side vs-enemy"><img src="${trainer.sprite}" alt=""><span>${esc(surname(trainer))}</span></div></div>` +
    `<div class="vs-themes"><div class="vs-themes-title">Témata, kterými tě provede:</div><div class="vs-chips">` +
      okruhy.map((k) => `<span class="vs-chip">${k}. ${esc(OKRUH_LABELS[k] || "")}</span>`).join("") +
    `</div></div>` +
    `<div class="vs-line"><span class="vs-line-text"></span></div>` +
    `<div class="vs-skip">Klikni kamkoli pro start</div>`;
  $("screen-battle").appendChild(v);
  typeText(v.querySelector(".vs-line-text"), "„" + trainer.intro + "“", 15);
  Sfx.start();
  battleFlash("white");
  const dur = Math.max(2800, trainer.intro.length * 15 + 1900 + okruhy.length * 160);
  battle.vsDelay = dur;
  let done = false;
  const finish = () => {
    if (done) return; done = true;
    clearTimeout(outT);
    clearTimeout(battle.introTimer);
    v.classList.add("vs-out");
    setTimeout(() => v.remove(), 280);
    if (battle && !battle.result && !battle.current) askNext();
  };
  const outT = setTimeout(finish, dur);
  v.addEventListener("click", finish);
}
function battleFlash(kind) {
  const scene = $("battle-scene");
  let f = scene.querySelector(".flash-layer");
  if (!f) { f = document.createElement("div"); f.className = "flash-layer"; scene.appendChild(f); }
  f.className = "flash-layer";
  void f.offsetWidth;
  f.classList.add("go-" + kind);
}
function typeText(el, text, speed = 16) {
  clearInterval(el._typer);
  el.textContent = "";
  let i = 0;
  el._typer = setInterval(() => {
    i++;
    el.textContent = text.slice(0, i);
    if (i >= text.length) clearInterval(el._typer);
  }, speed);
}
function toast(el, icon) {
  el.innerHTML = `<img class="toast-icon" src="assets/icons/${icon}.png" alt=""><span class="toast-text"></span>`;
  return el.querySelector(".toast-text");
}
function stopToast(el) {
  clearInterval(el._typer);
  const old = el.querySelector(".toast-text");
  if (old) clearInterval(old._typer);
}

function renderTeamDots() {
  const dots = $("team-dots");
  dots.innerHTML = "";
  battle.trainer.team.forEach((cid, i) => {
    const d = document.createElement("div");
    d.className = "team-dot" + (battle.creatureHp[i] <= 0 ? " ko" : i === battle.teamIdx ? " current" : "");
    dots.appendChild(d);
  });
  const alive = battle.creatureHp.filter((hp) => hp > 0).length;
  const txt = document.createElement("span");
  txt.className = "team-txt";
  txt.textContent = alive + "/" + battle.trainer.team.length;
  dots.appendChild(txt);
}

function activateCreature(first) {
  const cid = battle.trainer.team[battle.teamIdx];
  const cr = CREATURES[cid];
  const img = $("enemy-creature");
  img.src = cr.sprite;
  img.className = "creature-sprite enter-in";
  img.alt = cr.name;
  $("enemy-name").textContent = cr.name;
  $("enemy-lv").textContent = Math.round(cr.hp / 5);
  $("enemy-topic").textContent = cr.topic;
  // entrance quip bubble in the scene (cosmetic flavour only)
  if (cr.cry) {
    const scene = $("battle-scene");
    scene.querySelectorAll(".cry-pop").forEach((n) => n.remove());
    const c = document.createElement("div");
    c.className = "cry-pop";
    c.textContent = cr.name + ": „" + cr.cry + "“";
    scene.appendChild(c);
    setTimeout(() => c.remove(), 1700);
  }
  save.dex[cid] = true; store();
  renderTeamDots();
  updateHpBars();
  setTimeout(() => { img.classList.remove("enter-in"); }, 600);
  battle.introTimer = setTimeout(askNext, first ? (battle.vsDelay || 1450) : 800);
}

function askNext() {
  if (!battle || battle.result) return;
  const teamIdx = battle.teamIdx;
  const cid = battle.trainer.team[teamIdx];
  if (!battle.queues[teamIdx].length) {
    const pool = QUESTIONS[cid];
    if (battle.used[teamIdx].size >= pool.length) {
      // pool exhausted (should not happen with 10+ pools) — reuse random
      battle.queues[teamIdx].push(Math.floor(Math.random() * pool.length));
    } else {
      const enriched = pool.map((q) => Object.assign({ _cid: cid }, q));
      const pick = weightedPick(enriched, battle.used[teamIdx], 1);
      battle.queues[teamIdx].push(pick[0]);
      battle.used[teamIdx].add(pick[0]);
    }
  }
  const idx = battle.queues[teamIdx].shift();
  battle.current = { cid, idx };
  markSeen(cid, idx);
  renderQuestion(cid, idx);
}

function qMedia(q) {
  return q.img ? `<img class="question-img" src="${q.img}" alt="${q.imgAlt || "graf k otázce"}" loading="eager">` : "";
}
// designed HTML table for table-type questions (readable columns, header row, right-aligned numbers)
function qTable(q) {
  if (!q.table) return "";
  const t = q.table;
  const head = t.head && t.head.length
    ? `<thead><tr>${t.head.map((c, i) => `<th scope="col"${t.rowHead && i === 0 ? ' class="corner"' : ""}>${esc(c)}</th>`).join("")}</tr></thead>` : "";
  const body = (t.rows || []).map((r) => `<tr>${r.map((c, i) =>
    (t.rowHead && i === 0) ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`).join("")}</tr>`).join("");
  return `<div class="q-table-wrap"><table class="q-table">${head}<tbody>${body}</tbody></table></div>`;
}
function renderQuestion(cid, idx) {
  const q = QUESTIONS[cid][idx];
  battle.locked = false;
  $("question-card").classList.remove("wait-start");
  // plot / table questions get the collapsed battlefield + full-width visual on phones
  $("screen-battle").classList.toggle("media", !!(q.img || q.table));
  const weakNow = isWeak(cid, idx);
  $("q-weak").classList.toggle("hidden", !weakNow);
  $("question-card").classList.toggle("is-weak", weakNow);
  $("q-type").textContent = TYPE_LABELS[q.type] || "Otázka";
  $("q-type").className = "q-type t-" + q.type;
  $("q-okruh").textContent = "okruh " + q.okruh + " · " + (OKRUH_LABELS[q.okruh] || "");
  $("question-text").textContent = q.q;
  srAnnounce((TYPE_LABELS[q.type] || "Otázka") + ": " + q.q);
  const oldImg = document.querySelector("#question-card .question-img");
  if (oldImg) oldImg.remove();
  const oldTable = document.querySelector("#question-card .q-table-wrap");
  if (oldTable) oldTable.remove();
  if (q.table) $("question-text").insertAdjacentHTML("afterend", qTable(q));
  if (q.img) {
    const im = document.createElement("img");
    im.className = "question-img";
    im.src = q.img;
    im.alt = q.imgAlt || "graf k otázce";
    im.addEventListener("load", fitBattle);
    $("question-text").after(im);
  }
  const grid = $("answer-grid");
  grid.innerHTML = "";
  // shuffle option order on every question so the correct answer cannot be memorised by position
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  battle.order = order;
  order.forEach((oi, i) => {
    const opt = q.options[oi];
    const b = document.createElement("button");
    b.className = "answer-btn move-" + "abcd"[i] + (opt.length > 110 ? " xlong" : opt.length > 60 ? " long" : "");
    b.dataset.i = i;
    b.innerHTML = `<span class="move-key">${i + 1}</span><span class="move-label"></span>`;
    b.querySelector(".move-label").textContent = opt;
    b.addEventListener("click", () => answer(i));
    grid.appendChild(b);
  });
  const why0 = $("why-toast");
  stopToast(why0);
  delete why0.dataset.owner;
  why0.classList.add("hidden");
  why0.innerHTML = "";
  battle.awaiting = false;
  fitBattle();
  battle.timeLeft = battle.timerSeconds;
  const fill = $("timer-fill");
  fill.classList.remove("danger");
  fill.style.width = "100%";
  clearInterval(battle.timer);
  const t0 = Date.now();
  battle.timer = setInterval(() => {
    const elapsed = (Date.now() - t0) / 1000;
    const frac = 1 - elapsed / battle.timerSeconds;
    battle.timeLeft = Math.max(0, battle.timerSeconds - elapsed);
    if (frac <= 0.25) fill.classList.add("danger");
    if (frac <= 0) { fill.style.width = "0%"; answer(-1); return; }
    fill.style.width = (frac * 100).toFixed(1) + "%";
  }, 100);
}

function fitBattle() {
  const scr = $("screen-battle");
  if (!scr || currentScreen !== "battle") return;
  scr.classList.remove("tight");
  // wide desktop (>= 900px): battlefield and card sit side by side; only the card can overflow vertically
  const wide = window.matchMedia("(min-width: 900px)").matches;
  const card = $("question-card");
  const over = wide ? (card.scrollHeight > card.clientHeight + 1) : (scr.scrollHeight > scr.clientHeight + 1);
  if (over) scr.classList.add("tight");
}

function answer(chosen) {
  if (!battle || battle.locked || battle.result) return;
  battle.locked = true;
  clearInterval(battle.timer);
  const { cid, idx } = battle.current;
  const q = QUESTIONS[cid][idx];
  const order = battle.order || [0, 1, 2, 3];
  const ok = chosen >= 0 && order[chosen] === q.correct;
  const correctDisplay = order.indexOf(q.correct);
  const btns = [...document.querySelectorAll(".answer-btn")];
  btns.forEach((b, i) => {
    b.disabled = true;
    if (i === correctDisplay) b.classList.add("correct");
    else if (i === chosen) b.classList.add("wrong");
    else b.classList.add("dim");
  });
  battle.total++;
  if (ok) handleCorrect();
  else handleWrong(cid, idx, q);
}

function handleCorrect() {
  battle.correct++;
  battle.streak++;
  battle.bestStreak = Math.max(battle.bestStreak, battle.streak);
  const crit = battle.streak >= 3;
  const tBonus = Math.ceil(battle.clickFrac * RULES.timeBonusMax);
  const dmg = RULES.baseDamage + tBonus + (crit ? RULES.streakBonus : 0);
  srAnnounce("Správně. Poškození " + dmg + ".");
  const teamIdx = battle.teamIdx;
  battle.creatureHp[teamIdx] = Math.max(0, battle.creatureHp[teamIdx] - dmg);
  const wasWeak = isWeak(battle.current.cid, battle.current.idx);
  markAnswer(battle.current.cid, battle.current.idx, true);
  const weakLeft = isWeak(battle.current.cid, battle.current.idx);
  Sfx.correct();
  // animations
  const playerSprite = $("player-creature");
  playerSprite.classList.add("lunge");
  const enemySprite = $("enemy-creature");
  setTimeout(() => {
    enemySprite.classList.add("hit-flash");
    spawnDmg(enemySprite, dmg, false, crit ? "crit" : "");
    spawnImpact(enemySprite, crit ? "#ffd24a" : "#e8836f");
    if (crit) { spawnDmg(enemySprite, "Kritický zásah! +" + RULES.streakBonus, false, "crit-label"); Sfx.crit(); }
    else Sfx.hit();
    if (!crit && tBonus >= 10) spawnDmg(enemySprite, "Rychlá odpověď +" + tBonus, false, "crit-label");
    if (wasWeak && !weakLeft) { spawnDmg(enemySprite, "Slabé místo vyčištěno!", false, "crit-label"); Sfx.evolve(); }
    else if (wasWeak && weakLeft) spawnDmg(enemySprite, "Ještě 1 správně na vyčištění", false, "crit-label");
    battleFlash(crit ? "gold" : "white");
    updateHpBars();
  }, 200);
  if (battle.streak >= 2) showCombo(battle.streak);
  setTimeout(() => { playerSprite.classList.remove("lunge"); enemySprite.classList.remove("hit-flash"); }, 700);
  setTimeout(afterAnswer, 950);
}
function showCombo(n) {
  const scene = $("battle-scene");
  scene.querySelectorAll(".combo-pop").forEach((c) => c.remove());
  const c = document.createElement("div");
  c.className = "combo-pop" + (n >= 3 ? " hot" : "");
  c.textContent = "COMBO ×" + n;
  scene.appendChild(c);
  setTimeout(() => c.remove(), 1300);
}

function handleWrong(cid, idx, q) {
  battle.streak = 0;
  const hit = battle.trainer.power;
  battle.playerHp = Math.max(0, battle.playerHp - hit);
  markAnswer(cid, idx, false);
  battle.missed.set(qId(cid, idx), { cid, idx, chosen: Math.max(0, battle.clickChoice) });
  srAnnounce("Špatně. Správná odpověď: " + q.options[q.correct] + ". " + (q.why || ""));
  Sfx.wrong();
  const enemySprite = $("enemy-creature");
  enemySprite.classList.add("lunge");
  $("battle-scene").classList.add("shake");
  const playerSprite = $("player-creature");
  setTimeout(() => {
    playerSprite.classList.add("hit-flash");
    spawnDmg(playerSprite, hit, false, "hurt");
    spawnImpact(playerSprite, "#c94a3a");
    battleFlash("red");
    Sfx.hit();
    updateHpBars();
  }, 200);
  setTimeout(() => {
    enemySprite.classList.remove("lunge");
    playerSprite.classList.remove("hit-flash");
    $("battle-scene").classList.remove("shake");
  }, 600);
  // wrong answer: keep the correct option highlighted and wait for the player (no auto-advance)
  // no repeat of the same question inside a battle: weak revision happens in later battles
  showWhyToast(q);
  battle.awaiting = true;
}

function showWhyToast(q) {
  const why = $("why-toast");
  stopToast(why);
  delete why.dataset.owner;
  why.innerHTML =
    `<div class="toast-body"><img class="toast-icon" src="assets/icons/bulb.png" alt=""><span class="toast-text"></span></div>` +
    `<button type="button" id="btn-continue" class="btn continue">Pokračovat</button>`;
  why.classList.remove("hidden");
  typeText(why.querySelector(".toast-text"), q.why || "", 12);
  $("btn-continue").addEventListener("click", continueBattle);
}

function continueBattle() {
  if (!battle || !battle.awaiting || battle.result) return;
  battle.awaiting = false;
  Sfx.click();
  afterAnswer();
}

function afterAnswer() {
  if (!battle || battle.result) return;
  battle.awaiting = false;
  $("why-toast").classList.add("hidden");
  if (battle.playerHp <= 0) return endBattle("loss");
  if (battle.creatureHp[battle.teamIdx] <= 0) return koCreature();
  askNext();
}

function koCreature() {
  Sfx.ko();
  const img = $("enemy-creature");
  img.classList.add("ko-out");
  const koHeal = RULES.koHeal;
  battle.playerHp = Math.min(battle.maxHp, battle.playerHp + koHeal);
  spawnDmg($("player-creature"), "+" + koHeal, true);
  setTimeout(() => Sfx.heal(), 300);
  setTimeout(() => {
    battle.teamIdx++;
    while (battle.teamIdx < battle.trainer.team.length && battle.creatureHp[battle.teamIdx] <= 0) battle.teamIdx++;
    if (battle.teamIdx >= battle.trainer.team.length) return endBattle("win");
    img.classList.remove("ko-out");
    updateHpBars();
    activateCreature(false);
  }, 900);
}

function updateHpBars() {
  const teamIdx = battle.teamIdx;
  const cr = CREATURES[battle.trainer.team[teamIdx]];
  $("enemy-hp-fill").style.width = Math.max(0, (battle.creatureHp[teamIdx] / cr.hp) * 100) + "%";
  $("enemy-hp-text").textContent = Math.max(0, battle.creatureHp[teamIdx]) + " / " + cr.hp;
  $("player-hp-fill").style.width = Math.max(0, (battle.playerHp / battle.maxHp) * 100) + "%";
  $("player-hp-text").textContent = battle.playerHp + " / " + battle.maxHp;
  const thresh = (el, hp, max) => {
    const r = max ? hp / max : 0;
    el.classList.toggle("low", r <= 0.2);
    el.classList.toggle("mid", r > 0.2 && r <= 0.5);
  };
  thresh($("enemy-hp-fill"), battle.creatureHp[teamIdx], cr.hp);
  thresh($("player-hp-fill"), battle.playerHp, battle.maxHp);
}

function spawnDmg(anchor, text, heal, extra) {
  const layer = $("dmg-layer");
  const el = document.createElement("div");
  el.className = "dmg-num" + (heal ? " heal" : "") + (extra ? " " + extra : "");
  el.textContent = text;
  const rect = anchor.getBoundingClientRect();
  const layerRect = layer.getBoundingClientRect();
  el.style.left = rect.left - layerRect.left + rect.width / 2 - 20 + "px";
  el.style.top = rect.top - layerRect.top + 10 + "px";
  layer.appendChild(el);
  setTimeout(() => el.remove(), extra === "crit-label" ? 1400 : 1000);
}
function spawnImpact(anchor, color) {
  const layer = $("dmg-layer");
  const rect = anchor.getBoundingClientRect();
  const layerRect = layer.getBoundingClientRect();
  const cx = rect.left - layerRect.left + rect.width / 2;
  const cy = rect.top - layerRect.top + rect.height / 2;
  for (let i = 0; i < 8; i++) {
    const s = document.createElement("div");
    s.className = "spark";
    const a = (i / 8) * Math.PI * 2 + Math.random() * 0.4;
    const d = 30 + Math.random() * 20;
    s.style.left = cx - 5 + "px";
    s.style.top = cy - 5 + "px";
    s.style.setProperty("--dx", Math.round(Math.cos(a) * d) + "px");
    s.style.setProperty("--dy", Math.round(Math.sin(a) * d) + "px");
    s.style.background = color;
    layer.appendChild(s);
    setTimeout(() => s.remove(), 560);
  }
}
/* keyboard 1-4 answers */
document.addEventListener("keydown", (e) => {
  if (currentScreen !== "battle" || !battle || battle.result) return;
  if (battle.awaiting && (e.key === "Enter" || e.key === " " || e.key === "Spacebar")) { e.preventDefault(); continueBattle(); return; }
  if (battle.locked) return;
  const k = "1234".indexOf(e.key);
  if (k < 0) return;
  const btns = [...document.querySelectorAll("#answer-grid .answer-btn")];
  if (!btns[k] || btns[k].disabled) return;
  const fill = $("timer-fill");
  battle.clickFrac = Math.max(0, parseFloat(fill.style.width) / 100 || 0);
  battle.clickChoice = k;
  answer(k);
});

/* battle click bookkeeping — capture time fraction before answer() clears timer */
document.addEventListener("click", (e) => {
  if (!battle || battle.locked) return;
  if (e.target.classList && e.target.classList.contains("answer-btn")) {
    const fill = $("timer-fill");
    battle.clickFrac = Math.max(0, parseFloat(fill.style.width) / 100 || 0);
    const btns = [...document.querySelectorAll(".answer-btn")];
    battle.clickChoice = btns.indexOf(e.target);
  }
}, true);

function endBattle(result) {
  battle.result = result;
  clearInterval(battle.timer);
  save.stats.battles++;
  save.stats.bestStreak = Math.max(save.stats.bestStreak, battle.bestStreak);
  const firstWin = result === "win" && !save.badges.includes(battle.trainer.id);
  if (firstWin) {
    save.badges.push(battle.trainer.id);
    if (save.evolution < EVO.length - 1) save.evolution++;
  }
  const mastered = result === "win" && TRAINERS.every((tr) => save.badges.includes(tr.id));
  if (mastered) save.champion = true;
  srAnnounce(result === "win" ? "Vítězství!" : "Porážka. Tvůj parťák omdlel.");
  store();
  renderEnd(result, firstWin);
  if (mastered) {
    renderWin();
    go("win");
    confetti(90);
  } else {
    go("end");
  }
}

/* ================= final win screen: all 4 badges collected ================= */
function renderWin() {
  const evo = EVO[save.evolution];
  const acc = save.stats.total ? Math.round((save.stats.correct / save.stats.total) * 100) : 0;
  const cards = MAP_PLACES.filter((p) => !p.trainer && isVisited(p.id)).length;
  const stops = MAP_PLACES.filter((p) => !p.trainer).length;
  const askedN = Object.keys(save.asked || {}).length;
  const card = $("win-card");
  card.innerHTML =
    `<img class="win-icon" src="assets/icons/trophy.png" alt="">` +
    `<h2 class="win-title">Šampion VMM!</h2>` +
    `<p class="win-sub">Zvládl jsi celý kurz Vícerozměrné analýzy dat.<br>Porazil jsi všechny čtyři vyučující a získal 4 z 4 odznaků.</p>` +
    `<div class="win-hero"><img src="${evo.sprite}" alt="${evo.name}"><div><b>${evo.name}</b><span>tvůj parťák · Mistr dat</span></div></div>` +
    `<div class="win-teachers">` + TRAINERS.map((t) => `<div class="win-teacher"><img src="${t.sprite}" alt="${esc(t.name)}"><span class="win-badge" style="background:${t.accent}"><img src="assets/icons/badge.png" alt=""></span><i>${esc(surname(t))}</i></div>`).join("") + `</div>` +
    `<div class="win-stats">` +
      `<div class="stat-pill">Odznaky<b>4 / 4</b></div>` +
      `<div class="stat-pill">Souboje<b>${save.stats.battles}</b></div>` +
      `<div class="stat-pill">Úspěšnost<b>${acc} %</b></div>` +
      `<div class="stat-pill">Série<b>${save.stats.bestStreak}</b></div>` +
      `<div class="stat-pill">Otázky<b>${askedN}</b></div>` +
      `<div class="stat-pill">Pohlednice<b>${cards} / ${stops}</b></div>` +
    `</div>` +
    `<p class="win-note"><img class="inline-icon" src="assets/icons/bulb.png" alt="">Teď už jen zbývá zkouška. Hodně štěstí u ústní části!</p>` +
    `<div class="win-actions">` +
      (battle && battle.missed && battle.missed.size ? `<button class="btn" id="btn-win-review" style="background:#2f5f8a">Chyby z finále</button>` : "") +
      `<button class="btn" id="btn-win-dex" style="background:#6b4b96">Multidex</button>` +
      `<button class="btn" id="btn-win-map" style="background:var(--teal-dark)">Na mapu</button>` +
    `</div>`;
  $("btn-win-map").addEventListener("click", () => { Sfx.click(); go("map"); });
  $("btn-win-dex").addEventListener("click", () => { Sfx.click(); renderDex(); });
  if ($("btn-win-review")) $("btn-win-review").addEventListener("click", () => { Sfx.click(); go("end"); });
  Sfx.evolve();
}

/* ================= end screen ================= */
function renderEnd(result, firstWin) {
  const t = battle.trainer;
  const acc = battle.total ? Math.round((battle.correct / battle.total) * 100) : 0;
  const card = $("end-card");
  let html = "";
  if (result === "win") {
    html += `<img class="end-icon" src="assets/icons/trophy.png" alt=""><div class="end-title">Vítězství!</div>`;
    html += `<div class="end-sub">Porazil jsi tým: ${t.name}</div>`;
    if (t.winLine) html += `<div class="end-quote">„${esc(t.winLine)}“ — ${esc(surname(t))}</div>`;
    if (firstWin && save.evolution > 0) {
      html += `<img class="intro-sprite evo-glow" src="${EVO[save.evolution].sprite}" alt="">` +
        `<div class="end-sub"><strong>${EVO[save.evolution - 1].name} se vyvinul v ${EVO[save.evolution].name}!</strong> (max HP nyní ${EVO[save.evolution].maxHp})</div>`;
      Sfx.evolve();
    }
    if (t.boss) {
      html += `<div class="end-boss"><img class="inline-icon" src="assets/icons/badge.png" alt=""><span class="end-title">Absolvoval jsi MPC-VMM!</span></div>`;
    }
    confetti(40);
  } else {
    html += `<img class="end-icon" src="assets/icons/sleep.png" alt=""><div class="end-title">Tvůj ${EVO[save.evolution].name} omdlel…</div>`;
    html += `<div class="end-sub">${t.name} tě porazil. Projdi si chyby a zkus to znovu!</div>`;
    if (t.loseLine) html += `<div class="end-quote">„${esc(t.loseLine)}“ — ${esc(surname(t))}</div>`;
  }
  html += `<div class="end-stats">
    <div class="stat-pill">Přesnost<b>${acc} %</b></div>
    <div class="stat-pill">Správně<b>${battle.correct}/${battle.total}</b></div>
    <div class="stat-pill">Nejlepší streak<b>${battle.bestStreak}</b></div>
  </div>`;
  if (battle.missed.size) {
    html += `<h3>Chybné odpovědi — projdi si je:</h3><div class="review-list" tabindex="0">`;
    battle.missed.forEach((m) => {
      const q = QUESTIONS[m.cid][m.idx];
      html += `<div class="review-item"><div class="rev-q">${esc(q.q)}</div>` +
        (q.table ? qTable(q) : "") +
        (q.img ? `<img class="review-img" src="${q.img}" alt="">` : "") +
        `<div class="rev-a"><img class="inline-icon" src="assets/icons/check.png" alt="">${esc(q.options[q.correct])}</div>` +
        (q.why ? `<div class="rev-why">${esc(q.why)}</div>` : "") + `</div>`;
    });
    html += `</div>`;
  } else {
    html += `<p class="muted"><img class="inline-icon" src="assets/icons/sparkle.png" alt="">Bez chyby! Skvělá práce.</p>`;
  }
  const weakN = allWeak().length;
  if (weakN) {
    html += `<p class="end-weak"><img class="inline-icon" src="assets/icons/weak.png" alt="">Slabá místa: ${weakN}. Vrátí se v dalším souboji — dvě správné odpovědi za sebou je vyčistí.</p>`;
  }
  html += `<div class="end-actions">`;
  if (result === "loss") html += `<button class="btn" id="btn-retry">Rematch</button>`;
  else if (battle.missed.size || weakN) html += `<button class="btn" id="btn-revise" style="background:#2f5f8a">Odveta na chyby</button>`;
  html += `<button class="btn" id="btn-to-map" style="background:var(--teal-dark)">Na mapu</button></div>`;
  card.innerHTML = html;
  $("btn-to-map").addEventListener("click", () => { Sfx.click(); go("map"); });
  if (result === "loss") $("btn-retry").addEventListener("click", () => { Sfx.click(); startBattle(t.id); });
  if ($("btn-revise")) $("btn-revise").addEventListener("click", () => { Sfx.click(); startBattle(t.id); });
}

function confetti(n) {
  const layer = document.createElement("div");
  layer.className = "confetti-layer";
  document.body.appendChild(layer);
  const colors = ["#e8836f", "#d9a441", "#4fa79b", "#7aa860", "#8b6bb1"];
  for (let i = 0; i < n; i++) {
    const bit = document.createElement("div");
    bit.className = "confetti-bit";
    bit.style.left = Math.random() * 100 + "vw";
    bit.style.background = colors[i % colors.length];
    bit.style.animationDuration = (2 + Math.random() * 2.5) + "s";
    bit.style.animationDelay = Math.random() * 0.8 + "s";
    bit.style.borderRadius = Math.random() > 0.5 ? "50%" : "2px";
    layer.appendChild(bit);
  }
  setTimeout(() => layer.remove(), 6000);
}

/* ================= Multidex: creature decks, weak-questions deck, stats ================= */
let dexSel = { items: [], i: 0, deckName: "", cid: null };

function dexQuestionIds(cid) {
  const asked = save.asked || {};
  const ids = Object.keys(asked).filter((k) => k.startsWith(cid + "#"))
    .map((k) => +k.split("#")[1])
    .filter((i) => Number.isInteger(i) && QUESTIONS[cid] && QUESTIONS[cid][i]);
  if (!ids.length && save.dex[cid] && QUESTIONS[cid]) return QUESTIONS[cid].map((_, i) => i); // legacy save fallback
  return ids.sort((a, b) => a - b);
}

// per-creature progress over its whole question bank:
// correct = answered right and not currently weak, wrong = weak (missed, not yet cleared twice),
// unseen = never met in battle.
function creatureStats(cid) {
  const arr = QUESTIONS[cid] || [];
  let correct = 0, wrong = 0, unseen = 0;
  const asked = save.asked || {};
  arr.forEach((_, i) => {
    const id = qId(cid, i);
    if (isWeak(cid, i)) wrong++;
    else if (asked[id] || save.wrong[id]) correct++;
    else unseen++;
  });
  return { total: arr.length, correct, wrong, unseen, seen: arr.length - unseen };
}

function renderDex() {
  $("dex-main").classList.remove("hidden");
  $("dex-review").classList.add("hidden");
  const list = $("dex-list");
  list.innerHTML = "";
  TRAINERS.forEach((t) => {
    t.team.forEach((cid) => {
      const cr = CREATURES[cid];
      const seen = !!save.dex[cid];
      const st = creatureStats(cid);
      const row = document.createElement("button");
      row.type = "button";
      row.className = "dex-row" + (seen ? "" : " locked");
      row.disabled = !seen;
      row.dataset.cid = cid;
      let body;
      if (seen && st.total) {
        const pc = (st.correct / st.total) * 100;
        const pw = (st.wrong / st.total) * 100;
        body =
          `<div class="dex-bar" title="Správně ${st.correct}, chybně ${st.wrong}, zbývá ${st.unseen} z ${st.total}">` +
            `<span class="db-c" style="width:${pc.toFixed(1)}%"></span>` +
            `<span class="db-w" style="width:${pw.toFixed(1)}%"></span>` +
            `<span class="db-u"></span>` +
          `</div>` +
          `<div class="dex-counts"><span class="dc-c">${st.correct} správně</span><span class="dc-w">${st.wrong} chybně</span><span class="dc-u">${st.unseen} zbývá</span></div>`;
      } else {
        body = `<div class="dex-counts"><span class="dc-u">${seen ? "" : "neobjeveno · "}${st.total} otázek celkem</span></div>`;
      }
      row.innerHTML =
        `<img src="${seen ? cr.sprite : "assets/sprites/unknown.png"}" alt="">` +
        `<div class="dex-col">` +
          `<div class="dex-name-row"><span class="dex-name">${seen ? cr.name : "???"}</span><span class="dex-count">${st.total} ot.</span></div>` +
          `<div class="dex-topic">${seen ? cr.topic : "ještě nepotkán"}</div>` +
          body +
        `</div>`;
      if (seen) row.addEventListener("click", () => { Sfx.click(); openDexReview(cid, 0); });
      list.appendChild(row);
    });
  });
  // weak-questions deck shortcut (replaces the old standalone training mode, now inside Multidex)
  const weakN = allWeak().length;
  const wb = $("btn-dex-weak");
  wb.classList.toggle("hidden", !weakN);
  if (weakN) $("dex-weak-label").textContent = `Slabá místa (${weakN})`;
  go("dex");
}

function openDexReview(cid, i) {
  const items = dexQuestionIds(cid).map((idx) => ({ cid, idx }));
  showReview({ items, i: Math.max(0, Math.min(items.length - 1, i)), deckName: CREATURES[cid].name, cid });
}
function openWeakDeck() {
  const items = allWeak().sort((a, b) => {
    const qa = QUESTIONS[a.cid][a.idx], qb = QUESTIONS[b.cid][b.idx];
    const ea = save.wrong[qId(a.cid, a.idx)] || {}, eb = save.wrong[qId(b.cid, b.idx)] || {};
    return (qb.okruh - qa.okruh) || ((eb.w || 0) - (ea.w || 0));
  });
  if (!items.length) return;
  showReview({ items, i: 0, deckName: "Slabá místa", cid: items[0].cid });
}
function showReview(state) {
  dexSel = state;
  $("dex-main").classList.add("hidden");
  $("dex-review").classList.remove("hidden");
  renderDexReview();
}

function renderDexReview() {
  const { items, i, deckName, cid } = dexSel;
  const card = $("rev-card");
  const cur = items[i];
  const curCid = cur ? cur.cid : cid;
  const cr = CREATURES[curCid];
  const prefix = deckName === "Slabá místa" ? "Slabá místa" : cr.name;
  $("rev-counter").textContent = items.length ? `Otázka ${i + 1} / ${items.length} · ${prefix}` : cr.name;
  if (!items.length) {
    card.innerHTML = `<div class="rev-head"><img src="${cr.sprite}" alt=""><div><b>${cr.name}</b><span>${cr.topic}</span></div></div>` +
      `<p class="rev-empty">Zatím jsi od tohoto tvora žádnou otázku neviděl. Bojuj s ním a jeho otázky se tu objeví.</p>`;
    $("btn-rev-prev").disabled = true;
    $("btn-rev-next").disabled = true;
    return;
  }
  const q = QUESTIONS[curCid][cur.idx];
  const letters = "ABCD";
  card.innerHTML =
    `<div class="rev-head"><img src="${cr.sprite}" alt=""><div><b>${cr.name}</b><span>${cr.topic}</span></div></div>` +
    `<div class="q-meta"><span class="q-type t-${q.type}">${TYPE_LABELS[q.type] || "Otázka"}</span>` +
    `<span class="q-okruh">okruh ${q.okruh} · ${esc(OKRUH_LABELS[q.okruh] || "")}</span></div>` +
    `<div class="rev-q">${esc(q.q)}</div>` +
    (q.table ? qTable(q) : "") +
    (q.img ? `<img class="question-img" src="${q.img}" alt="${esc(q.imgAlt || "graf k otázce")}">` : "") +
    `<div class="rev-opts">` + q.options.map((o, k) => {
      const ok = k === q.correct;
      return `<div class="rev-opt${ok ? " correct" : ""}"><img class="mark" src="assets/icons/${ok ? "check" : "cross"}.png" alt=""><span class="orig">${letters[k]})</span><span>${esc(o)}</span></div>`;
    }).join("") + `</div>` +
    (q.why ? `<div class="rev-why-box"><img src="assets/icons/bulb.png" alt=""><span>${esc(q.why)}</span></div>` : "");
  card.scrollTop = 0;
  $("btn-rev-prev").disabled = i <= 0;
  $("btn-rev-next").disabled = i >= items.length - 1;
}

/* ================= stats screen: accuracy per circuit / trainer / task type + save export ================= */
function qResult(cid, i) {
  const id = qId(cid, i);
  if (isWeak(cid, i)) return "w";
  if (save.wrong[id] || (save.asked || {})[id]) return "c";
  return "u";
}
function statRow(label, tot, c, w) {
  const pc = tot ? (c / tot) * 100 : 0, pw = tot ? (w / tot) * 100 : 0;
  const acc = (c + w) ? Math.round((c / (c + w)) * 100) : null;
  return `<div class="st-row"><div class="st-label"><span>${esc(label)}</span><b>${c}/${c + w}${acc != null ? " · " + acc + " %" : ""}</b></div>` +
    `<div class="dex-bar"><span class="db-c" style="width:${pc.toFixed(1)}%"></span><span class="db-w" style="width:${pw.toFixed(1)}%"></span><span class="db-u"></span></div></div>`;
}
function renderStats() {
  const body = $("stats-body");
  const all = [];
  Object.keys(QUESTIONS).forEach((cid) => QUESTIONS[cid].forEach((q, i) => all.push({ cid, i, q })));
  const tally = (arr) => { let c = 0, w = 0; arr.forEach((it) => { const r = qResult(it.cid, it.i); if (r === "c") c++; else if (r === "w") w++; }); return { c, w, n: arr.length }; };
  let html = "";
  // per circuit (okruhy 1-11)
  html += `<h3 class="st-h"><img class="inline-icon" src="assets/icons/book.png" alt="">Okruhy ke zkoušce</h3>`;
  Object.keys(OKRUH_LABELS).forEach((k) => {
    const arr = all.filter((it) => String(it.q.okruh) === k);
    const t = tally(arr);
    html += statRow(`${k}. ${OKRUH_SHORT[k] || OKRUH_LABELS[k]}`, t.n, t.c, t.w);
  });
  // per trainer
  html += `<h3 class="st-h"><img class="inline-icon" src="assets/icons/badge.png" alt="">Trenéři</h3>`;
  TRAINERS.forEach((tr) => {
    const arr = all.filter((it) => tr.team.includes(it.cid));
    const t = tally(arr);
    html += statRow(surname(tr), t.n, t.c, t.w);
  });
  // per task type
  html += `<h3 class="st-h"><img class="inline-icon" src="assets/icons/bulb.png" alt="">Typy úloh</h3>`;
  Object.keys(TYPE_LABELS).forEach((k) => {
    const arr = all.filter((it) => it.q.type === k);
    if (!arr.length) return;
    const t = tally(arr);
    html += statRow(TYPE_LABELS[k], t.n, t.c, t.w);
  });
  const weakN = allWeak().length;
  html += `<p class="st-note">${weakN ? `Slabá místa: ${weakN} — najdeš je v Multidexu pod tlačítkem „Slabá místa“.` : "Žádná slabá místa. Skvělá práce!"} Vypnuté otázky (·) jsi ještě v souboji neviděl.</p>`;
  body.innerHTML = html;
  go("stats");
}
function exportSave() {
  const code = btoa(unescape(encodeURIComponent(JSON.stringify(save))));
  window.prompt("Zkopíruj si kód postupu (funguje i na jiném zařízení):", code);
}
function importSave() {
  const raw = window.prompt("Vlož kód postupu:");
  if (!raw) return;
  try {
    const obj = JSON.parse(decodeURIComponent(escape(atob(raw.trim()))));
    if (!obj || typeof obj !== "object" || !Array.isArray(obj.badges)) throw new Error("bad");
    save = Object.assign(defaultSave(), obj);
    store();
    alert("Postup načten.");
    location.reload();
  } catch { alert("Neplatný kód postupu."); }
}

/* ================= debug (?debug=1) ================= */
function runDebug() {
  const errs = [];
  const counts = {};
  TRAINERS.forEach((t) =>
    t.team.forEach((cid) => {
      const arr = QUESTIONS[cid];
      const need = t.boss ? 12 : 10;
      if (!arr || !arr.length) return errs.push(cid + ": chybí banka otázek");
      if (arr.length < need) errs.push(cid + ": jen " + arr.length + " otázek (min " + need + ")");
      counts[cid] = arr.length;
      arr.forEach((q, i) => {
        if (!q.q || !q.why) errs.push(cid + "#" + i + ": prázdné q/why");
        if (q.img && !/^assets\/plots\/[a-z0-9_-]+\.png$/.test(q.img)) errs.push(cid + "#" + i + ": neplatná cesta k obrázku " + q.img);
        if (!Array.isArray(q.options) || q.options.length !== 4) errs.push(cid + "#" + i + ": nesprávný počet opcí");
        else {
          if (new Set(q.options.map((s) => (s || "").toLowerCase().trim())).size < 4) errs.push(cid + "#" + i + ": duplicitní optiony");
          if (!(Number.isInteger(q.correct) && q.correct >= 0 && q.correct <= 3)) errs.push(cid + "#" + i + ": correct mimo rozsah");
        }
      });
    })
  );
  // correct-index distribution
  let dist = [0, 0, 0, 0];
  Object.values(QUESTIONS).forEach((arr) => arr.forEach((q) => { if (q.correct >= 0 && q.correct <= 3) dist[q.correct]++; }));
  // oral-exam coverage: all 11 circuits + all task types must be represented
  const okr = {}, typ = {};
  Object.keys(QUESTIONS).forEach((cid) => QUESTIONS[cid].forEach((q, i) => {
    okr[q.okruh] = (okr[q.okruh] || 0) + 1;
    typ[q.type] = (typ[q.type] || 0) + 1;
    if (!OKRUH_LABELS[q.okruh]) errs.push(cid + "#" + i + ": neznámý okruh " + q.okruh);
    if (!TYPE_LABELS[q.type]) errs.push(cid + "#" + i + ": neznámý typ " + q.type);
  }));
  Object.keys(OKRUH_LABELS).forEach((k) => { const n = okr[k] || 0; if (n < 6) errs.push("okruh " + k + " (" + OKRUH_LABELS[k] + "): jen " + n + " otázek (min 6)"); });
  Object.keys(TYPE_LABELS).forEach((k) => { const n = typ[k] || 0; if (n < 5) errs.push("typ " + k + " (" + TYPE_LABELS[k] + "): jen " + n + " otázek (min 5)"); });
  // simulation: random player vs full boss team
  const sim = simulateBattle();
  const overlay = document.createElement("div");
  overlay.style.cssText = "position:fixed;top:0;left:0;right:0;z-index:999;background:#fff8ec;color:#4a3f35;font:12px/1.5 monospace;padding:12px;max-height:60vh;overflow:auto;box-shadow:0 4px 20px rgba(0,0,0,.3)";
  const ok = errs.length === 0 && sim.ok;
  overlay.innerHTML =
    `<b style="font-size:16px;color:${ok ? "#4c9a2a" : "#c0392b"}">${ok ? "DEBUG OK" : "CHYBY"}</b><br>` +
    "Otázky: " + Object.entries(counts).map(([k, v]) => k + "=" + v).join(", ") + "<br>" +
    "Rozložení správných indexů: " + dist.join(", ") + "<br>" +
    "Okruhy: " + Object.keys(OKRUH_LABELS).map((k) => k + "=" + (okr[k] || 0)).join(", ") + "<br>" +
    "Typy úloh: " + Object.keys(TYPE_LABELS).map((k) => TYPE_LABELS[k] + "=" + (typ[k] || 0)).join(", ") + "<br>" +
    "Simulace boje: " + (sim.ok ? "OK" : "SELHALA") + " — otázek: " + sim.turns + ", výsledek: " + sim.result +
    (sim.note ? ", " + sim.note : "") + "<br>" +
    (errs.length ? "<b>Nalezené chyby:</b><br>" + errs.slice(0, 40).join("<br>") : "Schéma otázek v pořádku.") +
    "<br><small>Světlo: test skončí vítězstvím nebo porážkou v konečném počtu tahů.</small>";
  document.body.appendChild(overlay);
}

function simulateBattle() {
  // pure engine replica (no DOM): player answers correctly with p=0.55, timing frac 0.6
  const t = TRAINERS[3]; // boss — nejdelší tým
  const evo = EVO[save.evolution];
  let playerHp = evo.maxHp, streak = 0, teamIdx = 0, turns = 0;
  const creatureHp = t.team.map((cid) => CREATURES[cid].hp);
  const used = t.team.map(() => new Set());
  const queues = t.team.map((cid) => {
    const pool = QUESTIONS[cid].map((q, i) => ({ i, w: 1 }));
    const q1 = [];
    while (q1.length < RULES.drawPerCreature && q1.length < pool.length) {
      const cand = pool.filter((p) => !used[t.team.indexOf(cid)].has(p.i));
      if (!cand.length) break;
      const pick = cand[Math.floor(Math.random() * cand.length)];
      q1.push(pick.i); used[t.team.indexOf(cid)].add(pick.i);
    }
    return q1;
  });
  while (turns < 300) {
    turns++;
    if (teamIdx >= t.team.length) return { ok: true, turns, result: "win" };
    if (playerHp <= 0) return { ok: true, turns, result: "loss" };
    if (!queues[teamIdx].length) {
      const cid = t.team[teamIdx];
      if (used[teamIdx].size >= QUESTIONS[cid].length) queues[teamIdx].push(Math.floor(Math.random() * QUESTIONS[cid].length));
      else {
        const cand = QUESTIONS[cid].map((_, i) => i).filter((i) => !used[teamIdx].has(i));
        const pick = cand[Math.floor(Math.random() * cand.length)];
        queues[teamIdx].push(pick); used[teamIdx].add(pick);
      }
    }
    queues[teamIdx].shift();
    const ok = Math.random() < 0.55;
    if (ok) {
      streak++;
      const dmg = RULES.baseDamage + Math.ceil(0.6 * RULES.timeBonusMax) + (streak >= 3 ? RULES.streakBonus : 0);
      creatureHp[teamIdx] -= dmg;
      if (creatureHp[teamIdx] <= 0) {
        playerHp = Math.min(evo.maxHp, playerHp + RULES.koHeal);
        teamIdx++;
      }
    } else {
      streak = 0;
      playerHp -= t.power;
    }
  }
  return { ok: false, turns, result: "timeout", note: "boj neskončil do 300 tahů" };
}

/* ================= test modes ================= */
// ?unlocked=1 — everything unlocked for testing (all badges, champion, max evolution, postcards,
// all creatures seen and all questions marked as met). Can be combined with ?debug=1.
function applyUnlockedMode() {
  const p = new URLSearchParams(location.search);
  if (p.get("unlocked") !== "1") return;
  save.badges = TRAINERS.map((t) => t.id);
  save.champion = true;
  save.evolution = EVO.length - 1;
  save.visited = MAP_PLACES.filter((x) => !x.trainer).map((x) => x.id);
  save.introSeen = true;
  Object.keys(QUESTIONS).forEach((cid) => {
    save.dex[cid] = true;
    (QUESTIONS[cid] || []).forEach((_, i) => { save.asked[cid + "#" + i] = true; });
  });
  save.wrong = {};
  save.stats = { battles: 10, correct: 80, total: 100, bestStreak: 8 };
  store();
}

/* ================= wire-up ================= */
document.addEventListener("DOMContentLoaded", () => {
  applyUnlockedMode();
  applyFont();
  renderTopbar(); // reflect saved mute icon / badges before the topbar first becomes visible
  $("btn-font").addEventListener("click", () => {
    save.readable = !save.readable; store();
    applyFont(); renderTopbar(); Sfx.click();
  });
  $("btn-start").addEventListener("click", () => {
    Music.start();
    Sfx.click();
    if (save.introSeen) go("map");
    else go("intro");
  });
  $("btn-intro-ok").addEventListener("click", () => {
    save.introSeen = true; store();
    Music.start();
    Sfx.click();
    go("map");
  });
  window.addEventListener("resize", () => {
    if (currentScreen === "map") fitMap();
    if (currentScreen === "battle") fitBattle();
  });
  const mapWrap = $("map-wrap");
  mapWrap.addEventListener("pointerdown", (e) => {
    if (mapView.h <= mapView.rh && mapView.w <= mapView.rw) return;
    mapView.drag = { px: e.clientX, py: e.clientY, x: mapView.x, y: mapView.y };
    mapView.moved = false;
  });
  window.addEventListener("pointermove", (e) => {
    const d = mapView.drag;
    if (!d) return;
    const dx = e.clientX - d.px, dy = e.clientY - d.py;
    if (Math.abs(dx) + Math.abs(dy) > 6) mapView.moved = true;
    if (!mapView.moved) return;
    mapView.x = d.x + dx; mapView.y = d.y + dy;
    clampPan();
  });
  const endMapDrag = () => {
    if (!mapView.drag) return;
    mapView.drag = null;
    setTimeout(() => { mapView.moved = false; }, 0);
  };
  window.addEventListener("pointerup", endMapDrag);
  window.addEventListener("pointercancel", endMapDrag);
  $("btn-finale").addEventListener("click", () => { Sfx.click(); renderWin(); go("win"); confetti(60); });
  $("btn-dex").addEventListener("click", () => { Sfx.click(); renderDex(); });
  $("btn-dex-exit").addEventListener("click", () => { Sfx.click(); go("map"); });
  $("btn-rev-back").addEventListener("click", () => { Sfx.click(); renderDex(); });
  $("btn-rev-prev").addEventListener("click", () => {
    if (dexSel.i <= 0) return;
    Sfx.click(); dexSel.i--; renderDexReview();
  });
  $("btn-rev-next").addEventListener("click", () => {
    if (dexSel.i >= dexSel.items.length - 1) return;
    Sfx.click(); dexSel.i++; renderDexReview();
  });
  $("btn-dex-weak").addEventListener("click", () => { Sfx.click(); openWeakDeck(); });
  $("btn-stats").addEventListener("click", () => { Sfx.click(); renderStats(); });
  $("btn-stats-back").addEventListener("click", () => { Sfx.click(); renderDex(); });
  $("btn-export").addEventListener("click", () => { Sfx.click(); exportSave(); });
  $("btn-import").addEventListener("click", () => { Sfx.click(); importSave(); });
  $("btn-flee").addEventListener("click", () => {
    if (!battle) return go("map");
    clearInterval(battle.timer);
    battle = null;
    Sfx.click();
    go("map");
  });
  $("btn-mute").addEventListener("click", () => {
    save.muted = !save.muted; store();
    if (save.muted) Music.stop(); else Music.forScreen(currentScreen);
    renderTopbar();
  });
  $("btn-reset").addEventListener("click", () => {
    if (confirm("Opravdu smazat celý postup (odznaky, evoluce, statistiky)?")) {
      localStorage.removeItem(SAVE_KEY);
      location.reload();
    }
  });
  // title music can only start after first gesture anywhere
  document.addEventListener("pointerdown", () => Music.start(), { once: true });

  {
    const params = new URLSearchParams(location.search);
    if (params.get("debug") === "1") {
      // wait for question scripts to load; ?debug=1&unlocked=1 works together
      setTimeout(runDebug, 200);
    }
  }
  // PWA: installable + offline fallback (network-first, cache fallback)
  if ("serviceWorker" in navigator && /^https?:/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
});
