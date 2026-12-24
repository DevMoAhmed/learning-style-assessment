// The memory engine. It decides WHAT comes back, WHEN and HOW HARD, and puts it in the player's way inside every chapter.
//   gate()     three quick recalls before the next story step (retrieval practice, mixed on purpose)
//   round()    first thing on a new day: walk through the flat, words wait at fixed places (memory palace + spacing)
//   pretest()  guess four words of a chapter before it starts
//   finale()   recall the chapter's weakest words at the end · retell() tell the story three times, faster each time
import * as W from "./world.js";
import { EX } from "./words.js";
import { GRAMMAR } from "./grammar.js";
import { TELL } from "./tell.js";
import { $, esc, shuffle, dayKey, addDays } from "../engine/util.js";
import { gradeText, wordDiff, keywordHits, fold, clean, sim } from "../engine/grade.js";
import { review, isDue } from "../engine/srs.js";
import { canListen, listen, listenError } from "../engine/speech.js";
import { P, save, openPanel, closePanel, mc, say, sfx, gain, track, level, toast, badge, badgePop, renderGoal, fadeTo, go, down, wait, test, WORDS, chapterOf, objective, gemini, hasKey } from "./main.js";

export const mem = () => { const m = (P.mem ||= {}); m.r ||= { n: 0, ok: 0 }; m.loci ||= {}; m.tell ||= {}; m.fin ||= {}; return m; };
const gram = () => (P.gram ||= {});
const all = () => Object.values(WORDS).flat();
const keysOf = (n) => Object.keys(WORDS).filter((k) => (/^c(\d)_/.exec(k)?.[1] || "1") === String(n));
export const wordsOf = (n) => { const seen = new Set(); return keysOf(n).flatMap((k) => WORDS[k]).filter((w) => !seen.has(w.id) && seen.add(w.id)); };

// ---------- schedule ----------
// result: 2 = right at once, 1 = right after a hint, 0 = not known. One success per day moves a word up, never more.
export function schedule(card, result, kind, today = dayKey()) {
  const c = { box: 1, due: today, last: "", seen: 0, lapses: 0, ...card };
  const before = c.last;
  if (before === today && result === 2 && !isDue(c, today)) return { ...c, seen: c.seen + 1 }; // extra practice the same day
  const n = review(c, ["again", "hard", "good"][result], kind, today);
  // first day with a word, or a second try after forgetting it today: the real test is tomorrow
  if (result && (c.first === today || !c.seen || before === today)) Object.assign(n, { box: c.box, due: addDays(today, 1), movedUp: false });
  return n;
}
const asked = new Map(); // when each item was last shown in this session: nothing comes back within 90 seconds
function grade(id, result, kind) {
  const c = P.cards[id], today = dayKey(), m = mem();
  if (kind === "recall" && c?.last && c.last < today) { m.r.n++; if (result === 2) m.r.ok++; } // honest score: after at least one night
  P.cards[id] = schedule(c, result, kind); asked.set(id, Date.now());
  save(); badge();
}
function gradeRule(tag, result) {
  const c = gram()[tag] || {};
  P.gram[tag] = { ...schedule(c, result, "recall"), i: ((c.i ?? -1) + 1) % GRAMMAR[tag].s.length }; asked.set("g:" + tag, Date.now()); save();
}
const rested = (id, ms = 90000) => test.fast || Date.now() - (asked.get(id) || 0) > ms;
const forgotToday = (c) => c.last === dayKey();
export function dueWords() {
  return Object.keys(P.cards).filter((id) => P.words[id] && isDue(P.cards[id]) && rested(id) && (test.fast || Date.now() - (P.cards[id].t || 0) > 60000));
}
const reached = () => Math.max(chapterOf(P.step), ...Object.keys(P.done || {}).filter((n) => P.done[n]).map(Number), 1);
let lastRule = "";
function dueRule() {
  const top = reached(), l = Object.keys(GRAMMAR).filter((t) => GRAMMAR[t].from <= top && t !== lastRule && rested("g:" + t) && (!gram()[t] || isDue(gram()[t])));
  if (!l.length) return null;
  return (lastRule = shuffle(l).sort((a, b) => (gram()[b]?.lapses || 0) - (gram()[a]?.lapses || 0))[0]);
}
// A mix on purpose: something forgotten today, something old, something new, and one grammar sentence.
export function pickItems(n, rule = true) {
  const d = dueWords(), out = [];
  const again = shuffle(d.filter((id) => forgotToday(P.cards[id])));
  const old = d.filter((id) => P.cards[id].seen && !forgotToday(P.cards[id])).sort((a, b) => (P.cards[a].due < P.cards[b].due ? -1 : 1));
  const neu = d.filter((id) => !P.cards[id].seen).sort((a, b) => (P.cards[b].t || 0) - (P.cards[a].t || 0));
  while (out.length < n && (again.length || old.length || neu.length)) for (const l of [again, old, neu]) if (out.length < n && l.length) out.push({ w: l.shift() });
  const g = rule && out.length ? dueRule() : null;
  if (g) { if (out.length >= n) out.pop(); out.push({ g }); }
  return shuffle(out);
}

