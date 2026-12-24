// Berlin game: story flow, panels, dialogs (scripted + Gemini), puzzles, phone, settings.
import * as W from "./world.js";
import * as S from "./story.js";
import * as S2 from "./story2.js";
import * as S3 from "./story3.js";
import * as S4 from "./story4.js";
import * as S5 from "./story5.js";
import * as S6 from "./story6.js";
import * as S7 from "./story7.js";
import * as S8 from "./story8.js";
import * as C2 from "./ch2.js";
import * as C3 from "./ch3.js";
import * as C4 from "./ch4.js";
import * as C5 from "./ch5.js";
import * as C6 from "./ch6.js";
import * as C7 from "./ch7.js";
import * as C8 from "./ch8.js";
import * as B from "./brain.js";
import { HUNT, HUNT_AREA } from "./hunt.js";
import { $, esc, shuffle, dayKey } from "../engine/util.js";
import { gradeText, keywordHits } from "../engine/grade.js";
import { isDue } from "../engine/srs.js";
import { speak, canListen, listen, listenError } from "../engine/speech.js";
import { mergeSaves, addProgress } from "./sync.js";

// ---------- save ----------
const KEY = "berlin:save";
const fresh = () => ({ v: 1, step: "start", name: "", xp: 0, stars: {}, f: {}, items: { water: 0, croissant: 0 }, clues: {}, words: {}, cards: {}, msgs: [], unread: 0, missions: {}, started: Date.now(), done: {}, chStart: {}, c2: {}, c3: {}, c4: {}, c5: {}, c6: {}, c7: {}, c8: {}, mem: {}, gram: {} });
let P = load();
function load() {
  let p; try { p = { ...fresh(), ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { p = fresh(); }
  if (p.f.done) p.done = { ...p.done, 1: true }; // saves from before chapter 2 existed
  return p;
}
function save() {
  P.at = Date.now();
  try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {}
  if (cloudUser) cloud.set("save", JSON.parse(JSON.stringify(P)));
}

// ---------- Google sync (same sign-in as the German app) ----------
// Loaded lazily so the game still runs offline or if Firebase can't load.
let cloud = null, cloudUser = null, cloudMod = null, worldReady = false;
const onTitle = () => !$("#title").classList.contains("hidden");
function replaceP(next) { for (const k of Object.keys(P)) delete P[k]; Object.assign(P, next); }
function pullCloud() {
  if (!cloudUser) return;
  const c = cloud.get("save");
  const merged = c ? (onTitle() ? mergeSaves(P, c) : addProgress(P, c)) : { ...P };
  if (JSON.stringify(merged) !== JSON.stringify(P)) {
    replaceP(merged);
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch {}
    if (onTitle()) { showTitle(); wireGo(); }
    else drawXp();
  }
  if (JSON.stringify(c) !== JSON.stringify(P)) cloud.set("save", JSON.parse(JSON.stringify(P)));
}
function renderSync() {
  const el = $("#tsync");
  if (!el) return;
  if (!cloudMod) { el.innerHTML = ""; return; }
  if (!cloudUser) {
    el.innerHTML = `<button class="btn" id="tsignin"><i class="ti ti-brand-google"></i> Mit Google anmelden und überall weiterspielen</button>`;
    $("#tsignin").onclick = async () => {
      try { await cloudMod.signIn(); } catch (e) { const m = cloudMod.authMessage(e.code); if (m) toast(m); }
    };
    return;
  }
  const st = cloud.status;
  const [ic, txt] = st === "synced" ? ["ti-cloud-check", "Fortschritt mit Google synchronisiert"]
    : st === "denied" ? ["ti-cloud-lock", "Cloud blockiert: nur auf diesem Gerät gespeichert"]
    : st === "offline" ? ["ti-cloud-off", "Offline: auf diesem Gerät gespeichert"]
    : ["ti-refresh", "Synchronisiere …"];
  el.innerHTML = `<i class="ti ${ic}"></i> ${txt}`;
}
async function initCloud() {
  try {
    cloudMod = await import("../engine/store.js");
    cloud = cloudMod.createStore("berlin");
    cloud.onStatus(renderSync);
    cloud.onChange((keys) => { if (!keys || keys.includes("save")) pullCloud(); });
    cloudMod.onUser(async (u) => {
      cloudUser = u || null;
      await cloud.attach(u?.uid);
      pullCloud();
      renderSync();
    });
  } catch (e) { console.warn("Google sync unavailable", e); cloudMod = null; }
  renderSync();
}
// Difficulty: easy = English always visible · normal = English on tap · expert = no English, no answer chips, no waypoint.
const LEVELS = {
  easy: ["Leicht", "Englisch ist immer sichtbar."],
  normal: ["Normal", "Englisch nur, wenn du darauf tippst."],
  expert: ["Experte", "Kein Englisch, keine fertigen Antworten, kein Wegweiser."],
};
const level = () => { const l = localStorage.getItem("berlin:level"); return LEVELS[l] ? l : "normal"; };
function setLevel(l) {
  localStorage.setItem("berlin:level", l);
  for (const k in LEVELS) document.body.classList.toggle("lv-" + k, k === l);
}
function levelPicker(root) {
  root.innerHTML = `<div class="sgm" role="group" aria-label="Schwierigkeit">${Object.entries(LEVELS).map(([k, [t]]) => `<button data-lv="${k}" class="${k === level() ? "on" : ""}" aria-pressed="${k === level()}">${t}</button>`).join("")}</div><div class="lvd">${LEVELS[level()][1]}</div>`;
  root.querySelectorAll("[data-lv]").forEach((x) => (x.onclick = () => { setLevel(x.dataset.lv); levelPicker(root); if (!onTitle()) renderGoal(); }));
}
document.addEventListener("click", (e) => {
  const el = e.target.closest?.(".lv-normal .en:not(.on)");
  if (el) { e.preventDefault(); e.stopPropagation(); el.classList.add("on"); }
}, true);
const pref = {
  get en() { return level() !== "expert"; },
  get rate() { return +(localStorage.getItem("berlin:rate") || 0.9); },
};
// ---------- chapters ----------
const CH1_STEPS = ["start", "msg", "ticket", "validate", "ubahn", "ride", "shop", "schulz", "escape", "done"];
const CH = [
  { n: 1, title: "Ankunft", level: "A1", sub: "Du ziehst nach Berlin. Alles ist auf Deutsch.", steps: CH1_STEPS, missions: S.MISSIONS, doneSub: "Du hast den Schlüssel. Willkommen zu Hause.", icon: "ti-key" },
  { ...S2.CHAPTER, steps: C2.STEPS, missions: S2.MISSIONS, doneSub: "Du wohnst jetzt offiziell in Berlin.", icon: "ti-file-certificate", start: ["c2_msg", "flat", "c2_welcome"] },
  { ...S3.CHAPTER, steps: C3.STEPS, missions: S3.MISSIONS, doneSub: "Dein erster Arbeitstag: geschafft!", icon: "ti-briefcase", start: ["c3_msg", "office", "c3_welcome"] },
  { ...S4.CHAPTER, steps: C4.STEPS, missions: S4.MISSIONS, doneSub: "Dein Konto ist offen. Das Gehalt kann kommen!", icon: "ti-building-bank", start: ["c4_msg", "flat", "c4_welcome"] },
  { ...S5.CHAPTER, steps: C5.STEPS, missions: S5.MISSIONS, doneSub: "Deine erste Präsentation auf Deutsch: geschafft!", icon: "ti-presentation", start: ["c5_msg", "office", "c5_welcome"] },
  { ...S6.CHAPTER, steps: C6.STEPS, missions: S6.MISSIONS, doneSub: "Fall gelöst! Der Laptop ist wieder da.", icon: "ti-search", start: ["c6_msg", "office", "c6_welcome"] },
  { ...S7.CHAPTER, steps: C7.STEPS, missions: S7.MISSIONS, doneSub: "Vom ersten Ticket bis zur Dachterrasse: Du bist angekommen.", icon: "ti-trophy", start: ["c7_msg", "office", "c7_welcome"] },
  { ...S8.CHAPTER, steps: C8.STEPS, missions: S8.MISSIONS, doneSub: "Du hast Karim geholfen. Wer erklären kann, der kann es wirklich.", icon: "ti-users", start: ["c8_msg", "station", "c8_welcome"] },
];
// Chapter modules (2+): each owns its steps, labels, objectives and interactions.
const MODS = { 2: C2, 3: C3, 4: C4, 5: C5, 6: C6, 7: C7, 8: C8 };
const STEPS = CH.flatMap((c) => c.steps);
const chapterOf = (step) => (CH.find((c) => c.steps.includes(step)) || CH[0]).n;
const isEnd = (step) => CH.some((c) => c.steps[c.steps.length - 1] === step);
const chOfKey = (k) => +(/^c(\d)_/.exec(k)?.[1] || 1);
const mod = () => MODS[chapterOf(P.step)];
const before = (s) => STEPS.indexOf(P.step) < STEPS.indexOf(s);
const userName = () => (P.name || "Alex").toLowerCase().normalize("NFD").replace(/[^a-z]/g, "") + ".mansour";
const nm = (s) => String(s).replaceAll("{name}", P.name || "Alex").replaceAll("{NAME}", (P.name || "Alex").toUpperCase()).replaceAll("{user}", userName());
Object.assign(S.MESSAGES.welcome, { step: "msg", next: "ticket", star: "msg", words: "message", go: "Los geht's: zum Fahrkartenautomaten" });
const MSG = { ...S.MESSAGES, ...S2.MESSAGES, ...S3.MESSAGES, ...S4.MESSAGES, ...S5.MESSAGES, ...S6.MESSAGES, ...S7.MESSAGES, ...S8.MESSAGES };
const WORDS = { ...S.WORDS, ...S2.WORDS, ...S3.WORDS, ...S4.WORDS, ...S5.WORDS, ...S6.WORDS, ...S7.WORDS, ...S8.WORDS };

// ---------- small helpers ----------
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const euro = (c) => (c / 100).toFixed(2).replace(".", ",") + " €";
let toastT, subT;
function toast(msg, kind = "") {
  const said = /^([^:„]{2,26}): „(.+)“$/s.exec(msg);
  if (said) return subtitle(said[1], said[2]);
  const t = $("#toast");
  t.className = "toast on " + kind;
  t.textContent = msg;
  clearTimeout(toastT);
  toastT = setTimeout(() => (t.className = "toast " + kind), Math.min(9000, Math.max(2800, 1400 + String(msg).length * 65)));
}
// What people say outside a dialog: a film-style subtitle, on screen long enough to read.
function subtitle(who, text) {
  const el = $("#sub2");
  el.firstElementChild.textContent = who; el.lastElementChild.textContent = text;
  el.classList.add("on");
  clearTimeout(subT);
  subT = setTimeout(() => el.classList.remove("on"), Math.min(14000, Math.max(3500, 1500 + text.length * 90)));
}
// Speech never blocks the game: some browsers have no German voice or never fire "end".
const test = { fast: false }; // only switched on by the localhost test hook at the end of this file
async function say(text) {
  if (test.fast) return wait(1);
  const max = 1500 + String(text).length * 95 / pref.rate;
  return Promise.race([speak(text, { rate: pref.rate }), wait(max)]);
}
let AC;
function tone(f, t0, dur, type = "sine", vol = 0.12) {
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime + t0;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + dur + 0.05);
  } catch {}
}
const sfx = {
  good: () => { tone(660, 0, 0.14); tone(880, 0.1, 0.22); },
  bad: () => tone(240, 0, 0.25, "triangle", 0.1),
  coin: () => tone(1250, 0, 0.07, "square", 0.04),
  ring: () => { for (let i = 0; i < 6; i++) tone(i % 2 ? 880 : 1046, i * 0.09, 0.08, "square", 0.035); for (let i = 0; i < 6; i++) tone(i % 2 ? 880 : 1046, 0.75 + i * 0.09, 0.08, "square", 0.035); },
  chime: () => { tone(784, 0, 0.5, "sine", 0.16); tone(622, 0.38, 0.8, "sine", 0.16); return wait(1100); },
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, i * 0.12, 0.3)),
};
const RANKS = [[0, "Tourist"], [120, "Neu in Berlin"], [300, "Nachbar"], [550, "Kiezkenner"], [850, "Kollege"], [1200, "Berliner"], [1700, "Urberliner"], [2400, "Legende"]];
const rankOf = (xp) => RANKS.findLastIndex(([x]) => xp >= x);
function drawXp() {
  const r = rankOf(P.xp), [lo, name] = RANKS[r], hi = RANKS[r + 1]?.[0] ?? P.xp;
  $("#xpN").textContent = P.xp; $("#rkN").textContent = r + 1; $("#rkT").textContent = name;
  $("#ring").style.setProperty("--p", (hi > lo ? Math.min(100, Math.round((P.xp - lo) / (hi - lo) * 100)) : 100) + "%");
}
function gain(n) {
  const was = rankOf(P.xp); P.xp += n; save(); drawXp();
  if (rankOf(P.xp) > was) { badgePop(`Neuer Rang: ${RANKS[rankOf(P.xp)][1]}`, "ti-trophy"); sfx.win(); }
}
let comboT, combo = 0;
function badgePop(text, icon) {
  const c = $("#combo"); c.innerHTML = `<i class="ti ${icon}"></i> ${esc(text)}`; c.classList.add("on");
  clearTimeout(comboT); comboT = setTimeout(() => c.classList.remove("on"), 1900);
}
// Every puzzle reports its number of wrong tries here. Three right in a row starts a streak with bonus XP.
function track(wrong) {
  combo = wrong ? 0 : combo + 1;
  if (combo >= 3) { const b = Math.min(10, combo); gain(b); badgePop(`${combo} richtig in Folge: +${b} XP`, "ti-flame"); }
  return wrong;
}
const newWord = () => ({ box: 1, due: dayKey(), last: "", seen: 0, lapses: 0, first: dayKey(), t: Date.now() });
function addWords(key) {
  let n = 0;
  for (const w of WORDS[key] || []) {
    if (P.words[w.id]) continue;
    P.words[w.id] = { de: w.de, en: w.en };
    P.cards[w.id] = newWord();
    n++;
  }
  save(); badge();
  if (n) setTimeout(() => toast(`+${n} neue Wörter im Handy`, "good"), 900);
}
function starHtml(n) { return `<div class="stars">${[1, 2, 3].map((i) => `<i class="ti ti-star-filled ${i <= n ? "" : "off"}"></i>`).join("")}</div>`; }

