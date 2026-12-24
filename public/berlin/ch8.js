// Chapter 8 "Jetzt hilfst du": learning by teaching. Karim follows you to four places you already know.
import * as W from "./world.js";
import * as S from "./story8.js";
import * as B from "./brain.js";
import { $, esc } from "../engine/util.js";
import { P, save, openPanel, closePanel, mc, talk, talkStars, say, toast, sfx, gain, addWords, starHtml, fadeTo, go, renderGoal, pref, nm, track, chapterEnd, orderPuzzle, down } from "./main.js";
import { typeIt } from "./puzzles.js";

export const STEPS = ["c8_msg", "c8_station", "c8_spati", "c8_amt", "c8_home", "c8_done"];
const on = () => STEPS.includes(P.step);
const AREA = { c8_msg: "station", c8_station: "station", c8_spati: "spati", c8_amt: "amt", c8_home: "flat", c8_done: "flat" };

export const LABEL = { karim: ["Mit Karim sprechen", "Talk to Karim"], can: ["Can", "Can"], flat_door: ["Tür", "Door"] };
export const areaFor = (step) => AREA[step];
export function enabled(id) { if (id === "karim") return on() && P.step !== "c8_msg"; return on() ? id === "can" : undefined; }
export function sync() { W.guest(on() && P.step !== "c8_msg" && !B.round.on ? AREA[P.step] : null); }
export function objective() {
  const go = (de, en) => ({ de, en, area: AREA[P.step], target: "karim" });
  switch (P.step) {
    case "c8_msg": return { de: "Lies Karims Nachricht auf deinem Handy.", en: "Read Karim's message on your phone (top right)." };
    case "c8_station": return go("Karim steht am Automaten. Erklär ihm, wie das hier geht.", "Karim is at the ticket machine. Explain to him how things work here.");
    case "c8_spati": return go("Hilf Karim im Späti: Er braucht eine SIM-Karte.", "Help Karim at the Späti: he needs a SIM card.");
    case "c8_amt": return go("Hilf Karim im Bürgeramt mit den schweren Wörtern.", "Help Karim with the difficult words at the citizens' office.");
    case "c8_home": return go("Zu Hause: Karim möchte dich prüfen.", "Back home: Karim wants to test you.");
    default: return { de: "Kapitel 8 geschafft!", en: "Chapter 8 complete!" };
  }
}

const who = () => W.areaObj(AREA[P.step])?.karim;
const box = (root) => { const d = document.createElement("div"); d.style.marginTop = "14px"; root.appendChild(d); return d; };
// A docked talk panel: bubbles on top, the current task below.
function scene(icon, title, sub, obj) {
  const b = openPanel({ icon, title, sub, color: "s", dock: true, closable: false }); W.focusOn(obj || who());
  b.innerHTML = `<div data-l></div><div data-q></div>`;
  const q = $("[data-q]", b);
  const bub = async (L, o = obj || who(), name = "") => {
    $("[data-l]", b).innerHTML = `<div class="bub npc" style="max-width:100%">${name ? `<b>${name}:</b> ` : ""}${esc(nm(L.de))}<button class="rep" aria-label="Nochmal"><i class="ti ti-volume"></i></button>${L.en ? `<div class="en">${esc(nm(L.en))}</div>` : ""}</div>`;
    $(".rep", b).onclick = () => say(nm(L.de));
    W.focusOn(o); W.setTalking(o, true); await say(nm(L.de)); W.setTalking(o, false);
  };
  return { b, q, bub, clear: () => (q.innerHTML = "") };
}
function done(q, step, wrong, xp, key, next, label, fn) {
  P.stars[P.step] = Math.max(1, 3 - Math.floor(wrong / 2)); const star = P.stars[P.step];
  P.step = step; save(); gain(xp); addWords(key); sfx.win();
  q.innerHTML = `${starHtml(star)}<button class="btn pri big" data-go style="margin-top:12px">${label}</button>`; down();
  $("[data-go]", q).onclick = async () => { closePanel(); if (next) { await fadeTo(() => go(next)); } fn?.(); };
}

// Find the wrong word, then write it correctly.
function fixIt(root, it) {
  return new Promise((resolve) => {
    const b = box(root); let wrong = 0;
    b.innerHTML = `<div class="q">Welches Wort ist falsch?</div>${pref.en ? `<div class="en">${esc(it.en)}</div>` : ""}<div class="toks">${it.tokens.map((t, i) => `<button data-i="${i}">${esc(t)}</button>`).join("")}</div><div data-f></div>`;
    down();
    b.querySelectorAll("[data-i]").forEach((x) => (x.onclick = async () => {
      if (!it.bad.includes(+x.dataset.i)) { wrong++; sfx.bad(); x.disabled = true; x.style.opacity = 0.45; $("[data-f]", b).innerHTML = `<div class="fb warn">„${esc(x.textContent)}“ ist richtig. Such weiter.</div>`; down(); return; }
      sfx.coin(); b.querySelectorAll("[data-i]").forEach((y) => { y.disabled = true; y.style.opacity = 1; y.classList.toggle("hit", it.bad.includes(+y.dataset.i)); });
      $("[data-f]", b).innerHTML = "";
      wrong += await typeIt(b, { q: "Gefunden! Wie ist es richtig?", answers: it.fix, why: it.why, placeholder: "Nur der falsche Teil …", min: 99 });
      b.innerHTML = `<div class="fb good"><b>${esc(it.show)}</b><br>${it.why}</div><button class="btn pri big" data-w style="margin-top:12px">Weiter</button>`; say(it.show); down();
      $("[data-w]", b).onclick = () => resolve(wrong);
    }));
  });
}