// ---------- one question ----------
const bare = (s) => clean(s.replace(/\(.*?\)/g, "").replace(/,\s*-\S+$/, "").replace(/\s*…\s*/g, " ")).replace(/[!?.]+$/, "").trim();
export const answersOf = (de) => [...new Set(de.split(/\s[/–]\s/).map(bare).concat(bare(de)))];
const simple = (de) => !/[…–/+]/.test(de) && bare(de).split(" ").length <= 4;
const ART = /^(der|die|das|den|dem|ein|eine|einen|einem|einer)\s+/i;
const low = (s) => fold(clean(s)).toLowerCase().replace(/[!?.,]/g, "");
// "ok" | "article" (right noun, wrong or missing article) | "no"
export function judge(v, answers) {
  if (gradeText(v, answers).result !== "wrong" || answers.some((a) => low(a) === low(v))) return "ok";
  for (const a of answers) {
    if (ART.test(a)) { if (low(a.replace(ART, "")) === low(v.trim().replace(ART, ""))) return "article"; if (ART.test(v.trim()) && low(a.match(ART)[1]) !== low(v.trim().match(ART)[1])) continue; }
    const x = low(v), y = low(a);
    if (y.length >= 5 && sim(v, a) >= 86 && x.slice(-2) === y.slice(-2)) return "ok"; // a typo, but not a wrong ending
  }
  return "no";
}
const gapOf = (s) => ({ parts: s.split(/\{.+?\}/), fill: [...s.matchAll(/\{(.+?)\}/g)].map((m) => m[1]), full: s.replace(/[{}]/g, "") });
const bold = (s) => esc(s).replace(/\{(.+?)\}/g, "<b>$1</b>");
const tease = (a) => a.split(" ").map((w) => (/^(der|die|das|ein|eine|einen)$/i.test(w) ? w : w.slice(0, Math.max(1, Math.ceil(w.length / 3))) + "…")).join(" ");

function block(root) { const b = document.createElement("div"); b.className = "ask"; root.appendChild(b); return b; }