// ---------- panels ----------
const COLORS = { i: "i", w: "w", g: "g", s: "s", l: "l", m: "m", ok: "ok" };
let onPanelClose = null, panelOpen = false, relock = 0;
function openPanel({ icon = "ti-info-circle", title, sub = "", color = "i", wide = false, body = "", closable = true, onClose = null, extraHead = "", dock = false }) {
  const c = COLORS[color] || "i";
  const card = $("#card");
  card.className = "card" + (wide ? " wide" : "") + (pref.en ? "" : " noen");
  card.style.cssText = `--c:var(--${c});--c2:var(--${c}2);--c3:var(--${c}3)`;
  card.innerHTML = `<div class="ch"><div class="ci"><i class="ti ${icon}"></i></div><div><h2>${title}</h2>${sub ? `<div class="sub">${sub}</div>` : ""}</div>${extraHead}${closable ? `<button class="x" id="px" aria-label="Schließen"><i class="ti ti-x"></i></button>` : ""}</div><div class="cb" id="pb">${body}</div>`;
  $("#sheet").classList.remove("hidden");
  $("#sheet").classList.toggle("dock", dock); document.body.classList.toggle("talking", dock);
  $("#sub2").classList.remove("on");
  if (!dock) W.focusOn(null);
  card.scrollTop = 0;
  W.player.frozen = true; panelOpen = true;
  clearTimeout(relock); W.releaseMouse();
  onPanelClose = onClose;
  if (closable) $("#px").onclick = () => closePanel();
  return $("#pb");
}
function closePanel() {
  if (!panelOpen) return;
  $("#sheet").classList.add("hidden"); document.body.classList.remove("talking");
  W.focusOn(null);
  panelOpen = false;
  if (!rideMode) W.player.frozen = false;
  speechSynthesis?.cancel();
  if (!W.isTouch && !rideMode) relock = setTimeout(() => W.lockMouse(), 120);
  const f = onPanelClose; onPanelClose = null; f?.();
  renderGoal();
  $("#c").focus();
}
$("#sheet").addEventListener("pointerdown", (e) => { if (e.target.id === "sheet" && $("#px")) closePanel(); });
addEventListener("keydown", (e) => { if (e.key === "Escape" && panelOpen && $("#px")) closePanel(); });

// Panels scroll inside #card: bring new content into view.
const reveal = (el) => requestAnimationFrame(() => el?.scrollIntoView({ behavior: "smooth", block: "nearest" }));
const down = () => requestAnimationFrame(() => { const c = $("#card"); c.scrollTo({ top: c.scrollHeight, behavior: "smooth" }); });
// Multiple choice inside a panel. Resolves with the number of wrong tries.
function mc(root, { q, en, opts, a, why = {} }, { speakQ = false } = {}) {
  return new Promise((resolve) => {
    const box = document.createElement("div");
    box.innerHTML = `<div class="q">${q}</div>${en ? `<div class="en">${en}</div>` : ""}<div class="opts">${shuffle(opts.map((o, i) => `<button class="opt" data-i="${i}"><i class="ti ti-circle"></i>${o}</button>`)).join("")}</div><div class="fbx"></div>`;
    root.appendChild(box);
    reveal(box);
    if (speakQ) say(q.replace(/<[^>]+>/g, ""));
    let wrong = 0;
    box.querySelectorAll(".opt").forEach((b) => (b.onclick = () => {
      const i = +b.dataset.i;
      if (i === a) {
        b.classList.add("right"); b.querySelector("i").className = "ti ti-circle-check";
        box.querySelectorAll(".opt").forEach((x) => (x.disabled = true));
        sfx.good();
        box.querySelector(".fbx").innerHTML = `<div class="fb good"><i class="ti ti-check"></i> Richtig!</div>`;
        track(wrong); setTimeout(() => resolve(wrong), 650);
      } else {
        wrong++; sfx.bad();
        b.classList.add("wrong"); b.disabled = true; b.querySelector("i").className = "ti ti-arrow-back-up";
        box.querySelector(".fbx").innerHTML = `<div class="fb warn">${why[i] || "Nicht ganz. Versuch es nochmal."}</div>`;
      }
    }));
  });
}

// ---------- HUD ----------
const LABEL = {
  machine: ["Fahrkartenautomat", "Ticket machine"], validator: ["Fahrkarte entwerten", "Validate ticket"], ubahn_in: ["Zur U-Bahn", "Go to the U-Bahn"],
  spati_door: ["Späti betreten", "Enter the Späti"], water: ["Wasser", "Water"], croissant: ["Croissants", "Croissants"], lemon: ["Zitronen", "Lemons"],
  shelf: ["Regal ansehen", "Look at the shelf"], can: ["Mit Can sprechen", "Talk to Can"], spati_exit: ["Rausgehen", "Go outside"],
  schulz: ["Mit Frau Schulz sprechen", "Talk to Frau Schulz"], note: ["Zettel lesen", "Read the note"], book: ["Buch lesen", "Read the book"],
  clock: ["Uhr ansehen", "Look at the clock"], laptop: ["Laptop öffnen", "Open the laptop"], keybox: ["Schlüsselkasten", "Key box"],
  schulz_flat: ["Frau Schulz fragen", "Ask Frau Schulz"], flat_door: ["Tür", "Door"],
  ...C2.LABEL, ...C3.LABEL,
};
const isTouchUi = () => W.isTouch;
function showPrompt(id) {
  const p = $("#prompt"), u = $("#useBtn");
  if (!id) { p.classList.add("hidden"); u.classList.add("hidden"); return; }
  const M = mod();
  const [de, en] = id.startsWith("loc:") ? ["Was ist hier?", "What is here?"] : id.startsWith("obj:") ? ["Was ist das?", "Name this thing"] : M?.label?.(id) || M?.LABEL?.[id] || LABEL[id] || [id, ""];
  $("#promptT").innerHTML = `${de}${level() === "easy" && en ? ` <small>${en}</small>` : ""}`;
  if (isTouchUi()) u.classList.remove("hidden");
  p.classList.remove("hidden");
}
function objective() {
  if (B.round.on) return B.roundGoal();
  const a = W.currentArea();
  const M = mod();
  if (M) return M.objective(a);
  switch (P.step) {
    case "msg": return { de: "Lies die Nachricht auf deinem Handy.", en: "Read the message on your phone (top right)." };
    case "ticket": return { de: "Kauf eine Fahrkarte am Automaten.", en: "Buy a ticket at the machine. Follow the sign „Fahrkarten“.", area: "station", target: "machine" };
    case "validate": return { de: "Entwerte deine Fahrkarte am gelben Kasten.", en: "Validate your ticket at the yellow box.", area: "station", target: "validator" };
    case "ubahn": return { de: "Geh zur U-Bahn: Linie U5.", en: "Go down to the U-Bahn, line U5 (blue „U“ sign).", area: "station", target: "ubahn_in" };
    case "ride": return { de: "Hör gut zu und steig richtig aus.", en: "Listen and get off at the right stop." };
    case "shop":
      if (a === "spati") {
        const miss = S.SHOP.list.find((i) => !i.atCounter && (P.items[i.id] || 0) < i.need);
        return miss ? { de: "Nimm alles von deiner Einkaufsliste.", en: "Pick up everything on your shopping list.", list: true, area: "spati", target: miss.id }
          : { de: "Geh zur Kasse und sprich mit Can.", en: "Go to the counter and talk to Can.", list: true, area: "spati", target: "can" };
      }
      return { de: "Kauf im Späti ein: links, grünes Schild.", en: "Shop at the Späti: on your left, green sign.", list: true, area: "street", target: "spati_door" };
    case "schulz":
      if (a === "spati") return { de: "Geh raus. Haus Nr. 12 ist gegenüber.", en: "Go outside. House no. 12 is across the street.", area: "spati", target: "spati_exit" };
      return { de: "Triff Frau Schulz vor Haus Nr. 12.", en: "Meet Frau Schulz in front of no. 12 (other side, blue number).", area: "street", target: "schulz" };
    case "escape": {
      const next = !P.clues.note ? "note" : P.clues.d1 == null ? "book" : P.clues.d2 == null ? "clock" : P.clues.d3 == null ? "laptop" : "keybox";
      const t = { note: ["Lies den Zettel auf dem Tisch.", "Read the note on the table."], book: ["Lies das Buch im Regal.", "Read the book on the shelf."], clock: ["Schau auf die Uhr an der Wand.", "Look at the clock on the wall."], laptop: ["Lies die E-Mail im Laptop.", "Read the e-mail on the laptop."], keybox: ["Öffne den Schlüsselkasten.", "Open the key box."] }[next];
      return { de: t[0], en: t[1], area: "flat", target: next, clues: true };
    }
    case "done": return { de: "Kapitel 1 geschafft!", en: "Chapter 1 complete!" };
    default: return { de: "", en: "" };
  }
}
function syncWorld() {
  document.title = `Berlin · Kapitel ${chapterOf(P.step)}`;
  const n = chapterOf(P.step);
  W.flatMode(n >= 2);
  for (const M of Object.values(MODS)) M.sync();
}
function renderGoal() {
  syncWorld();
  const o = objective();
  const C = CH[chapterOf(P.step) - 1], ss = C.steps.filter((x) => x !== "start").slice(0, -1), at = isEnd(P.step) ? ss.length : ss.indexOf(P.step);
  const R = B.round;
  $("#goalCh").textContent = R.on ? "Guten Morgen" : `Kapitel ${C.n}`;
  $("#goalSeg").innerHTML = R.on ? R.items.map((_, i) => `<i class="${i < R.i ? "ok" : i === R.i ? "now" : ""}"></i>`).join("") : ss.map((_, i) => `<i class="${i < at ? "ok" : i === at ? "now" : ""}"></i>`).join("");
  if ($("#goalDe").textContent !== o.de) {
    $("#goalDe").textContent = o.de; $("#goalEn").classList.remove("on");
    const g = $("#goal"); g.classList.remove("pop"); void g.offsetWidth; g.classList.add("pop");
  }
  $("#goalEn").textContent = pref.en ? o.en : "";
  let list = "";
  if (o.list) list = S.SHOP.list.map((i) => { const got = i.atCounter ? P.f.paid : (P.items[i.id] || 0) >= i.need; return `<li class="${got ? "got" : ""}"><i class="ti ${got ? "ti-square-check" : "ti-square"}"></i>${i.de}</li>`; }).join("");
  if (o.items) list = o.items.map(([l, got]) => `<li class="${got ? "got" : ""}"><i class="ti ${got ? "ti-square-check" : "ti-square"}"></i>${l}</li>`).join("");
  if (o.clues) list = [["d1", "Zahl 1: Buch"], ["d2", "Zahl 2: Uhr"], ["d3", "Zahl 3: E-Mail"]].map(([k, l]) => `<li class="${P.clues[k] != null ? "got" : ""}"><i class="ti ${P.clues[k] != null ? "ti-square-check" : "ti-square"}"></i>${l}${P.clues[k] != null ? `: <b>${P.clues[k]}</b>` : ""}</li>`).join("");
  $("#goalList").innerHTML = list;
  if (o.target) W.markerAt(o.area, o.target); else W.setMarker(null, null);
}
function badge() {
  const due = Object.values(P.cards).filter((c) => isDue(c)).length;
  const n = P.unread || 0;
  const b = $("#phoneBadge");
  b.textContent = n || due || "";
  b.classList.toggle("hidden", !(n || due));
  b.style.background = n ? "var(--m)" : "var(--i)";
}