async function station() {
  const ok = await talk(S.KARIM, who()); if (!ok) return;
  let w = 3 - talkStars();
  const s = scene("ti-messages", "Karim erklärt", "Hör zu und verbessere ihn");
  await s.bub(S.FIX.hello);
  for (const it of S.FIX.items) {
    const line = { de: it.tokens.join(" ") };
    s.clear(); await s.bub(line); w += await fixIt(s.q, it);
  }
  done(s.q, "c8_spati", w, 30, "c8_station", "spati", "Mit der U-Bahn nach Kreuzberg", () => toast("Can kennt dich schon. Karim noch nicht.", "good"));
}

async function shop() {
  const M = S.MEDIATE, can = () => W.areaObj("spati").can, s = scene("ti-language", "Du übersetzt", "Can spricht schnell, Karim versteht nichts"); let w = 0;
  await s.bub(M.hello);
  for (const it of M.items) {
    s.clear();
    const hear = async () => { W.focusOn(can()); W.setTalking(can(), true); await say(it.say); W.setTalking(can(), false); };
    $("[data-l]", s.b).innerHTML = `<div class="bub npc" style="max-width:100%"><b>Can:</b> <span data-x class="mut">Nur hören. Der Text kommt danach.</span><button class="rep" aria-label="Nochmal"><i class="ti ti-volume"></i></button></div>`;
    $(".rep", s.b).onclick = hear; hear();
    w += await mc(s.q, it); $("[data-x]", s.b).className = ""; $("[data-x]", s.b).textContent = it.say;
    s.clear(); W.focusOn(who()); w += await orderPuzzle(s.q, it.s, M);
  }
  s.clear(); await s.bub(M.back); w += await orderPuzzle(s.q, M.ask, M);
  s.clear(); await s.bub({ de: M.yes, en: M.yesEn }, can(), "Can");
  done(s.q, "c8_amt", w, 35, "c8_spati", "amt", "Weiter zum Bürgeramt");
}

async function office() {
  const D = S.DEFINE, s = scene("ti-help-hexagon", "Karim fragt", "Welches Wort sucht er?"); let w = 0;
  await s.bub(D.hello);
  for (const it of D.items) { s.clear(); say(it.q); w += await typeIt(s.q, { ...it, placeholder: "Das Wort auf Deutsch …" }); }
  s.clear(); w += await orderPuzzle(s.q, D.steps, D.stepsRule);
  done(s.q, "c8_home", w, 35, "c8_amt", "flat", "Endlich nach Hause");
}

async function home() {
  const H = S.HOME;
  if (Object.keys(P.words).length < 10) ["message", "ticket", "c2_msg", "c4_msg"].forEach(addWords);
  let s = scene("ti-school", "Karim ist der Lehrer", "Alles gemischt"); await s.bub(H.hello);
  const ids = Object.keys(P.cards).filter((id) => P.words[id] && !id.startsWith("o-")).sort((a, b) => (P.cards[b].lapses || 0) - (P.cards[a].lapses || 0) || P.cards[a].box - P.cards[b].box || Math.random() - 0.5).slice(0, 8);
  const r = await B.askAll(s.q, ids.map((w) => ({ w })));
  s.clear(); await s.bub(H.ask);
  s.q.innerHTML = `<div class="paper">${H.text}${pref.en ? `<div class="en">${H.textEn}</div>` : ""}</div>`; const q = box(s.q); let w = 0;
  for (const x of H.qs) w += await mc(q, x);
  s.clear(); w += await orderPuzzle(s.q, H.advice, H);
  s.clear(); await s.bub(H.thanks);
  done(s.q, "c8_done", w + (r.n - r.ok) / 2, 50, "c8_home", null, "Tag beenden", () => chapterEnd(8));
}

export const USE = {
  karim() { return ({ c8_station: station, c8_spati: shop, c8_amt: office, c8_home: home })[P.step]?.() ?? toast("Karim: „Danke für alles! Morgen zeige ICH dir die Stadt.“"); },
  can() { toast("Can: „Dein Cousin? Willkommen in Kreuzberg!“"); },
};