// Produce the answer: type it or say it. One hint, then the solution, which has to be written once. Never a dead end.
function produce(root, { head, big, small = "", answers, full, done, hint }) {
  return new Promise((resolve) => {
    const b = block(root); let tries = 0, copy = false;
    b.innerHTML = `<div class="rq"><span>${head}</span><b>${big}</b>${small ? `<small>${small}</small>` : ""}</div>
      <div class="say"><input class="in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${full ? "Der ganze Satz auf Deutsch …" : "Auf Deutsch …"}" aria-label="Antwort auf Deutsch">${canListen() ? `<button class="ib" data-m aria-label="Sprechen"><i class="ti ti-microphone"></i></button>` : ""}<button class="ib pri" data-k aria-label="Prüfen"><i class="ti ti-check"></i></button></div>
      <button class="lnk" data-n>Weiß ich nicht</button><div data-f></div>`;
    const inp = $("input", b), f = $("[data-f]", b), sol = full || answers[0];
    const end = (r) => {
      b.querySelectorAll("input,button").forEach((x) => (x.disabled = true)); $("[data-n]", b).remove();
      sfx.good(); f.innerHTML = `<div class="fb good"><i class="ti ti-check"></i> ${done}</div>`; down();
      say(done.replace(/<[^>]+>/g, ""));
      setTimeout(() => resolve(r), test.fast ? 5 : r === 2 ? 1300 : 1700);
    };
    const show = () => {
      copy = true; tries = 9; $("[data-n]", b)?.classList.add("hidden");
      f.innerHTML = `<div class="fb tip">Lösung: <b>${esc(sol)}</b><br>Schreib oder sag sie einmal. Sie kommt später wieder.</div>`; inp.value = ""; inp.focus({ preventScroll: true }); say(sol); down();
    };
    const right = (v) => {
      if (!full) return judge(v, answers);
      const d = wordDiff(v, full); return d.filter((x) => x.ok).length / d.length >= 0.84 ? "ok" : "no";
    };
    const check = () => {
      const v = inp.value.trim(); if (!v || inp.disabled) return;
      const j = right(v);
      if (j === "ok") return end(copy ? 0 : tries ? 1 : 2);
      sfx.bad();
      if (copy) { f.innerHTML = `<div class="fb tip">Fast. Schau genau hin: <b>${esc(sol)}</b></div>`; return; }
      if (++tries >= 2) return show();
      f.innerHTML = `<div class="fb warn">${j === "article" ? "Das Wort stimmt. Aber welcher Artikel?" : `Noch nicht. Tipp: <b>${hint || esc(tease(sol))}</b>`}</div>`; down();
    };
    $("[data-k]", b).onclick = check; $("[data-n]", b).onclick = show;
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
    const m = $("[data-m]", b);
    if (m) m.onclick = async () => {
      if (m.classList.contains("rec")) return; m.classList.add("rec");
      try { const r = await listen({ onInterim: (t) => (inp.value = t) }); inp.value = r.alts.find((a) => right(a) === "ok") || r.text; m.classList.remove("rec"); check(); }
      catch (e) { m.classList.remove("rec"); f.innerHTML = `<div class="fb tip">${listenError(e.message)}</div>`; }
    };
    inp.focus({ preventScroll: true }); down();
  });
}
// First meeting with a word: hear it, choose the meaning, then say it in a sentence.
async function meet(root, id) {
  const w = P.words[id], opts = [w.en], pool = shuffle(all().filter((x) => x.en !== w.en && x.de !== w.de));
  for (const x of pool) { if (opts.length === 4) break; if (!opts.includes(x.en)) opts.push(x.en); }
  const wrong = await mc(root, { q: `Was heißt „${esc(w.de)}“?`, opts: opts.map(esc), a: 0 }, { speakQ: false });
  if (EX[id]) await new Promise((res) => {
    const b = block(root), full = gapOf(EX[id][0]).full;
    b.innerHTML = `<div class="rq"><span>Sag es laut mit</span><b>${bold(EX[id][0])}</b><small>${esc(EX[id][1])}</small></div><div class="row"><button class="btn" data-h><i class="ti ti-volume"></i> Nochmal</button><button class="btn pri" data-g style="flex:1">Laut gesagt, weiter</button></div>`;
    say(full); $("[data-h]", b).onclick = () => say(full); $("[data-g]", b).onclick = res; down();
  });
  return wrong === 0 ? 2 : wrong === 1 ? 1 : 0;
}
// The higher the box, the less help: meaning → word → gap in a sentence → whole sentence.
export function modeOf(id) {
  const c = P.cards[id] || {}, w = P.words[id];
  if (!c.seen) return "meet";
  if (!EX[id]) return "word";
  if (c.box >= 4) return "sentence";
  return c.box >= 2 || !simple(w.de) ? "gap" : "word";
}
async function askWord(root, id) {
  const w = P.words[id], mode = modeOf(id); let r;
  if (mode === "meet") r = await meet(root, id);
  else if (mode === "word") {
    const a = answersOf(w.de);
    r = await produce(root, { head: "Wie sagt man das auf Deutsch?", big: esc(w.en), small: level() === "expert" ? "" : `Es beginnt so: ${esc(a[0].split(" ").map((x) => (/^(der|die|das)$/.test(x) ? "…" : x[0] + "…")).join(" "))}`, answers: a, done: `<b>${esc(a[0])}</b>` });
  } else {
    const [s, en] = EX[id], g = gapOf(s);
    if (mode === "gap") r = await produce(root, { head: `Was fehlt? (${esc(w.en)})`, big: g.parts.map(esc).join(`<i class="gp"></i>`), small: level() === "easy" ? esc(en) : "", answers: [g.fill.join(" "), ...(g.fill.length === 1 ? answersOf(w.de).filter((x) => low(x) === low(g.fill[0])) : [])], done: bold(s) });
    else r = await produce(root, { head: "Sag den ganzen Satz auf Deutsch", big: esc(en), answers: [g.full], full: g.full, done: bold(s), hint: g.parts.map(esc).join("___") });
  }
  if (mode !== "meet") track(r === 2 ? 0 : 1);
  grade(id, r, mode === "meet" ? "recognize" : "recall");
  return r;
}
async function askRule(root, tag) {
  const G = GRAMMAR[tag], c = gram()[tag], [s, en, ...o] = G.s[((c?.i ?? -1) + 1) % G.s.length];
  const wrong = await mc(root, { q: esc(s).replace("___", `<i class="gp"></i>`), en: esc(en), opts: o.map(esc), a: 0, why: { 1: G.why, 2: G.why } });
  say(s.replace("___", o[0]));
  const r = wrong === 0 ? 2 : wrong === 1 ? 1 : 0;
  gradeRule(tag, r); return r;
}
export const askItem = (root, it) => (it.g ? askRule(root, it.g) : askWord(root, it.w));