// Floating distance label on the goal; at the screen edge when the goal is out of view.
W.hooks.onTick = () => {
  const el = $("#way"), g = level() === "expert" || panelOpen || rideMode || onTitle() ? null : W.goalOnScreen();
  if (!g) { el.classList.add("hidden"); return; }
  el.classList.remove("hidden");
  const m = 26, top = innerWidth <= 640 ? goalBottom() + 8 : 120, off = g.behind || g.x < m || g.x > innerWidth - m;
  const side = off ? (g.behind ? g.right : g.x > innerWidth / 2) : null;
  const icon = !off ? "ti-map-pin" : side ? "ti-arrow-big-right" : "ti-arrow-big-left";
  if (el.dataset.i !== icon) { el.dataset.i = icon; el.firstElementChild.className = "ti " + icon; }
  const t = Math.max(1, Math.round(g.dist)) + " m"; if ($("#wayT").textContent !== t) $("#wayT").textContent = t;
  const w = el.offsetWidth;
  const x = off ? (side ? innerWidth - w - 14 : 14) : Math.min(innerWidth - w - 14, Math.max(14, g.x - w / 2));
  const y = off ? innerHeight * 0.46 : Math.min(innerHeight - 220, Math.max(top, g.y - 34));
  el.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px)`;
};

// on a phone the goal card spans the screen: keep the distance pill below it (measured twice a second, not every frame)
let goalB = 190, goalT = 0;
function goalBottom() { const n = performance.now(); if (n - goalT > 500) { goalT = n; goalB = document.querySelector(".goal")?.getBoundingClientRect().bottom || 190; } return goalB; }

// ---------- joystick + buttons ----------
function setupControls() {
  if (W.isTouch) {
    $("#joy").classList.remove("hidden");
    const joy = $("#joy"), knob = $("#knob");
    let id = null, cx = 0, cy = 0;
    joy.addEventListener("pointerdown", (e) => { id = e.pointerId; joy.setPointerCapture(id); const r = joy.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; move(e); });
    const move = (e) => {
      if (e.pointerId !== id) return;
      let dx = e.clientX - cx, dy = e.clientY - cy;
      const d = Math.hypot(dx, dy), m = 46;
      if (d > m) { dx = dx / d * m; dy = dy / d * m; }
      knob.style.transform = `translate(${dx}px,${dy}px)`;
      W.setJoystick(dx / m, dy / m);
    };
    joy.addEventListener("pointermove", move);
    const end = (e) => { if (e.pointerId !== id) return; id = null; knob.style.transform = ""; W.setJoystick(0, 0); };
    joy.addEventListener("pointerup", end); joy.addEventListener("pointercancel", end);
    $("#useBtn").onclick = () => W.useFocus();
  } else {
    $("#help").classList.remove("hidden");
    const help = (on) => ($("#help").innerHTML = on
      ? `<kbd>W A S D</kbd> gehen · <kbd>Maus</kbd> schauen · <kbd>E</kbd> / <kbd>Klick</kbd> benutzen · <kbd>Q</kbd> Handy · <kbd>Esc</kbd> Maus frei`
      : `<kbd>Klick ins Bild</kbd> = mit der Maus schauen · <kbd>W A S D</kbd> gehen · <kbd>E</kbd> benutzen`);
    W.hooks.onLock = help; help(false);
    let lockFails = 0;
    document.addEventListener("pointerlockerror", () => { if (++lockFails === 2) toast("Maus-Steuerung: klick nochmal ins Bild. Oder halte die Maus gedrückt und zieh."); });
  }
  $("#phoneBtn").onclick = () => openPhone();
  $("#rankBtn").onclick = () => openPhone("prog");
  addEventListener("keydown", (e) => { if (e.code === "KeyQ" && !panelOpen && !rideMode && !onTitle() && !e.target.closest?.("input,textarea,select")) openPhone(); });
  $("#setBtn").onclick = () => openSettings();
}

// ---------- loading + fades ----------
function progress(done, total) {
  $("#load").classList.remove("hidden");
  $("#loadBar").style.width = Math.round((done / Math.max(1, total)) * 100) + "%";
}
async function go(area, opts = {}) {
  $("#loadT").textContent = "Lade …";
  const a = await W.goArea(area, { onProgress: progress, ...opts });
  $("#load").classList.add("hidden");
  renderGoal();
  return a;
}
async function fadeTo(fn) {
  const f = $("#fade");
  f.classList.add("on");
  await wait(480);
  try { await fn(); } finally { f.classList.remove("on"); }
}

// ---------- interactions ----------
W.hooks.onFocus = showPrompt;
W.hooks.enabled = (id) => {
  if (B.round.on || id.startsWith("loc:")) return B.roundOpen(id);
  if (id.startsWith("obj:")) return !P.words["o-" + id.slice(4)];
  const cur = mod();
  for (const C of [cur, ...Object.values(MODS).filter((m) => m !== cur)]) { const r = C?.enabled(id); if (r !== undefined) return r; }
  if (/^(ev[A-Z]|man[A-D]|rack|fan$|terminal|server_exit|r_)/.test(id)) return false; // chapters 6 and 7 only
  if (id === "flat_door") return true;
  if (["note", "book", "clock", "laptop", "keybox", "schulz_flat"].includes(id)) return P.step === "escape" || P.step === "done";
  return true;
};
W.hooks.onUse = async (id) => {
  showPrompt(null);
  if (id.startsWith("loc:")) return B.roundUse();
  if (id.startsWith("obj:")) return huntAsk(id.slice(4));
  const quiz = B.gateFor(id); // three quick recalls before the next story step
  if (quiz) await B.gate(quiz);
  (mod()?.USE?.[id] || USE[id] || (() => {}))();
};
// Word hunt: glowing things in every place. Pick the article, keep the word.
function huntAsk(id) {
  const [art, noun, en] = HUNT[id];
  const b = openPanel({ icon: "ti-zoom-question", title: "Wörter-Jagd", sub: "der, die oder das?", color: "l" });
  b.innerHTML = `<div class="flash" style="background:var(--l2)"><div class="fw" style="color:var(--l3)"><span id="hart">…</span> ${noun}</div><div class="en" style="margin:8px auto 0">${en}</div></div>
    <div class="bk3">${["der", "die", "das"].map((a) => `<button class="btn" data-a="${a}" style="font-size:19px;font-weight:700">${a}</button>`).join("")}</div><div id="hfb"></div>`;
  let wrong = 0;
  b.querySelectorAll("[data-a]").forEach((x) => (x.onclick = () => {
    if (x.dataset.a !== art) { wrong++; sfx.bad(); x.disabled = true; $("#hfb").innerHTML = `<div class="fb warn">Nicht „${x.dataset.a} ${noun}“. Versuch es nochmal.</div>`; return; }
    sfx.good(); say(`${art} ${noun}`); $("#hart").textContent = art;
    b.querySelectorAll("[data-a]").forEach((y) => (y.disabled = true));
    P.words["o-" + id] = { de: `${art} ${noun}`, en }; P.cards["o-" + id] = newWord();
    gain(wrong ? 2 : 5); track(wrong); badge();
    const a = W.currentArea(), all = HUNT_AREA[a] || [], got = all.filter((k) => P.words["o-" + k]).length;
    $("#hfb").innerHTML = `<div class="fb good"><i class="ti ti-check"></i> <b>${art} ${noun}</b>. Hier gefunden: ${got} von ${all.length}.</div>`;
    setTimeout(closePanel, 1500);
  }));
}
const USE = {
  machine() { if (P.step === "msg") return toast("Lies zuerst deine Nachricht (Handy oben rechts)."); if (P.f.ticket) return toast("Du hast schon eine Fahrkarte."); ticketMachine(); },
  validator() { if (!P.f.ticket) return toast("Zuerst brauchst du eine Fahrkarte."); if (P.f.validated) return toast("Deine Fahrkarte ist schon entwertet."); validator(); },
  ubahn_in() {
    if (!P.f.ticket) { sfx.bad(); return toast("Ohne Fahrkarte? Das kostet 60 € Strafe! Erst zum Automaten."); }
    if (!P.f.validated) { sfx.bad(); return toast("Deine Fahrkarte ist noch nicht entwertet."); }
    ride();
  },
  spati_door() { fadeTo(() => go("spati")); },
  spati_exit() { fadeTo(() => go("street", { spawn: { x: 6.0, z: -15.6, yaw: Math.PI / 2 } })); },
  water() {
    if (P.step !== "shop") return toast("Du hast schon alles.");
    if (P.items.water >= 1) return toast("Du hast schon eine Flasche Wasser.");
    P.items.water = 1; save(); sfx.good(); say("eine Flasche Wasser"); toast("+ 1 Flasche Wasser (0,89 €)", "good"); renderGoal();
  },
  async croissant() {
    if (P.step !== "shop") return toast("Du hast schon alles.");
    if (P.items.croissant >= 2) return toast("Du hast schon zwei Croissants.");
    const b = openPanel({ icon: "ti-bread", title: "Croissants", sub: "1,20 € pro Stück", color: "m" });
    await mc(b, { ...S.SHOP.howMany, why: { 0: "Auf der Liste stehen 2 Croissants. Eins = 1.", 2: "Drei = 3. Auf der Liste stehen 2." } }, { speakQ: true });
    P.items.croissant = 2; save(); closePanel(); say("zwei Croissants"); toast("+ 2 Croissants", "good"); renderGoal();
  },
  lemon() { sfx.bad(); say("die Zitronen"); toast("Zitronen stehen nicht auf deiner Liste."); },
  shelf() {
    const b = openPanel({ icon: "ti-building-store", title: "Regal", sub: "Was gibt es hier?", color: "m" });
    b.innerHTML = `<div class="en">Tap a word to hear it, tap again for English.</div><div class="wl" style="margin-top:10px">${S.SHOP.shelf.map((w, i) => `<button class="wi opt" data-i="${i}"><b>${w.de}</b><span class="hid">?</span></button>`).join("")}</div><div id="sq" style="margin-top:14px"></div>`;
    b.querySelectorAll("[data-i]").forEach((x) => (x.onclick = () => { const w = S.SHOP.shelf[+x.dataset.i]; say(w.de); const s = x.querySelector("span"); if (s.textContent === "?" && x.dataset.t) s.textContent = w.en; x.dataset.t = 1; }));
    mc($("#sq"), { q: "Steht etwas davon auf deiner Liste?", en: "Is any of this on your list?", opts: ["Ja", "Nein"], a: 1, why: { 0: "Schau nochmal: Wasser, Croissants, SIM-Karte." } }).then(() => setTimeout(closePanel, 400));
  },
  can() {
    if (P.step === "shop") {
      const miss = S.SHOP.list.find((i) => !i.atCounter && (P.items[i.id] || 0) < i.need);
      if (miss) { W.setTalking(W.areaObj("spati").can, true); say("Nimm dir alles, was du brauchst!").then(() => W.setTalking(W.areaObj("spati").can, false)); return toast("Can: „Nimm dir alles, was du brauchst!“"); }
      return shopTalk();
    }
    say("Tschüss! Bis bald!"); toast("Can: „Tschüss! Bis bald!“");
  },
  schulz() {
    if (P.step === "schulz") return meetSchulz();
    if (before("schulz")) { say("Hallo! Gehen Sie doch erst in den Späti. Ich warte hier."); return toast("Frau Schulz: „Gehen Sie doch erst in den Späti. Ich warte hier.“"); }
  },
  note() { openNote(); },
  book() { openBook(); },
  clock() { openClock(); },
  laptop() { openLaptop(); },
  keybox() { openLock(); },
  schulz_flat() { schulzHints(); },
  flat_door() {
    if (P.step === "done") return startChapter(2);
    if (chapterOf(P.step) === 2) return C2.leaveFlat();
    toast("Ohne Schlüssel gehst du nicht raus!");
  },
  ...C2.USE, ...C3.USE,
};

// ---------- scene: message ----------
function receive(id) {
  P.msgs = [...P.msgs.filter((x) => x !== id), id]; P.unread = (P.unread || 0) + 1; save(); // a replayed message comes back to the top
  badge(); tone(988, 0, 0.12); tone(1319, 0.12, 0.18);
  toast("Neue Nachricht von " + MSG[id].from);
}
function openPhone(tab = P.unread ? "msgs" : "msgs") {
  P.unread = 0; save(); badge();
  const due = Object.entries(P.cards).filter(([, c]) => isDue(c));
  const notes = mod()?.notes?.();
  const head = `<div class="tabs"><button class="tab" data-t="msgs"><i class="ti ti-message"></i> Nachrichten</button>${notes ? `<button class="tab" data-t="notes"><i class="ti ti-notes"></i> Notizbuch</button>` : ""}<button class="tab" data-t="words"><i class="ti ti-notebook"></i> Wörter (${Object.keys(P.words).length})</button><button class="tab" data-t="learn"><i class="ti ti-brain"></i> Gedächtnis${due.length ? ` (${due.length})` : ""}</button><button class="tab" data-t="prog"><i class="ti ti-chart-bar"></i> Fortschritt</button></div>`;
  const b = openPanel({ icon: "ti-device-mobile", title: "Handy", sub: "Alles für deinen Tag in Berlin", color: "i", wide: true });
  b.insertAdjacentHTML("beforebegin", head);
  const show = (t) => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("on", x.dataset.t === t));
    if (t === "msgs") phoneMsgs(b); else if (t === "words") phoneWords(b); else if (t === "notes") b.innerHTML = notes; else if (t === "prog") phoneProg(b); else B.phoneMemory(b, startPalace);
  };
  document.querySelectorAll(".tab").forEach((x) => (x.onclick = () => show(x.dataset.t)));
  show(tab);
}
function phoneMsgs(b) {
  if (!P.msgs.length) { b.innerHTML = `<div class="mut">Noch keine Nachrichten.</div>`; return; }
  const card = (id) => { const m = MSG[id]; return `<div class="msg"><div class="mh"><span>${m.from}</span><span>${m.time}</span></div><div>${esc(nm(m.de))} <button class="rep btn" style="padding:2px 6px" data-say="${id}" aria-label="Vorlesen"><i class="ti ti-volume"></i></button></div><div class="en">${esc(nm(m.en))}</div></div>`; };
  const all = [...P.msgs].reverse().filter((id) => MSG[id]), first = all.find((id) => MSG[id].check && MSG[id].step === P.step) || all[0], old = all.filter((id) => id !== first);
  b.innerHTML = card(first) + `<div id="mq"></div>` + (old.length ? `<details class="old"><summary>Frühere Nachrichten (${old.length})</summary>${old.map(card).join("")}</details>` : "");
  b.querySelectorAll("[data-say]").forEach((x) => (x.onclick = () => say(nm(MSG[x.dataset.say].de))));
  const m = P.msgs.map((id) => MSG[id]).find((x) => x && x.check && x.step === P.step);
  if (m) msgCheck($("#mq"), m);
  else mod()?.phoneTask?.($("#mq"));
}
async function msgCheck(root, m) {
  root.innerHTML = `<div class="fb tip"><i class="ti ti-bulb"></i> Hast du alles verstanden? Drei kurze Fragen.</div>`;
  let wrong = 0;
  for (const q of m.check) { wrong += await mc(root, q); }
  P.stars[m.star] = Math.max(1, 3 - wrong);
  P.step = m.next; save(); gain(10); addWords(m.words);
  root.insertAdjacentHTML("beforeend", `<div style="margin-top:14px">${starHtml(P.stars[m.star])}</div><button class="btn pri big" id="mgo" style="margin-top:12px">${m.go}</button>`);
  $("#mgo").onclick = closePanel;
}
const chStars = (n) => { const k = Object.keys(P.stars).filter((x) => chOfKey(x) === n); return [k.reduce((a, x) => a + P.stars[x], 0), k.length * 3]; };
function phoneProg(b) {
  const r = rankOf(P.xp), nx = RANKS[r + 1];
  const places = { station: "Hauptbahnhof", street: "Adalbertstraße", spati: "Späti", flat: "Wohnung", amt: "Bürgeramt", bank: "Spreebank", office: "TechCycle", server: "Serverraum", roof: "Dachterrasse" };
  b.innerHTML = `<div class="q">${RANKS[r][1]} · ${P.xp} XP</div><div class="mut">${nx ? `Noch ${nx[0] - P.xp} XP bis „${nx[1]}“.` : "Höchster Rang!"}</div>
    <table class="tbl" style="margin-top:14px"><tr><th>Kapitel</th><th>Niveau</th><th>Sterne</th></tr>${CH.map((c) => { const [a, m] = chStars(c.n); return `<tr><td><b>${c.n}. ${c.title}</b></td><td>${c.level}</td><td>${m ? `${a}/${m}` : P.done[c.n] ? "geschafft" : "offen"}</td></tr>`; }).join("")}</table>
    <div class="q" style="margin-top:18px">Wörter-Jagd</div><div class="mut">Tipp in jedem Raum auf die leuchtenden Punkte: der, die oder das?</div>
    <table class="tbl" style="margin-top:8px">${Object.entries(HUNT_AREA).map(([k, l]) => { const g = l.filter((x) => P.words["o-" + x]).length; return `<tr><td>${places[k]}</td><td style="text-align:right">${g === l.length ? `<i class="ti ti-circle-check" style="color:var(--ok)"></i> ` : ""}${g} von ${l.length}</td></tr>`; }).join("")}</table>`;
}
function phoneWords(b) {
  const ws = Object.entries(P.words), bar = (id) => { const n = B.strength(id); return `<i class="str" role="img" aria-label="${["", "frisch", "wächst", "sitzt fest"][n]}">${[1, 2, 3].map((i) => `<u class="${i <= n ? "on" : ""}"></u>`).join("")}</i>`; };
  b.innerHTML = ws.length ? `<div class="mut" style="margin:0 0 8px">Die Balken zeigen, wie fest ein Wort sitzt.</div><div class="wl">${ws.map(([id, w]) => `<button class="wi" data-de="${esc(w.de)}"><b>${bar(id)}${esc(w.de)}</b><span>${esc(w.en)}</span></button>`).join("")}</div>` : `<div class="mut">Neue Wörter kommen hierher, wenn du spielst.</div>`;
  b.querySelectorAll("[data-de]").forEach((x) => (x.onclick = () => say(x.dataset.de)));
}
async function startPalace() {
  const back = W.currentArea(); closePanel();
  await B.startRound();
  await fadeTo(() => go(back));
}

// ---------- scene: ticket machine ----------
async function ticketMachine() {
  const b = openPanel({ icon: "ti-ticket", title: "Fahrkartenautomat", sub: "Nur auf Deutsch", color: "m", wide: true });
  b.innerHTML = `<div class="paper"><b>Aufgabe</b><div>${S.TICKET.task.de}</div><div class="en">${S.TICKET.task.en}</div></div><div class="tm" id="tm"></div><div id="tfb"></div>`;
  let wrong = 0;
  const crumbs = (k) => `<div class="crumbs">${["Fahrkarte", "Bereich", "Tarif", "Zahlen"].map((c, i) => `<span class="${i === k ? "on" : ""}">${i + 1}. ${c}</span>`).join("")}</div>`;
  for (let k = 0; k < S.TICKET.screens.length; k++) {
    const sc = S.TICKET.screens[k];
    await new Promise((res) => {
      $("#tm").innerHTML = `${crumbs(k)}<h3>${sc.title}</h3><div class="en" style="color:#94A3B8">${sc.en}</div><div class="tb" style="margin-top:12px">${sc.opts.map((o, i) => `<button data-i="${i}">${o.de}</button>`).join("")}</div>`;
      $("#tfb").innerHTML = "";
      $("#tm").querySelectorAll("button").forEach((x) => (x.onclick = () => {
        const o = sc.opts[+x.dataset.i];
        if (o.ok) { sfx.good(); say(o.de); res(); }
        else { wrong++; sfx.bad(); x.classList.add("wrong"); $("#tfb").innerHTML = `<div class="fb warn">${o.why}${pref.en ? `<div class="en">${o.en}</div>` : ""}</div>`; }
      }));
    });
  }
  // pay
  let paid = 0;
  const price = S.TICKET.price;
  await new Promise((res) => {
    $("#tfb").innerHTML = "";
    const draw = () => {
      $("#tm").innerHTML = `${crumbs(3)}<h3>Bitte zahlen</h3><div class="mut" style="color:#94A3B8">Einzelfahrschein · Berlin AB · Regeltarif</div><div class="lcd" style="margin-top:12px"><span>Zu zahlen</span><span>${euro(Math.max(0, price - paid))}</span></div><div class="coins">${S.TICKET.coins.map((c) => `<button class="coin ${c < 100 ? "s" : ""}" data-c="${c}">${c >= 100 ? c / 100 + " €" : c + " ct"}</button>`).join("")}</div>`;
      $("#tm").querySelectorAll(".coin").forEach((x) => (x.onclick = () => { paid += +x.dataset.c; sfx.coin(); if (paid >= price) res(); else draw(); }));
    };
    draw();
    say("Zu zahlen: drei Euro achtzig.");
  });
  const change = paid - price;
  P.stars.ticket = Math.max(1, 3 - wrong);
  P.f.ticket = true; P.step = "validate"; save(); gain(15); addWords("ticket"); sfx.win();
  $("#tm").innerHTML = `<h3>Danke! Ihre Fahrkarte:</h3><div class="ticket"><b>Einzelfahrschein</b><br>Berlin AB · Regeltarif · ${euro(price)}<br><small>Gültig nach Entwertung · 2 Stunden</small></div>${change ? `<div class="fb tip">Rückgeld: <b>${euro(change)}</b> <span class="en">(change)</span></div>` : ""}`;
  $("#tfb").innerHTML = `<div style="margin-top:14px">${starHtml(P.stars.ticket)}</div><div class="fb tip"><i class="ti ti-bulb"></i> „Gültig nach Entwertung“: Du musst die Fahrkarte noch <b>entwerten</b> (validate) am gelben Kasten.</div><button class="btn pri big" id="tgo" style="margin-top:12px">Fahrkarte nehmen</button>`;
  $("#tgo").onclick = closePanel;
}
function validator() {
  const b = openPanel({ icon: "ti-rubber-stamp", title: "Entwerter", sub: "Fahrkarte reinstecken", color: "m" });
  const now = new Date();
  const stamp = `${String(now.getDate()).padStart(2, "0")}.${String(now.getMonth() + 1).padStart(2, "0")}. 17:14 · Hbf`;
  b.innerHTML = `<div class="ticket" id="tk"><b>Einzelfahrschein</b><br>Berlin AB · Regeltarif · 3,80 €</div><button class="btn pri big" id="ent" style="margin-top:14px"><i class="ti ti-rubber-stamp"></i> Fahrkarte entwerten</button>`;
  $("#ent").onclick = () => {
    $("#tk").insertAdjacentHTML("beforeend", `<div class="stamp">${stamp}</div>`);
    sfx.coin(); setTimeout(sfx.good, 150);
    P.f.validated = true; P.step = "ubahn"; save(); gain(5); addWords("validate");
    $("#ent").outerHTML = `<div class="fb good"><b>entwerten</b> = validate. Jetzt ist die Fahrkarte gültig.</div><button class="btn pri big" id="vgo" style="margin-top:12px">Zur U-Bahn</button>`;
    $("#vgo").onclick = closePanel;
  };
}

// ---------- scene: U-Bahn ride (arcade) ----------
let rideMode = false, exitResolve = null, lastAnn = "";
let rumble = null;
function startRumble() {
  try {
    AC ||= new (window.AudioContext || window.webkitAudioContext)();
    const n = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = n.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; }
    const src = AC.createBufferSource(); src.buffer = n; src.loop = true;
    const f = AC.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 220;
    const g = AC.createGain(); g.gain.value = 0;
    src.connect(f).connect(g).connect(AC.destination); src.start();
    const iv = setInterval(() => { g.gain.value = Math.min(0.5, W.train.speed / 16 * 0.5) + 0.02; }, 100);
    rumble = { src, iv };
  } catch {}
}
function stopRumble() { if (rumble) { clearInterval(rumble.iv); rumble.src.stop(); rumble = null; } }
function waitExit(ms) {
  return new Promise((res) => {
    const btn = $("#rExit");
    btn.disabled = false; btn.classList.add("on");
    const done = (v) => { clearTimeout(t); btn.disabled = true; btn.classList.remove("on"); exitResolve = null; res(v); };
    exitResolve = () => done(true);
    const t = setTimeout(() => done(false), ms);
  });
}
$("#rExit").onclick = () => exitResolve?.();
addEventListener("keydown", (e) => { if (rideMode && (e.code === "Space" || e.code === "KeyE" || e.code === "Enter") && exitResolve) { e.preventDefault(); exitResolve(); } });
$("#rReplay").onclick = () => lastAnn && say(lastAnn);
let rideHints = 0;
$("#rText").onclick = () => { const t = $("#rtext"); t.classList.toggle("hidden"); if (!t.classList.contains("hidden")) rideHints++; };
async function announce(text) {
  lastAnn = text;
  $("#rtext").innerHTML = `<i class="ti ti-speakerphone"></i> ${text}`;
  await say(text);
}
async function ride() {
  P.step = "ride"; save();
  rideMode = true;
  await fadeTo(async () => {
    await go("ubahn");
    $("#hud").classList.add("hidden");
    $("#rideHud").classList.remove("hidden");
  });
  startRumble();
  let wrong = 0; rideHints = 0;
  for (let r = P.f.rideRound || 0; r < S.RIDE.length; r++) {
    P.f.rideRound = r; save();
    const R = S.RIDE[r];
    $("#ledLine").textContent = R.line; $("#led").style.setProperty("--lc", R.color);
    $("#ledText").textContent = "Richtung " + R.dir;
    $("#rtask").innerHTML = `<i class="ti ti-flag-3" style="color:var(--m)"></i> ${R.task.de}${pref.en ? `<div class="en">${R.task.en} Listen to the announcements. You can also read the signs on the platform.</div>` : ""}`;
    let ok = false;
    while (!ok) {
      for (let i = 0; i < R.stations.length && !ok; i++) {
        const st = R.stations[i];
        await say("Zurückbleiben, bitte!");
        W.train.doorsOpen = 0;
        await wait(900);
        W.trainDepart();
        await wait(1800);
        await sfx.chime();
        await announce(`Nächste Station: ${st}.${R.extra[st] ? " " + R.extra[st] : ""}${st === R.target ? " Ausstieg links." : ""}`);
        await W.trainStation(st, ["#0ea5e9", "#a3e635", "#f59e0b", "#14b8a6", "#e879f9", "#fb923c"][i % 6]);
        W.train.doorsOpen = 1;
        say(st);
        const pressed = await waitExit(6500);
        if (pressed) {
          if (st === R.target) { ok = true; sfx.good(); toast(`Richtig: ${st}!`, "good"); }
          else { wrong++; sfx.bad(); toast(`Das ist ${st}. Du willst nach ${R.target}. Bleib sitzen!`, "warn"); }
        } else if (st === R.target) { wrong++; sfx.bad(); toast("Zu spät! Die Bahn fährt weiter …", "warn"); }
      }
      if (!ok) { await wait(600); toast("Wir fahren die Strecke nochmal. Hör gut zu!", "warn"); }
    }
    if (r === 0) {
      W.train.doorsOpen = 0;
      stopRumble();
      const b = openPanel({ icon: "ti-arrows-exchange", title: "Umsteigen", sub: "Alexanderplatz", color: "w", closable: false });
      b.innerHTML = `<div class="paper">${S.TRANSFER.hint}<div class="en">${S.TRANSFER.hintEn}</div></div>`;
      const qw = await mc(b, { q: S.TRANSFER.q, en: S.TRANSFER.en, opts: S.TRANSFER.opts.map((o) => o.de), a: 0, why: { 1: S.TRANSFER.opts[1].why } });
      wrong += qw;
      closePanel(); W.player.frozen = false;
      startRumble();
    }
  }
  stopRumble();
  P.stars.ride = Math.max(1, 3 - wrong - (rideHints > 3 ? 1 : 0));
  P.step = "shop"; P.f.rideRound = 0; save(); gain(20); addWords("ride");
  const b = openPanel({ icon: "ti-train", title: "Geschafft!", sub: "Kottbusser Tor", color: "ok", closable: false });
  b.innerHTML = `${starHtml(P.stars.ride)}<p style="text-align:center">Du bist in <b>Kreuzberg</b>.</p><button class="btn pri big" id="rgo">Aussteigen</button>`;
  sfx.win();
  await new Promise((res) => ($("#rgo").onclick = res));
  rideMode = false;
  closePanel();
  W.player.frozen = false;
  await fadeTo(async () => {
    $("#rideHud").classList.add("hidden");
    $("#hud").classList.remove("hidden");
    await go("street");
  });
  setTimeout(() => receive("street"), 1500);
}

// ---------- dialogs ----------
const GOAL_LABEL = {
  can: { greet: "Hallo sagen", sim: "SIM-Karte fragen", pay: "bezahlen", bye: "Tschüss sagen" },
  schulz: { greet: "grüßen", name: "Name", origin: "woher?", job: "Beruf" },
};
// Gemini key: pasted in settings (this browser only), or on localhost from public/berlin/.env (gitignored, never deployed).
let envKey = "";
async function loadEnvKey() {
  if (!/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname)) return;
  try {
    const r = await fetch("./.env", { cache: "no-store" });
    if (!r.ok) return;
    const m = (await r.text()).match(/^\s*GEMINI_API_KEY\s*=\s*["']?([A-Za-z0-9_\-]{20,})/m);
    if (m) envKey = m[1];
  } catch {}
}
const apiKey = () => localStorage.getItem("berlin:gemini") || envKey;
const hasKey = () => !!apiKey();
async function gemini(system, hist) {
  const key = apiKey();
  const model = localStorage.getItem("berlin:model") || "gemini-2.5-flash";
  const gc = { responseMimeType: "application/json", temperature: 0.8, maxOutputTokens: 700 };
  if (/2\.5-flash/.test(model)) gc.thinkingConfig = { thinkingBudget: 0 };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ systemInstruction: { parts: [{ text: system }] }, contents: hist.map((h) => ({ role: h.role, parts: [{ text: h.text }] })), generationConfig: gc }),
  });
  if (!r.ok) { let m = r.status; try { m += " " + (await r.json()).error.message; } catch {} throw new Error(m); }
  const j = await r.json();
  const txt = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || "").join("");
  return JSON.parse(txt.replace(/^```json\s*|```$/g, ""));
}
function personaPrompt(def) {
  const g = Object.entries(def.ai.goals).map(([k, v]) => `- ${k}: the player ${v}`).join("\n");
  const wish = B.wishWords();
  return `You are ${def.ai.who}