// Several questions in one panel, one at a time, with progress dots. Returns how many were known at once.
export async function askAll(root, items) {
  let ok = 0; const res = [];
  for (let i = 0; i < items.length; i++) {
    root.innerHTML = `<div class="pd" role="img" aria-label="Frage ${i + 1} von ${items.length}">${items.map((_, k) => `<i class="${k < i ? (res[k] === 2 ? "ok" : "mid") : k === i ? "now" : ""}"></i>`).join("")}</div><div data-q></div>`;
    const r = await askItem($("[data-q]", root), items[i]); res.push(r);
    if (!document.contains(root)) return { ok, n: i + 1 };
    if (r === 2) ok++; gain(r === 2 ? 3 : 1);
  }
  return { ok, n: items.length };
}

// ---------- gate: the story waits for three recalls ----------
const THEME = {
  station: ["ti-ticket", "Fahrscheinkontrolle", "„Drei Fragen, dann dürfen Sie weiter.“"], street: ["ti-building", "Kurz stehen bleiben", "Drei Fragen auf dem Weg"], spati: ["ti-building-store", "Cans Kassen-Quiz", "„Ohne Quiz kein Einkauf!“"],
  flat: ["ti-notes", "Zettel am Spiegel", "Drei Dinge zum Erinnern"], amt: ["ti-rubber-stamp", "Kurze Prüfung", "Ordnung muss sein"], bank: ["ti-shield-lock", "Sicherheitsfrage", "Drei Fragen zur Sicherheit"],
  office: ["ti-key", "Türcode", "Der Code ist dein Deutsch"], server: ["ti-server", "Zugangskontrolle", "Drei Antworten öffnen das System"], roof: ["ti-confetti", "Murats Party-Quiz", "Drei Fragen, dann feiern wir"],
};
const EVERY = 150000; // at most one gate every 2.5 minutes
let lastGate = 0;
export const rest = () => (lastGate = Date.now());
export function gateFor(id) {
  if (test.noGate || round.on || Date.now() - lastGate < (test.fast ? 0 : EVERY)) return null;
  const o = objective(); if (o.target !== id) return null;
  const items = pickItems(level() === "expert" ? 4 : 3); return items.length >= 2 ? items : null;
}
export async function gate(items) {
  const [icon, title, sub] = THEME[W.currentArea()] || THEME.flat;
  const b = openPanel({ icon, title, sub, color: "l", closable: false });
  const { ok, n } = await askAll(b, items);
  rest(); badgePop(`${ok} von ${n} gewusst`, "ti-brain"); closePanel();
}