Scene: ${def.ai.scene}
The player's first name is ${P.name || "Alex"}. They are ${def.ai.level || "an A1"} German learner.
Rules: speak ONLY German at ${def.ai.level ? "A2" : "A1"} level. Max 2 short sentences, max 14 words each, everyday words. Use ${def.du ? "'du'" : "'Sie'"}. Stay in character, never mention AI or being a model. If the player writes English or something unclear, react like a real person in simple German ("Wie bitte?") and steer them with a tiny hint.
${wish.length ? `The player is trying to remember these words: ${wish.join(", ")}. If one fits the scene, ask or react so that the PLAYER needs it. Never say these words first and never mention this list.\n` : ""}Goals the player must reach (track them):
${g}
Reply ONLY as JSON: {"say": German reply, "en": English translation of say, "fix": the player's last message rewritten as correct natural German if it had a mistake (else ""), "why": max 12 English words explaining the fix (else ""), "done": [ids of ALL goals reached so far], "end": true only after every goal is reached and you said goodbye, "ideas": [two short German sentences the player could say next]}`;
}
// Stars for the last conversation: mistakes and help cost stars.
let lastTalk = { wrong: 0, help: 0 };
const talkStars = () => Math.max(1, 3 - Math.min(2, Math.floor(lastTalk.wrong)) - (lastTalk.help > 1 ? 1 : 0));
function talk(def, npc, { afterOpen } = {}) {
  return new Promise((resolve) => {
    let ai = hasKey() && !!def.ai;
    const st = { node: def.nodes[def.first], goals: new Set(), hist: [], done: false, busy: false };
    const labels = GOAL_LABEL[def.id] || def.labels || {};
    const head = `<span class="mode" id="dmode">${ai ? "KI" : "Skript"}</span>`;
    const b = openPanel({ icon: "ti-message-circle", title: def.name, sub: def.role, color: def.id === "can" ? "ok" : def.du ? "i" : "g", extraHead: head, dock: true, onClose: () => { W.setTalking(npc, false); resolve(st.done); } });
    W.focusOn(npc);
    const score = lastTalk = { wrong: 0, help: 0 }, blur = def.blur || level() === "expert";
    b.innerHTML = `<div class="chips" id="dgoals" style="margin:0 0 10px"></div><div class="log" id="log"></div><div class="chips" id="chips"></div><div class="say"><input class="in" id="sayIn" placeholder="Antworte auf Deutsch …" autocomplete="off" enterkeyhint="send"><button class="ib" id="mic" aria-label="Sprechen"><i class="ti ti-microphone"></i></button><button class="ib pri" id="send" aria-label="Senden"><i class="ti ti-send"></i></button></div><div id="tip"></div>`;
    const log = $("#log");
    const drawGoals = () => { $("#dgoals").innerHTML = Object.entries(labels).map(([k, l]) => `<span class="chip" style="padding:5px 10px;font-size:12.5px;${st.goals.has(k) ? "background:var(--ok2);border-color:var(--ok);color:var(--ok3)" : ""}"><i class="ti ${st.goals.has(k) ? "ti-check" : "ti-circle-dashed"}"></i> ${l}</span>`).join(""); };
    const scroll = () => (log.scrollTop = log.scrollHeight);
    const npcSay = async (de, en) => {
      const txt = `${esc(nm(de))}${en ? `<div class="en">${esc(nm(en))}</div>` : ""}`;
      log.insertAdjacentHTML("beforeend", `<div class="bub npc">${blur ? `<span class="blurT" style="filter:blur(6px);cursor:pointer;display:block" title="Tippen: Text zeigen">${txt}</span>` : txt}<button class="rep" aria-label="Nochmal"><i class="ti ti-volume"></i></button></div>`);
      const last = log.lastElementChild; last.querySelector(".rep").onclick = () => say(nm(de));
      last.querySelector(".blurT")?.addEventListener("click", (e) => (e.currentTarget.style.filter = "none"));
      scroll();
      W.setTalking(npc, true);
      await say(nm(de));
      W.setTalking(npc, false);
    };
    const tip = (html, kind = "tip") => { $("#tip").innerHTML = html ? `<div class="fb ${kind}">${html}</div>` : ""; };
    const chips = (list, open = false) => {
      if (level() === "expert" && !open && list?.length) {
        $("#chips").innerHTML = `<button class="btn" id="chelp" style="font-size:13.5px;padding:9px 13px"><i class="ti ti-lifebuoy"></i> Antworten zeigen (kostet Sterne)</button>`;
        $("#chelp").onclick = () => { score.help++; chips(list, true); };
        return;
      }
      $("#chips").innerHTML = (list || []).map((c, i) => `<button class="chip" data-i="${i}">${esc(nm(typeof c === "string" ? c : c.de))}</button>`).join("");
      $("#chips").querySelectorAll(".chip").forEach((x) => (x.onclick = () => send(list[+x.dataset.i])));
    };
    const finish = () => {
      st.done = true;
      $("#chips").innerHTML = ""; $(".say", b).classList.add("hidden");
      tip(`<i class="ti ti-circle-check"></i> Gespräch geschafft! ${score.wrong ? "" : "Ohne Fehler."}`, "good"); track(Math.floor(score.wrong));
      $("#tip").insertAdjacentHTML("beforeend", `<button class="btn pri big" id="dgo" style="margin-top:10px">Weiter</button>`);
      $("#dgo").onclick = () => closePanel();
      sfx.good();
    };
    const allGoals = () => Object.keys(def.ai?.goals || {}).every((g) => st.goals.has(g));
    const toScript = () => {
      ai = false; $("#dmode").textContent = "Skript";
      const n = Object.values(def.nodes).find((nd) => (nd.acceptGoals || []).some((g) => !st.goals.has(g))) || def.nodes[def.first];
      st.node = n; chips(shuffle([...n.replies]));
    };
    async function send(input, own = false) {
      if (st.busy || st.done) return;
      const text = typeof input === "string" ? input.trim() : nm(input.de);
      if (!text) return;
      if (own) B.wordsInTalk(text); // your own words count as remembered
      $("#sayIn").value = "";
      log.insertAdjacentHTML("beforeend", `<div class="bub me">${esc(text)}</div>`); scroll();
      tip("");
      if (ai) {
        st.busy = true;
        log.insertAdjacentHTML("beforeend", `<div class="typing" id="typ">${def.name} schreibt …</div>`); scroll();
        st.hist.push({ role: "user", text });
        try {
          const r = await gemini(personaPrompt(def), st.hist);
          $("#typ")?.remove();
          st.hist.push({ role: "model", text: JSON.stringify(r) });
          if (r.fix && r.fix.trim() && r.fix.trim() !== text) score.wrong += 0.5;
          if (r.fix && r.fix.trim() && r.fix.trim() !== text) log.insertAdjacentHTML("beforeend", `<div class="fix"><i class="ti ti-sparkles"></i> Besser: <b>${esc(r.fix)}</b>${r.why ? `<div class="en">${esc(r.why)}</div>` : ""}</div>`);
          (r.done || []).forEach((g) => st.goals.add(g)); drawGoals();
          st.busy = false;
          chips(r.ideas || []);
          await npcSay(r.say || "…", r.en || "");
          if (allGoals() && (r.end || def.id !== "can")) finish();
          else if (allGoals()) finish();
        } catch (e) {
          $("#typ")?.remove(); st.busy = false;
          tip(`KI-Fehler (${esc(String(e.message).slice(0, 80))}). Ich spiele mit dem Skript weiter.`, "warn");
          st.hist.pop();
          toScript();
        }
        return;
      }
      // scripted
      const n = st.node;
      const pickedReply = typeof input === "object" ? input : null;
      let okNext = null, end = false, goals = [];
      if (pickedReply) {
        if (pickedReply.ok) { okNext = pickedReply.next; end = !!pickedReply.end; goals = pickedReply.goals || []; }
        else { score.wrong++; sfx.bad(); await npcSay(pickedReply.react || "Hm? Wie bitte?"); tip(esc(pickedReply.why || "")); return; }
      } else {
        const acc = n.accept || [];
        const hit = acc.includes("") || (acc.length > 0 && keywordHits(text, acc).hits.length > 0) || (!!n.acceptRe && new RegExp(n.acceptRe, "i").test(text));
        if (!hit) { score.wrong += 0.5; sfx.bad(); await npcSay("Wie bitte? Das verstehe ich nicht."); tip(`<i class="ti ti-bulb"></i> ${n.hint || "Try one of the ideas above."}`); return; }
        okNext = n.acceptNext; end = !!n.acceptEnd; goals = n.acceptGoals || [];
      }
      goals.forEach((g) => st.goals.add(g)); drawGoals();
      if (end || !okNext) { finish(); return; }
      st.node = def.nodes[okNext];
      chips([]);
      await npcSay(st.node.say, st.node.en);
      chips(shuffle([...st.node.replies]));
    }
    $("#send").onclick = () => send($("#sayIn").value, true);
    $("#sayIn").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); send($("#sayIn").value, true); } });
    const mic = $("#mic");
    if (!canListen()) mic.classList.add("hidden");
    mic.onclick = async () => {
      if (mic.classList.contains("rec")) return;
      mic.classList.add("rec");
      try { const r = await listen({ onInterim: (t) => ($("#sayIn").value = t) }); mic.classList.remove("rec"); send(r.text, true); }
      catch (e) { mic.classList.remove("rec"); tip(listenError(e.message), "warn"); }
    };
    drawGoals();
    (async () => {
      const first = def.nodes[def.first];
      st.hist.push({ role: "user", text: "(Die Szene beginnt. Du sprichst zuerst.)" });
      st.hist.push({ role: "model", text: JSON.stringify({ say: nm(first.say), en: first.en, fix: "", why: "", done: [], end: false, ideas: [] }) });
      await npcSay(first.say, first.en);
      chips(shuffle([...first.replies]));
      if (def.blur) tip(`<i class="ti ti-ear"></i> Am Telefon siehst du nichts: Hör gut zu! Den Text zeigst du mit einem Tipp darauf.`);
      afterOpen?.();
      $("#sayIn").focus({ preventScroll: true });
    })();
  });
}

// ---------- shared puzzles (chapters 3+) ----------
// Word order: build the sentence from tiles. rule = { rule, ruleEn } shown after a wrong try.
function orderPuzzle(root, s, rule) {
  return new Promise((resolve) => {
    let pool = shuffle([...s.tiles]);
    if (pool.join(" ") === s.tiles.join(" ")) pool = [...pool.slice(1), pool[0]];
    const built = []; let wrong = 0;
    const box = document.createElement("div"); box.style.marginTop = "14px"; root.appendChild(box);
    const draw = () => {
      reveal(box);
      box.innerHTML = `<div class="q">${s.q || "Bau den Satz"}</div>${pref.en ? `<div class="en">${s.en}</div>` : ""}
        <div class="slot">${built.map((t, i) => `<button class="chip" data-b="${i}">${esc(t)}</button>`).join("") || `<span class="mut" style="margin:6px">Tipp die Wörter in der richtigen Reihenfolge.</span>`}</div>
        <div class="chips" style="margin-top:10px">${pool.map((t, i) => `<button class="chip" data-p="${i}">${esc(t)}</button>`).join("")}</div>
        <button class="btn pri" data-ok style="margin-top:10px"><i class="ti ti-check"></i> Prüfen</button><div class="ofb"></div>`;
      box.querySelectorAll("[data-p]").forEach((x) => (x.onclick = () => { built.push(pool.splice(+x.dataset.p, 1)[0]); draw(); }));
      box.querySelectorAll("[data-b]").forEach((x) => (x.onclick = () => { pool.push(built.splice(+x.dataset.b, 1)[0]); draw(); }));
      box.querySelector("[data-ok]").onclick = () => {
        const fb = box.querySelector(".ofb");
        if (pool.length) { fb.innerHTML = `<div class="fb tip">Benutz alle Wörter.</div>`; return; }
        const said = built.join(" ").toLowerCase();
        const hit = s.ok.find((o) => o.toLowerCase() === said);
        if (hit) {
          sfx.good(); say(hit);
          box.innerHTML = `<div class="fb good"><i class="ti ti-check"></i> <b>${esc(hit)}</b></div>`;
          track(wrong); setTimeout(() => resolve(wrong), 900);
        } else { wrong++; sfx.bad(); fb.innerHTML = `<div class="fb warn">${rule.rule}${pref.en ? `<div class="en">${rule.ruleEn}</div>` : ""}</div>`; }
      };
    };
    draw();
  });
}
// Fill-the-gaps text (e-mails). parts: strings and { opts, a, why }. Resolves with the number of wrong sends.
function cloze(root, parts) {
  return new Promise((resolve) => {
    const box = document.createElement("div"); box.style.marginTop = "10px"; root.appendChild(box);
    let wrong = 0;
    reveal(box);
    box.innerHTML = `<div class="paper" style="line-height:2.2;font-size:15px">${parts.map((p, i) => typeof p === "string" ? esc(nm(p)).replace(/\n/g, "<br>") : `<select class="gap" data-g="${i}" aria-label="Lücke"><option value="-1">…</option>${p.opts.map((o, j) => `<option value="${j}">${esc(nm(o))}</option>`).join("")}</select>`).join("")}</div>
      <button class="btn pri" data-ok style="margin-top:10px"><i class="ti ti-send"></i> Senden</button><div class="cfb"></div>`;
    box.querySelectorAll("select").forEach((s) => (s.onchange = () => (s.style.borderColor = "")));
    box.querySelector("[data-ok]").onclick = () => {
      const bad = []; let empty = false;
      box.querySelectorAll("select").forEach((s) => {
        const p = parts[+s.dataset.g], v = +s.value, ok = v === p.a;
        s.style.borderColor = ok ? "var(--ok)" : "#f59e0b";
        if (v < 0) empty = true; else if (!ok) bad.push(nm(p.why?.[v] || "Nicht ganz."));
      });
      if (empty || bad.length) {
        if (bad.length) { wrong++; sfx.bad(); }
        box.querySelector(".cfb").innerHTML = `<div class="fb warn">${[...bad, ...(empty ? ["Füll alle Lücken aus."] : [])].join("<br>")}</div>`;
        return;
      }
      sfx.good();
      box.querySelectorAll("select").forEach((s) => (s.disabled = true));
      box.querySelector("[data-ok]").remove();
      box.querySelector(".cfb").innerHTML = `<div class="fb good"><i class="ti ti-check"></i> Gesendet!</div>`;
      track(wrong); setTimeout(() => resolve(wrong), 700);
    };
  });
}