// ---------- guess first ----------
export async function pretest(n) {
  if (test.noGate) return;
  const l = shuffle(wordsOf(n).filter((w) => !P.words[w.id] && simple(w.de))).slice(0, 4);
  if (l.length < 4) return;
  const b = openPanel({ icon: "ti-bulb", title: "Rate mal!", sub: "Diese Wörter kommen gleich. Falsch raten ist erlaubt.", color: "m", closable: false });
  for (let i = 0; i < l.length; i++) {
    const w = l[i], o = shuffle([w, ...shuffle(all().filter((x) => x.en !== w.en)).slice(0, 2)]);
    b.innerHTML = `<div class="pd">${l.map((_, k) => `<i class="${k < i ? "ok" : k === i ? "now" : ""}"></i>`).join("")}</div><div class="rq"><span>Was könnte das heißen?</span><b>${esc(w.de)}</b></div><div class="opts">${o.map((x, k) => `<button class="opt" data-i="${k}"><i class="ti ti-circle"></i>${esc(x.en)}</button>`).join("")}</div><div data-f></div>`;
    say(w.de);
    await new Promise((res) => b.querySelectorAll("[data-i]").forEach((x) => (x.onclick = () => {
      const hit = o[+x.dataset.i] === w;
      b.querySelectorAll("[data-i]").forEach((y) => { y.disabled = true; if (o[+y.dataset.i] === w) y.classList.add("right"); });
      hit ? sfx.good() : sfx.coin();
      $("[data-f]", b).innerHTML = `<div class="fb ${hit ? "good" : "tip"}">${hit ? "Gut geraten!" : `Es heißt: <b>${esc(w.en)}</b>. Achte gleich im Kapitel darauf.`}</div><button class="btn pri big" data-w style="margin-top:12px">Weiter</button>`;
      gain(1); $("[data-w]", b).onclick = res; down();
    })));
  }
  closePanel();
}

// ---------- morning round: the flat as a memory palace ----------
// [id, where (German), x, y, z] in walking order around the room. A word keeps its place forever.
export const LOCI = [
  ["sofa", "auf dem Sofa", -2.6, 1.0, 1.1], ["fenster", "am Fenster", -3.1, 1.6, -0.8], ["regal", "im Regal", -1.4, 1.4, -2.4], ["uhr", "unter der Uhr", 0.6, 1.45, -2.7],
  ["bett", "auf dem Bett", 2.3, 0.9, -1.9], ["tisch", "auf dem Esstisch", 1.7, 1.15, 0.5], ["kasten", "am Schlüsselkasten", 3.2, 1.5, 1.3], ["pflanze", "neben der Pflanze", 2.6, 1.2, 2.3],
];
export const round = { on: false, items: [], i: 0, ok: 0, done: null };
export const roundDue = () => !test.noGate && P.step !== "start" && mem().day !== dayKey() && dueWords().length >= 4;
function drawLoci() {
  W.setLoci(round.on ? round.items.map((x, k) => ({ i: x.loc, x: LOCI[x.loc][2], y: LOCI[x.loc][3], z: LOCI[x.loc][4], text: k < round.i ? bare(P.words[x.id].de.split(/\s[/–]\s/)[0]) : "?", on: k <= round.i, done: k < round.i })) : []);
}
export function startRound() {
  const m = mem(), taken = new Set(), ids = pickItems(6, false).map((x) => x.w), items = [];
  for (const id of ids) { const l = m.loci[id]; if (l != null && !taken.has(l)) { taken.add(l); items.push({ id, loc: l, known: true }); } }
  for (const id of ids) if (!items.some((x) => x.id === id)) {
    const free = LOCI.findIndex((_, k) => !taken.has(k)); taken.add(free);
    items.push({ id, loc: free, known: false });
  }
  Object.assign(round, { on: true, items: items.sort((a, b) => a.loc - b.loc), i: 0, ok: 0 });
  return new Promise((res) => {
    round.done = res;
    fadeTo(() => go("flat")).then(() => { drawLoci(); renderGoal(); toast("Guten Morgen! In deiner Wohnung warten Wörter auf dich.", "good"); });
  });
}
export function roundGoal() {
  const x = round.items[round.i]; if (!x) return { de: "", en: "" };
  return { de: `Gedächtnis-Runde: Geh zum Fragezeichen ${LOCI[x.loc][1]}.`, en: `Memory round, ${round.i + 1} of ${round.items.length}: walk to the question mark. Every word keeps its own place.`, area: "flat", target: "loc:" + x.loc };
}
export const roundOpen = (id) => round.on && id === "loc:" + round.items[round.i]?.loc;
export async function roundUse() {
  const x = round.items[round.i], [, wo] = LOCI[x.loc], w = P.words[x.id];
  const b = openPanel({ icon: "ti-map-pin", title: "Gedächtnis-Runde", sub: `Was ist ${wo}?`, color: "g", closable: false });
  const r = await askItem(b, { w: x.id });
  if (r === 2) round.ok++; gain(r === 2 ? 3 : 1);
  if (!x.known) {
    b.innerHTML = `<div class="rq"><span>Leg das Wort hier ab</span><b>${esc(w.de)}</b><small>${esc(w.en)}</small></div><div class="fb tip" style="font-size:15.5px">Stell dir ein Bild vor: „${esc(bare(w.de.split(/\s[/–]\s/)[0]))}“ ${wo}. Riesig, laut, bunt. Je verrückter, desto besser.</div><button class="btn pri big" data-g style="margin-top:12px">Ich sehe es</button>`;
    await new Promise((res) => ($("[data-g]", b).onclick = res));
    mem().loci[x.id] = x.loc;
  }
  round.i++; save(); drawLoci();
  if (round.i < round.items.length) return closePanel();
  mem().day = dayKey(); rest(); save(); gain(10); sfx.win();
  b.innerHTML = `<div class="rq"><span>Runde geschafft</span><b>${round.ok} von ${round.items.length} sofort gewusst</b><small>Was du nicht wusstest, kommt heute nochmal.</small></div><button class="btn pri big" data-g style="margin-top:12px"><i class="ti ti-door-exit"></i> Raus in den Tag</button>`;
  $("[data-g]", b).onclick = () => { round.on = false; drawLoci(); closePanel(); round.done?.(); };
}