// ---------- scene: Späti ----------
async function shopTalk() {
  const can = W.areaObj("spati").can;
  const ok = await talk(S.CAN, can);
  if (!ok) return;
  const b = openPanel({ icon: "ti-cash", title: "Bezahlen", sub: "Hör gut zu", color: "ok", closable: false });
  b.innerHTML = `<button class="btn" id="rep"><i class="ti ti-volume"></i> Can nochmal hören</button><div id="pq" style="margin-top:12px"></div>`;
  $("#rep").onclick = () => say(S.SHOP.total.say);
  say(S.SHOP.total.say);
  const w = await mc($("#pq"), { ...S.SHOP.total, why: { 1: "dreißig (30) ≠ dreizehn (13).", 2: "achtundzwanzig = 28, nicht 82." } });
  P.stars.shop = Math.max(1, 3 - w);
  P.f.paid = true; P.step = "schulz"; save(); gain(25); addWords("shop"); sfx.win();
  $("#pq").insertAdjacentHTML("beforeend", `<div style="margin-top:12px">${starHtml(P.stars.shop)}</div><div class="fb good">Einkauf fertig! Jetzt zu Frau Schulz: Haus Nr. 12.</div><button class="btn pri big" id="sgo" style="margin-top:10px">Weiter</button>`);
  $("#sgo").onclick = closePanel;
}

// ---------- scene: Frau Schulz ----------
async function meetSchulz() {
  const npc = W.areaObj("street").schulz;
  const ok = await talk(S.SCHULZ, npc);
  if (!ok) return;
  P.f.metSchulz = true; P.stars.schulz = talkStars(); P.step = "escape"; save(); gain(25); addWords("schulz");
  await fadeTo(() => go("flat"));
  const fs = W.areaObj("flat").schulz;
  const b = openPanel({ icon: "ti-home", title: "Frau Schulz", sub: "Ihre Wohnung · 2. Stock", color: "g" });
  b.innerHTML = `<div class="bub npc" style="max-width:100%">${S.SCHULZ_FLAT.say}<div class="en">${S.SCHULZ_FLAT.en}</div></div><div class="fb tip" style="margin-top:12px"><i class="ti ti-puzzle"></i> Escape Room: Finde drei Zahlen und öffne den Schlüsselkasten. Frau Schulz hilft dir, wenn du sie fragst.</div><button class="btn pri big" id="fgo" style="margin-top:12px">Okay, ich finde den Code!</button>`;
  W.setTalking(fs, true); say(S.SCHULZ_FLAT.say).then(() => W.setTalking(fs, false));
  $("#fgo").onclick = closePanel;
}
function schulzHints() {
  const fs = W.areaObj("flat").schulz;
  if (hasKey()) {
    const def = { id: "schulz_flat", name: "Frau Schulz", role: "Hilfe · Fragen Sie auf Deutsch", du: false, ai: S.SCHULZ_FLAT.ai, first: "start",
      nodes: { start: { say: "Brauchen Sie Hilfe?", en: "Do you need help?", replies: S.SCHULZ_FLAT.hints.map((h) => ({ de: h.q, ok: true, end: true })), accept: [""], acceptEnd: true } } };
    return talk(def, fs);
  }
  const b = openPanel({ icon: "ti-help", title: "Frau Schulz fragen", sub: "Wähl eine Frage", color: "g" });
  b.innerHTML = `<div class="chips">${S.SCHULZ_FLAT.hints.map((h, i) => `<button class="chip" data-i="${i}">${h.q}</button>`).join("")}</div><div id="ha" style="margin-top:12px"></div>`;
  b.querySelectorAll("[data-i]").forEach((x) => (x.onclick = () => { const h = S.SCHULZ_FLAT.hints[+x.dataset.i]; say(h.q).then(() => { W.setTalking(fs, true); return say(h.a); }).then(() => W.setTalking(fs, false)); $("#ha").innerHTML = `<div class="bub me" style="margin-left:auto">${h.q}</div><div class="bub npc" style="margin-top:8px">${h.a}</div>`; }));
}