// ---------- end of a chapter ----------
export async function finale(n) {
  if (test.noGate) return;
  const l = shuffle(wordsOf(n).filter((w) => P.words[w.id] && P.cards[w.id])).sort((a, b) => (P.cards[b.id].lapses || 0) - (P.cards[a.id].lapses || 0) || P.cards[a.id].box - P.cards[b.id].box).slice(0, 6);
  if (l.length < 3) return;
  const b = openPanel({ icon: "ti-brain", title: "Kapitel-Finale", sub: "Was ist hängen geblieben? Ohne Nachschauen.", color: "g", closable: false });
  l.forEach((w) => { if (!P.cards[w.id].seen) P.cards[w.id].seen = 1; }); // at the end you produce the word, you don't just recognise it
  const g = dueRule(), { ok, n: tot } = await askAll(b, [...l.map((w) => ({ w: w.id })), ...(g ? [{ g }] : [])]);
  mem().fin[n] = [ok, tot]; save(); rest(); closePanel();
}

// Retelling, 3 rounds with less time and fewer cues. Speaking first, writing always possible.
const SECS = [60, 40, 25];
export function retell(n, { closable = false } = {}) {
  const T = TELL[n]; if (!T || test.noGate) return Promise.resolve();
  return new Promise((resolve) => {
    let r = 0, pen = !canListen(), stop = null, over = false; const log = [];
    const b = openPanel({ icon: "ti-microphone-2", title: "Erzähl die Geschichte", sub: "Dreimal dasselbe, jedes Mal schneller", color: "i", wide: true, closable, onClose: () => { over = true; stop?.(); resolve(); } });
    const later = `<button class="lnk" data-l>Jetzt nicht, später im Handy</button>`;
    const leave = () => $("[data-l]", b) && ($("[data-l]", b).onclick = closePanel);
    const cues = () => `<div class="cues">${T.p.map((p, i) => `<span>${i + 1}. ${r === 0 ? esc(p.start) : r === 1 ? esc(p.cue) : "?"}</span>`).join("")}</div>`;
    const intro = () => {
      b.innerHTML = `<div class="pd">${SECS.map((_, i) => `<i class="${i < r ? "ok" : i === r ? "now" : ""}"></i>`).join("")}</div><div class="rq"><span>Runde ${r + 1} von 3 · ${SECS[r] * (pen ? 3 : 1)} Sekunden</span><b>${esc(T.q)}</b>${level() === "expert" ? "" : `<small>${esc(T.en)}</small>`}</div>${cues()}
        <div class="row"><button class="btn pri" data-s style="flex:1"><i class="ti ${pen ? "ti-pencil" : "ti-microphone"}"></i> ${pen ? "Schreiben" : "Sprechen"}</button>${canListen() ? `<button class="btn" data-p>${pen ? "Lieber sprechen" : "Lieber schreiben"}</button>` : ""}</div>${later}`;
      $("[data-s]", b).onclick = run; leave(); if ($("[data-p]", b)) $("[data-p]", b).onclick = () => { pen = !pen; intro(); };
    };
    const run = async () => {
      const secs = SECS[r] * (pen ? 3 : 1), t0 = Date.now(); let text = "", live = true, cur = null, err = "";
      b.innerHTML = `<div class="meter"><i style="width:100%;transition:width ${secs}s linear"></i></div>${cues()}${pen ? `<textarea class="in" rows="5" aria-label="Deine Geschichte" placeholder="Schreib die ganze Geschichte …"></textarea>` : `<div class="paper" data-t style="min-height:96px"><span class="mut">Ich höre zu …</span></div>`}<button class="btn pri big" data-d style="margin-top:12px"><i class="ti ti-check"></i> Fertig</button>`;
      requestAnimationFrame(() => requestAnimationFrame(() => { const m = $(".meter i", b); if (m) m.style.width = "0%"; }));
      const ended = new Promise((res) => { const t = setTimeout(res, test.fast ? 60 : secs * 1000); stop = () => { clearTimeout(t); res(); }; $("[data-d]", b).onclick = stop; });
      if (pen) { $("textarea", b).focus({ preventScroll: true }); await ended; text = $("textarea", b)?.value || ""; }
      else {
        const show = (x) => { const e = $("[data-t]", b); if (e) e.textContent = (text + " " + x).trim(); };
        const loop = (async () => {
          while (live) {
            try { cur = listen({ onInterim: show, maxMs: 15000 }); const x = await cur; text = (text + " " + x.text).trim(); show(""); }
            catch (e) { if (!["no-speech", "aborted"].includes(e.message)) { err = e.message; live = false; stop(); } else await wait(250); }
          }
        })();
        await ended; live = false; try { cur?.stop?.(); } catch {} await Promise.race([loop, wait(2500)]);
      }
      if (over) return;
      if (err) { pen = true; intro(); b.insertAdjacentHTML("beforeend", `<div class="fb tip">${listenError(err)} Schreib deine Geschichte einfach.</div>`); return; }
      result(text, (Date.now() - t0) / 60000);
    };
    const result = async (text, min) => {
      const hit = T.p.map((p) => keywordHits(text, p.key).hits.length > 0), words = text.split(/\s+/).filter(Boolean).length, wpm = Math.round(words / Math.max(0.1, min));
      log.push({ hits: hit.filter(Boolean).length, words, wpm }); gain(hit.filter(Boolean).length * 2);
      const last = r === SECS.length - 1;
      b.innerHTML = `<div class="q">${hit.filter(Boolean).length} von ${T.p.length} Punkten erzählt</div><div class="mut">${words} Wörter${log.length > 1 ? ` · Tempo: ${log.map((x) => x.wpm).join(" → ")} Wörter pro Minute` : ""}</div>
        <div class="tl">${T.p.map((p, i) => `<button data-i="${i}" class="${hit[i] ? "hit" : ""}"><i class="ti ${hit[i] ? "ti-check" : "ti-volume"}"></i><span>${esc(p.de)}<small>${esc(p.en)}</small></span></button>`).join("")}</div><div class="mut">Tipp auf einen Satz und sprich ihn laut mit.</div><div data-ai></div>
        <button class="btn pri big" data-n style="margin-top:12px">${last ? "Fertig" : `Runde ${r + 2}: schneller, weniger Hilfe`}</button>${last ? "" : later}`;
      b.querySelectorAll("[data-i]").forEach((x) => (x.onclick = () => say(T.p[+x.dataset.i].de))); leave();
      $("[data-n]", b).onclick = () => { if (last) { mem().tell[n] = { day: dayKey(), hits: log[2].hits, wpm: log.map((x) => x.wpm) }; save(); gain(15); return closePanel(); } r++; intro(); };
      if (words > 5 && hasKey()) {
        $("[data-ai]", b).innerHTML = `<div class="fb tip">Korrektur kommt …</div>`;
        try { const a = await gemini(`You correct a German learner (A2). They retold a story. Reply ONLY as JSON {"better": their text in correct, simple German, keeping their ideas, "tip": the single most useful correction in max 15 English words}.`, [{ role: "user", text }]); if ($("[data-ai]", b)) $("[data-ai]", b).innerHTML = `<div class="fb tip"><b>Besser:</b> ${esc(a.better)}<br>${esc(a.tip)}</div>`; }
        catch { if ($("[data-ai]", b)) $("[data-ai]", b).innerHTML = ""; }
      }
    };
    intro();
  });
}