// ---------- scene: escape room ----------
function openNote() {
  const b = openPanel({ icon: "ti-note", title: "Der Zettel", sub: "von Jonas", color: "m" });
  b.innerHTML = `<div class="paper" style="font-size:16px">${S.NOTE.de.map((l, i) => `<div style="margin:4px 0">${l}${pref.en ? `<div class="en">${S.NOTE.en[i]}</div>` : ""}</div>`).join("")}</div><button class="btn" id="nr" style="margin-top:12px"><i class="ti ti-volume"></i> Vorlesen</button>`;
  $("#nr").onclick = () => say(S.NOTE.de.join(" "));
  if (!P.clues.note) { P.clues.note = true; save(); gain(5); addWords("flat"); }
}
function openBook() {
  const B = S.BOOK;
  const b = openPanel({ icon: "ti-book", title: B.title, sub: `${B.author} · Niveau ${B.level}`, color: "m", wide: true });
  let page = 0;
  const words = (t) => t.replace(/([A-Za-zÄÖÜäöüß]+)/g, (m) => `<span class="w" data-w="${m.toLowerCase()}">${m}</span>`);
  const draw = () => {
    b.innerHTML = `<div class="book" id="bk">${words(B.pages[page])}</div><div class="gloss" id="gl"><i class="ti ti-hand-click"></i> Tipp auf ein Wort: du hörst es und siehst Englisch.</div>
      <div class="pager"><button class="btn" id="bp" ${page ? "" : "disabled"}><i class="ti ti-chevron-left"></i></button><div class="dots">${B.pages.map((_, i) => `<i class="${i === page ? "on" : ""}"></i>`).join("")}</div><button class="btn" id="br"><i class="ti ti-volume"></i> Vorlesen</button><button class="btn pri" id="bn">${page < B.pages.length - 1 ? `Weiter <i class="ti ti-chevron-right"></i>` : "Fragen"}</button></div>
      ${page === 0 ? `<details style="margin-top:12px"><summary style="cursor:pointer;font-weight:600">Das Original (1819)</summary><div class="paper" style="margin-top:8px;font-family:Georgia,serif">${B.original}<div class="en">${B.originalNote}</div></div></details>` : ""}`;
    b.querySelectorAll(".w").forEach((x) => (x.onclick = () => {
      b.querySelectorAll(".w.on").forEach((y) => y.classList.remove("on")); x.classList.add("on");
      const en = B.glossary[x.dataset.w];
      say(x.textContent);
      $("#gl").innerHTML = `<b>${x.textContent}</b> = ${en ? esc(en) : "<span class='en'>(kein Eintrag)</span>"}`;
    }));
    $("#bp").onclick = () => { page--; draw(); };
    $("#br").onclick = () => say(B.pages[page]);
    $("#bn").onclick = () => { if (page < B.pages.length - 1) { page++; draw(); } else questions(); };
  };
  const questions = async () => {
    b.innerHTML = `<div class="fb tip"><i class="ti ti-search"></i> Finde die Antworten im Buch.</div><div id="bq"></div>`;
    let wrong = 0;
    for (const q of B.questions) {
      const box = document.createElement("div"); box.style.marginTop = "14px"; $("#bq").appendChild(box);
      if (q.type) {
        wrong += await new Promise((res) => {
          let w = 0;
          box.innerHTML = `<div class="q">${q.q}</div><div class="en">${q.en}</div><div class="say"><input class="in" id="tq" placeholder="Zahl als Wort …" autocomplete="off"><button class="ib pri" id="tqs"><i class="ti ti-check"></i></button></div><div id="tqf"></div>`;
          const check = () => {
            const v = $("#tq").value.trim();
            const g = gradeText(v, q.answers, { fuzzy: true, min: 70 });
            if (g.result !== "wrong" || v === String(q.digit)) {
              sfx.good();
              $("#tq").disabled = true; $("#tqs").disabled = true;
              const spell = g.result === "near" || v === String(q.digit) ? ` <span class="mut">Schreibweise / spelling: <b>vier</b></span>` : "";
              $("#tqf").innerHTML = `<div class="fb good">Richtig: <b>vier</b> Tiere (Esel, Hund, Katze, Hahn). <b>Zahl 1 = ${q.digit}</b>${spell}</div>`;
              res(w);
            } else { w++; sfx.bad(); $("#tqf").innerHTML = `<div class="fb warn">Nicht ganz. Zähl die Tiere: der Esel, der Hund …</div>`; }
          };
          $("#tqs").onclick = check;
          $("#tq").addEventListener("keydown", (e) => e.key === "Enter" && check());
          $("#tq").focus();
        });
      } else wrong += await mc(box, q);
    }
    P.clues.d1 = 4; P.stars.book = Math.max(1, 3 - wrong); save(); gain(20); addWords("book");
    $("#bq").insertAdjacentHTML("beforeend", `<div style="margin-top:14px">${starHtml(P.stars.book)}</div><button class="btn pri big" id="bgo" style="margin-top:10px">Zahl 1 gefunden: 4</button>`);
    $("#bgo").onclick = closePanel;
  };
  draw();
}
function clockSvg(h, m) {
  const ha = ((h % 12) + m / 60) * 30, ma = m * 6;
  const ticks = [...Array(12)].map((_, i) => { const a = i * 30 * Math.PI / 180; return `<line x1="${60 + 44 * Math.sin(a)}" y1="${60 - 44 * Math.cos(a)}" x2="${60 + 50 * Math.sin(a)}" y2="${60 - 50 * Math.cos(a)}" stroke="#2B2235" stroke-width="${i % 3 ? 2 : 4}"/>`; }).join("");
  return `<svg viewBox="0 0 120 120" width="170" height="170" style="display:block;margin:4px auto"><circle cx="60" cy="60" r="56" fill="#fff" stroke="#2B2235" stroke-width="4"/>${ticks}<line x1="60" y1="60" x2="${60 + 26 * Math.sin(ha * Math.PI / 180)}" y2="${60 - 26 * Math.cos(ha * Math.PI / 180)}" stroke="#2B2235" stroke-width="6" stroke-linecap="round"/><line x1="60" y1="60" x2="${60 + 40 * Math.sin(ma * Math.PI / 180)}" y2="${60 - 40 * Math.cos(ma * Math.PI / 180)}" stroke="#6366F1" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="60" r="4" fill="#2B2235"/></svg>`;
}
async function openClock() {
  const b = openPanel({ icon: "ti-clock", title: "Die Uhr", sub: "an der Wand", color: "w" });
  b.innerHTML = clockSvg(S.CLOCK.h, 0) + `<div id="cq"></div>`;
  if (P.clues.d2 != null) { $("#cq").innerHTML = `<div class="fb good">Es ist sieben Uhr. <b>Zahl 2 = 7</b></div>`; return; }
  const w = await mc($("#cq"), { ...S.CLOCK, why: { 1: "„halb sieben“ = 6:30. Der kleine Zeiger ist genau auf 7.", 2: "„Viertel nach“ = :15. Der große Zeiger ist oben (:00).", 3: "Elf = 11. Schau auf den kleinen Zeiger." } });
  P.clues.d2 = S.CLOCK.digit; P.stars.clock = Math.max(1, 3 - w); save(); gain(10);
  $("#cq").insertAdjacentHTML("beforeend", `<div class="fb good"><b>Zahl 2 = 7</b></div><button class="btn pri big" id="cgo" style="margin-top:10px">Weiter</button>`);
  $("#cgo").onclick = closePanel;
}
async function openLaptop() {
  const E = S.EMAIL;
  const b = openPanel({ icon: "ti-mail", title: "Posteingang", sub: "Laptop von Jonas", color: "w", wide: true });
  b.innerHTML = `<div class="msg"><div class="mh"><span>Von: ${E.from}</span><span>Betreff: ${E.subject}</span></div><div style="line-height:1.6">${E.de}</div><div class="en">${E.en}</div></div><button class="btn" id="er"><i class="ti ti-volume"></i> Vorlesen</button><div id="eq" style="margin-top:12px"></div>`;
  $("#er").onclick = () => say(E.de);
  if (P.clues.d3 != null) { $("#eq").innerHTML = `<div class="fb good"><b>Zahl 3 = 9</b></div>`; return; }
  const w = await mc($("#eq"), { q: E.q, en: E.qEn, opts: E.opts, a: E.a, why: { 0: "neunzehn = 19. In der E-Mail steht „neun“.", 2: "neunzig = 90. In der E-Mail steht „neun“." } });
  P.clues.d3 = E.digit; P.stars.email = Math.max(1, 3 - w); save(); gain(10);
  $("#eq").insertAdjacentHTML("beforeend", `<div class="fb good"><b>Zahl 3 = 9</b></div><button class="btn pri big" id="ego" style="margin-top:10px">Weiter</button>`);
  $("#ego").onclick = closePanel;
}
function openLock() {
  const b = openPanel({ icon: "ti-lock", title: "Schlüsselkasten", sub: "Code: drei Zahlen", color: "i" });
  const d = [0, 0, 0];
  const clue = (k, n, l) => `<div class="clue ${P.clues[k] != null ? "got" : ""}"><div class="n">${P.clues[k] ?? "?"}</div><div>${n}. ${l}</div></div>`;
  const draw = () => {
    b.innerHTML = `<div class="lock">${d.map((v, i) => `<div class="dial"><button data-u="${i}"><i class="ti ti-chevron-up"></i></button><div class="d">${v}</div><button data-d="${i}"><i class="ti ti-chevron-down"></i></button></div>`).join("")}</div>
      <div class="clues">${clue("d1", 1, "Tiere im Buch")}${clue("d2", 2, "Stunde auf der Uhr")}${clue("d3", 3, "Briefkasten von Jonas")}</div>
      <button class="btn pri big" id="lo" style="margin-top:14px"><i class="ti ti-lock-open"></i> Öffnen</button><div id="lf"></div>`;
    b.querySelectorAll("[data-u]").forEach((x) => (x.onclick = () => { d[+x.dataset.u] = (d[+x.dataset.u] + 1) % 10; sfx.coin(); draw(); }));
    b.querySelectorAll("[data-d]").forEach((x) => (x.onclick = () => { d[+x.dataset.d] = (d[+x.dataset.d] + 9) % 10; sfx.coin(); draw(); }));
    $("#lo").onclick = () => {
      if (d.join("") === S.CODE) { closePanel(); finish(); }
      else { sfx.bad(); $("#lf").innerHTML = `<div class="fb warn">Falsch. Der Kasten bleibt zu. Prüf deine Zahlen.</div>`; }
    };
  };
  draw();
}

// ---------- chapter end ----------
function finish() {
  P.step = "done"; P.f.done = true; save();
  chapterEnd(1);
}
async function chapterEnd(n) {
  const C = CH[n - 1];
  P.done = { ...P.done, [n]: true }; save(); gain(50); sfx.win();
  renderGoal();
  await B.finale(n);
  await B.retell(n);
  const fin = B.mem().fin[n];
  const keys = Object.keys(P.stars).filter((k) => chOfKey(k) === n);
  const total = keys.reduce((a, k) => a + P.stars[k], 0), max = keys.length * 3;
  const mins = Math.max(1, Math.round((Date.now() - (P.chStart?.[n] || P.started)) / 60000));
  const next = CH[n];
  const b = openPanel({ icon: C.icon, title: `Kapitel ${n} geschafft!`, sub: C.doneSub, color: "ok" });
  b.innerHTML = `<div class="feat" style="grid-template-columns:repeat(3,1fr)"><div><i class="ti ti-star-filled" style="color:var(--m)"></i>${total}/${max} Sterne</div><div><i class="ti ti-brain" style="color:var(--g)"></i>${fin ? `${fin[0]}/${fin[1]} im Kopf` : `${Object.keys(P.words).length} Wörter`}</div><div><i class="ti ti-bolt" style="color:var(--ok)"></i>${P.xp} XP</div></div>
    <div class="q" style="margin-top:16px">Mission im echten Leben</div><div class="en">Pick one for today. It's how the game leaves the screen.</div>
    <div class="opts">${C.missions.map((m) => `<label class="opt" style="cursor:pointer"><input type="checkbox" data-m="${m.id}" ${P.missions[m.id] ? "checked" : ""} style="width:20px;height:20px;accent-color:var(--ok)"><span>${m.de}<div class="en">${m.en}</div></span></label>`).join("")}</div>
    <div class="row"><button class="btn pri" id="fw" style="flex:1"><i class="ti ti-repeat"></i> Wörter üben</button><a class="btn" href="../german/" style="flex:1;text-decoration:none"><i class="ti ti-school"></i> Trainingsraum</a></div>
    ${next ? `<button class="btn pri big" id="fnext" style="margin-top:12px"><i class="ti ti-player-play"></i> Weiter: Kapitel ${next.n} · ${next.title}</button>` : `<div class="fb tip" style="margin-top:12px"><i class="ti ti-hourglass"></i> Kapitel ${n + 1} kommt bald.</div>`}
    <div class="en" style="text-align:center;margin-top:8px">${mins} Min. gespielt</div>`;
  if (next) $("#fnext").onclick = () => { closePanel(); startChapter(next.n); };
  b.querySelectorAll("[data-m]").forEach((x) => (x.onchange = () => { P.missions[x.dataset.m] = x.checked ? dayKey() : null; save(); }));
  $("#fw").onclick = () => { closePanel(); openPhone("learn"); };
}