// ---------- conversations: words you use count as recalled ----------
export function wordsInTalk(text) {
  const t = " " + low(text) + " ", hits = dueWords().filter((id) => { const a = low(answersOf(P.words[id].de)[0].replace(ART, "")); return a.length >= 4 && t.includes(" " + a + " "); }).slice(0, 2);
  for (const id of hits) grade(id, 2, "recall");
  if (hits.length) { gain(hits.length * 4); badgePop(`„${bare(P.words[hits[0]].de)}“ benutzt: gemerkt!`, "ti-brain"); }
  return hits;
}
export const wishWords = () => dueWords().filter((id) => simple(P.words[id].de)).slice(0, 5).map((id) => bare(P.words[id].de));

// ---------- phone tab ----------
export const strength = (id) => { const x = P.cards[id]?.box || 0; return x >= 5 ? 3 : x >= 3 ? 2 : 1; };
export function phoneMemory(b, startPalace) {
  const ids = Object.keys(P.cards).filter((id) => P.words[id]), n = [0, 0, 0], m = mem(), due = dueWords().length;
  ids.forEach((id) => n[strength(id) - 1]++);
  const pct = m.r.n >= 5 ? Math.round(m.r.ok / m.r.n * 100) + " %" : "noch offen", told = Object.keys(P.done).filter((k) => P.done[k] && TELL[k]);
  b.innerHTML = `<div class="ms"><div><b>${n[2]}</b>sitzt fest</div><div><b>${n[1]}</b>wächst</div><div><b>${n[0]}</b>ist frisch</div></div>
    <div class="paper" style="margin-top:12px"><b>Nach mindestens einer Nacht noch gewusst: ${pct}</b><div class="mut">${m.r.n >= 5 ? `${m.r.ok} von ${m.r.n} Fragen sofort richtig.` : "Diese Zahl kommt nach fünf Fragen an einem neuen Tag."}</div></div>
    <div class="row"><button class="btn pri" data-p style="flex:1" ${due ? "" : "disabled"}><i class="ti ti-brain"></i> ${due ? `Jetzt üben (${Math.min(8, due)})` : "Für jetzt alles geübt"}</button><button class="btn" data-r ${due >= 4 ? "" : "disabled"}><i class="ti ti-home"></i> Gedächtnis-Runde</button></div>
    ${told.length ? `<div class="q" style="margin-top:18px">Geschichten erzählen</div><div class="tl">${told.map((k) => `<button data-t="${k}" class="${m.tell[k] ? "hit" : ""}"><i class="ti ${m.tell[k] ? "ti-check" : "ti-microphone"}"></i><span>Kapitel ${k}: ${esc(TELL[k].q)}<small>${m.tell[k] ? `Tempo ${m.tell[k].wpm.join(" → ")} Wörter pro Minute` : "noch nicht erzählt"}</small></span></button>`).join("")}</div>` : ""}
    <details class="old"><summary>So hilft dir das Spiel beim Merken</summary><div class="how">
      <p><b>Erinnern statt lesen.</b> Vor vielen Aufgaben fragt dich das Spiel nach drei Dingen. <span>You remember more when you pull a word out of your head than when you read it again.</span></p>
      <p><b>Abstand.</b> Ein Wort kommt nach 1, 2, 4, 8, 16 Tagen wieder. <span>One right answer on several days beats many right answers on one day.</span></p>
      <p><b>Orte.</b> Jedes Wort bekommt einen Platz in deiner Wohnung. <span>A place and a strange picture give your memory something to hold on to.</span></p>
      <p><b>Erst raten.</b> Vor jedem neuen Kapitel rätst du vier Wörter. <span>A wrong guess followed by the answer can prepare you for learning it.</span></p>
      <p><b>Mischen.</b> Grammatik kommt gemischt, nicht nach Thema sortiert. <span>It feels harder, and that is the point: you learn to choose the rule yourself.</span></p>
      <p><b>Laut sprechen.</b> Du erzählst jede Geschichte dreimal, immer schneller. <span>Repeating the same story under time pressure trains fluency.</span></p></div></details>`;
  $("[data-p]", b).onclick = async () => { const { ok, n: t } = await askAll(b, pickItems(8)); if (document.contains(b)) { badge(); toast(`${ok} von ${t} sofort gewusst`, "good"); phoneMemory(b, startPalace); } };
  $("[data-r]", b).onclick = startPalace;
  b.querySelectorAll("[data-t]").forEach((x) => (x.onclick = () => { closePanel(); retell(+x.dataset.t, { closable: true }); }));
}