// ---------- settings ----------
function openSettings() {
  const b = openPanel({ icon: "ti-settings", title: "Einstellungen", sub: "Settings", color: "i" });
  const key = localStorage.getItem("berlin:gemini") || "";
  b.innerHTML = `
    <div class="field"><label for="sn">Dein Vorname</label><input class="in" id="sn" value="${esc(P.name)}" maxlength="30" autocomplete="off"></div>
    <div class="field"><label for="sk">Gemini API key <span class="mode">${key ? "gespeichert" : envKey ? "aus .env" : "fehlt"}</span></label>
      <input class="in" id="sk" type="password" placeholder="${key ? "•••••••• (gespeichert)" : "AIza…"}" autocomplete="off" spellcheck="false">
      <div class="note">Gratis-Key von <b>aistudio.google.com</b> → Get API key. Der Key bleibt <b>nur in diesem Browser</b> (localStorage). Er geht nur an Google, wenn eine Figur spricht. Nie im Code, nie in der Cloud.${envKey ? " Lokal ist schon ein Key aus <b>.env</b> aktiv." : ""}</div>
      <input class="in" id="sm" value="${esc(localStorage.getItem("berlin:model") || "gemini-2.5-flash")}" spellcheck="false" aria-label="Modell">
      <div class="row" style="margin-top:4px"><button class="btn pri" id="ss"><i class="ti ti-device-floppy"></i> Speichern</button><button class="btn" id="st"><i class="ti ti-plug-connected"></i> Testen</button>${key ? `<button class="btn" id="sd"><i class="ti ti-trash"></i> Key löschen</button>` : ""}</div><div id="sf"></div></div>
    ${W.isTouch ? "" : `<div class="sw" style="display:grid;gap:6px">Maus-Empfindlichkeit <input type="range" id="sms" min="0.4" max="2.5" step="0.1" value="${W.look.sens}" style="width:100%"></div>`}
    <div class="field"><label>Schwierigkeit</label><div id="slv"></div></div>
    <div class="sw" style="display:grid;gap:6px">Sprechtempo <input type="range" id="sr" min="0.6" max="1.1" step="0.05" value="${pref.rate}" style="width:100%"></div>
    <label class="sw">Grafik: hoch (Laptop) / niedrig (Handy)<select id="sg" class="in" style="width:auto;padding:8px"><option value="high">hoch</option><option value="low">niedrig</option></select></label>
    <button class="btn" id="sx" style="margin-top:14px;width:100%"><i class="ti ti-rotate"></i> Alles neu starten (alle Kapitel)</button>`;
  $("#sg").value = localStorage.getItem("berlin:gfx") || (W.isTouch ? "low" : "high");
  $("#ss").onclick = () => {
    P.name = $("#sn").value.trim() || P.name; save();
    const k = $("#sk").value.trim();
    if (k) localStorage.setItem("berlin:gemini", k);
    localStorage.setItem("berlin:model", $("#sm").value.trim() || "gemini-2.5-flash");
    $("#sf").innerHTML = `<div class="fb good">Gespeichert.</div>`;
    $("#sk").value = "";
  };
  $("#st").onclick = async () => {
    const k = $("#sk").value.trim(); if (k) localStorage.setItem("berlin:gemini", k);
    if (!hasKey()) { $("#sf").innerHTML = `<div class="fb warn">Erst einen Key eintragen.</div>`; return; }
    $("#sf").innerHTML = `<div class="fb tip">Teste …</div>`;
    try { const r = await gemini('Reply as JSON {"say": a short German greeting}.', [{ role: "user", text: "Hallo!" }]); $("#sf").innerHTML = `<div class="fb good">Funktioniert: „${esc(r.say)}“</div>`; }
    catch (e) { $("#sf").innerHTML = `<div class="fb warn">Fehler: ${esc(String(e.message).slice(0, 140))}</div>`; }
  };
  $("#sd") && ($("#sd").onclick = () => { localStorage.removeItem("berlin:gemini"); $("#sf").innerHTML = `<div class="fb good">Key gelöscht.</div>`; });
  levelPicker($("#slv"));
  $("#sr").oninput = (e) => localStorage.setItem("berlin:rate", e.target.value);
  $("#sms") && ($("#sms").oninput = (e) => { W.look.sens = +e.target.value; localStorage.setItem("berlin:sens", e.target.value); });
  $("#sg").onchange = (e) => { localStorage.setItem("berlin:gfx", e.target.value); $("#sf").innerHTML = `<div class="fb tip">Gilt nach dem Neuladen der Seite.</div>`; };
  let sure = false;
  $("#sx").onclick = () => {
    if (!sure) { sure = true; $("#sx").innerHTML = `<i class="ti ti-alert-triangle"></i> Sicher? Fortschritt geht verloren. Nochmal tippen.`; return; }
    const name = P.name; P = fresh(); P.name = name; save(); location.reload();
  };
}

// ---------- start ----------
function areaForStep() {
  const M = mod();
  if (M) return M.areaFor(P.step);
  if (["start", "msg", "ticket", "validate", "ubahn"].includes(P.step)) return "station";
  if (P.step === "ride") return "ride";
  if (["shop", "schulz"].includes(P.step)) return "street";
  return "flat";
}
// Begin chapter n from its first step (also used to replay a finished chapter).
async function startChapter(n) {
  for (const k of Object.keys(P.stars)) if (chOfKey(k) === n) delete P.stars[k];
  P.chStart = { ...P.chStart, [n]: Date.now() };
  if (n === 1) {
    Object.assign(P, { step: "msg", f: {}, items: { water: 0, croissant: 0 }, clues: {}, started: Date.now() });
    save(); await fadeTo(() => go("station")); await B.pretest(1); setTimeout(() => receive("welcome"), 900); return;
  }
  const [step, area, msg] = CH[n - 1].start;
  P[`c${n}`] = {};
  P.step = step;
  save();
  await fadeTo(() => go(area));
  await B.pretest(n);
  setTimeout(() => receive(msg), 900);
}
let pick = 1;
function showTitle() {
  const cur = chapterOf(P.step);
  pick = isEnd(P.step) && cur < CH.length ? cur + 1 : cur;
  // never played but chapters marked done (e.g. from the German board): start at the first open one
  if (P.step === "start") pick = (CH.find((c) => !P.done[c.n]) || CH[0]).n;
  // ?ch=N from the German board picks that chapter
  const q = +new URLSearchParams(location.search).get("ch");
  if (q >= 1 && q <= CH.length) pick = q;
  const t = $("#title");
  t.innerHTML = `<div class="tin"><div><div class="tk" id="tk"></div><h1 id="th"></h1><p class="tp" id="tp"></p></div>
      ${P.name ? "" : `<div class="tnm"><label for="tn">Wie heißt du?</label><input class="in" id="tn" maxlength="30" autocomplete="off" placeholder="Vorname"></div>`}
      <div class="trail" id="tch"></div>
      <div id="tlv"></div>
      <div class="tgo"><button class="btn pri" id="tgo" disabled><i class="ti ti-player-play"></i> <span id="tgoT">Lade Berlin …</span></button><span class="key lvd" style="margin:0">${W.isTouch ? "" : "W A S D gehen, Maus schauen, E benutzen"}</span></div>
      <div class="tft"><span id="tsync"></span><span><i class="ti ${hasKey() ? "ti-sparkles" : "ti-script"}"></i> ${hasKey() ? "Figuren sprechen frei (Gemini)" : "Figuren nach Skript"}</span></div></div>`;
  levelPicker($("#tlv"));
  drawTitle();
  renderSync();
  return t;
}
function wireGo() {
  if (!worldReady) return;
  $("#tgo").disabled = false;
  $("#tgoT").textContent = goLabel();
  $("#tgo").onclick = start;
}
function drawTitle() {
  const C = CH[pick - 1], cur = chapterOf(P.step);
  $("#tk").textContent = `Kapitel ${C.n}, Niveau ${C.level}`;
  $("#th").textContent = C.title;
  $("#tp").textContent = C.sub;
  $("#tch").innerHTML = CH.map((c) => {
    const [a, m] = chStars(c.n), done = P.done[c.n];
    return `<button class="tch ${c.n === pick ? "on" : ""} ${done ? "done" : ""}" data-ch="${c.n}" aria-pressed="${c.n === pick}"><span class="n">${done && c.n !== pick ? `<i class="ti ti-check"></i>` : c.n}</span><span class="tx"><b>${c.title}</b><small>${c.level}${m ? ` · <span class="st">${a}/${m} Sterne</span>` : ""}</small></span></button>`;
  }).join("");
  $("#tch").querySelectorAll("[data-ch]").forEach((x) => (x.onclick = () => { pick = +x.dataset.ch; drawTitle(); }));
  const t = $("#tgoT");
  if (t && !$("#tgo").disabled) t.textContent = goLabel();
}
const goLabel = () => {
  const cur = chapterOf(P.step);
  if (pick === cur && !isEnd(P.step)) return P.step === "start" ? "Spiel starten" : "Weiterspielen";
  return P.done[pick] ? `Kapitel ${pick} nochmal spielen` : `Kapitel ${pick} starten`;
};
async function start() {
  const n = $("#tn")?.value.trim();
  if (n) { P.name = n; save(); }
  if (!P.name) { P.name = "Alex"; save(); }
  $("#title").classList.add("hidden");
  $("#hud").classList.remove("hidden");
  drawXp();
  badge();
  W.player.frozen = false;
  W.lockMouse();
  if (location.search) history.replaceState(null, "", location.pathname);
  B.rest();
  if (B.roundDue()) await B.startRound(); // a new day starts with the memory round
  const cur = chapterOf(P.step);
  if (pick !== cur || isEnd(P.step) || P.step === "start") { await startChapter(pick); $("#c").focus(); return; }
  if (P.step === "start") { P.step = "msg"; save(); setTimeout(() => receive("welcome"), 900); }
  const a = areaForStep();
  if (a === "ride") return ride();
  if (a !== W.currentArea()) await fadeTo(() => go(a));
  const hello = CH[cur - 1].start?.[2] || "welcome"; // page was closed before the first message arrived
  if (P.step === CH[cur - 1].steps.find((x) => x !== "start") && !P.msgs.includes(hello)) setTimeout(() => receive(hello), 900);
  renderGoal();
  $("#c").focus();
}
async function boot() {
  setLevel(level());
  W.initWorld($("#c"));
  W.player.frozen = true;
  setupControls();
  await loadEnvKey();
  initCloud();
  const t = showTitle();
  try {
    await go("station");
  } catch (e) {
    console.error(e);
    $("#tgoT").textContent = "Fehler beim Laden. Seite neu laden.";
    return;
  }
  worldReady = true;
  wireGo();
  t.addEventListener("keydown", (e) => { if (e.key === "Enter" && !$("#tgo").disabled && e.target.id !== "tgo") start(); });
}
// shared with ch2.js / ch3.js
export { test, badge, WORDS, chapterOf, objective, gemini, hasKey, talkStars, track, subtitle, level, badgePop, phoneProg, P, save, openPanel, closePanel, mc, talk, say, toast, sfx, gain, addWords, starHtml, fadeTo, go, renderGoal, wait, pref, nm, chapterEnd, startChapter, receive, orderPuzzle, cloze, openPhone, down };
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__berlin = { get P() { return P; }, save, W, CH, MODS, go, renderGoal, startChapter, closePanel, openPhone, B, objective, testMode(noGate = false) { test.fast = true; test.noGate = noGate; envKey = ""; } };
boot();
