// Chapter 7 "Das Angebot": ticket triage, server room, status mail, salary talk with a trust meter, party on the roof.
import * as W from "./world.js";
import * as S7 from "./story7.js";
import { $, esc, shuffle } from "../engine/util.js";
import { P, save, openPanel, closePanel, mc, talk, talkStars, say, toast, sfx, gain, addWords, starHtml, fadeTo, go, renderGoal, wait, pref, nm, level, track, chapterEnd, orderPuzzle, cloze, down } from "./main.js";
import { typeIt, sayIt, sortCards } from "./puzzles.js";

export const STEPS = ["c7_msg", "c7_alarm", "c7_server", "c7_status", "c7_args", "c7_talk", "c7_roof", "c7_done"];
const st = () => { const s = (P.c7 ||= {}); s.met ||= {}; s.srv ||= 0; return s; };
const on = () => STEPS.includes(P.step);

export const LABEL = {
  desk: ["Laptop öffnen", "Open your laptop"], whiteboard: ["Argumente vorbereiten", "Prepare your arguments"], meeting: ["Zum Jahresgespräch", "Go to your annual review"],
  fan: ["Lüftung einschalten", "Switch on the ventilation"], rackA: ["Rack A", "Rack A"], rackB: ["Rack B", "Rack B"], rackC: ["Rack C", "Rack C"], terminal: ["Terminal prüfen", "Check the terminal"],
  server_exit: ["Murat nochmal anrufen", "Call Murat again"],
  r_murat: ["Mit Murat sprechen", "Talk to Murat"], r_can: ["Mit Can sprechen", "Talk to Can"], r_schulz: ["Mit Frau Schulz sprechen", "Talk to Frau Schulz"], r_lena: ["Mit Lena anstoßen", "Raise a glass with Lena"],
};
export const areaFor = (step) => (step === "c7_server" ? "server" : ["c7_roof", "c7_done"].includes(step) ? "roof" : "office");
export function enabled(id) {
  if (!on()) return undefined;
  if (/^(rack|fan$|terminal|server_exit)/.test(id)) return P.step === "c7_server";
  if (id.startsWith("r_")) return P.step === "c7_roof" || P.step === "c7_done";
  if (id === "whiteboard") return P.step === "c7_args";
  if (id === "coffee") return false;
  return undefined;
}
export function sync() {
  if (!on()) return;
  W.officeStage(P.step === "c7_talk" ? "review" : "start");
  const i = st().srv;
  W.serverState({ fan: i > 0, cable: i > 1, racks: { A: i > 3 ? "ok" : "warn", B: i > 1 ? "ok" : "warn", C: i > 2 ? "ok" : "warn" }, online: i > 3 });
}

const PEOPLE = ["murat", "can", "schulz"];
export function objective() {
  const s = st();
  switch (P.step) {
    case "c7_msg": return { de: "Lies Lenas Nachricht auf deinem Handy.", en: "Read Lena's message on your phone (top right)." };
    case "c7_alarm": return { de: "Alarm! Dein Laptop piept: Sortier die Tickets.", en: "Alarm! Your laptop is beeping: sort the tickets.", area: "office", target: "desk" };
    case "c7_server": return { de: "Mach alles in der Reihenfolge, die Murat gesagt hat.", en: "Do everything in the order Murat told you. Call him again at the door." };
    case "c7_status": return { de: "Schreib den Kunden, was passiert ist (Laptop).", en: "Write to the clients what happened (laptop).", area: "office", target: "desk" };
    case "c7_args": return { de: "Bereite deine drei Argumente vor: Whiteboard.", en: "Prepare your three arguments: whiteboard.", area: "office", target: "whiteboard" };
    case "c7_talk": return { de: "15:00 Uhr: dein Jahresgespräch im Raum Spree.", en: "3 pm: your annual review in room Spree.", area: "office", target: "meeting" };
    case "c7_roof": {
      const n = PEOPLE.find((k) => !s.met[k]);
      return { de: n ? "Party! Sprich mit deinen Freunden." : "Lena möchte etwas sagen. Geh zu ihr!", en: n ? "Party! Talk to your friends." : "Lena wants to say something. Go to her!", area: "roof", target: "r_" + (n || "lena"),
        items: [["Murat am Grill", s.met.murat], ["Can aus dem Späti", s.met.can], ["Frau Schulz", s.met.schulz]] };
    }
    case "c7_done": return { de: "Kapitel 7 geschafft!", en: "Chapter 7 complete!" };
    default: return { de: "", en: "" };
  }
}
export function notes() {
  if (P.step === "c7_server" && level() !== "expert") return `<div class="msg"><div class="mh"><span>Murats Anleitung</span></div><div>${S7.SERVER.text}</div>${pref.en ? `<div class="en">${S7.SERVER.textEn}</div>` : ""}</div>`;
  if (["c7_talk"].includes(P.step)) return `<div class="q">Deine drei Argumente</div>${S7.ARGS.items.filter((x) => x.good).map((x) => `<div class="msg">${x.de}</div>`).join("")}`;
  return "";
}

const off = (k) => W.areaObj("office")?.[k];
const roof = (k) => W.areaObj("roof")?.[k];
function line(who, o, de) { W.setTalking(o, true); say(nm(de)).then(() => W.setTalking(o, false)); toast(`${who}: „${nm(de)}“`); }
const box = (root) => { const d = document.createElement("div"); d.style.marginTop = "12px"; root.appendChild(d); return d; };
const next = (root, id, text, fn) => { root.insertAdjacentHTML("beforeend", `<button class="btn pri big" id="${id}" style="margin-top:10px">${text}</button>`); down(); $("#" + id).onclick = fn; };

// ---------- triage + status mail at the desk ----------
async function desk() {
  if (P.step === "c7_msg") return toast("Lies zuerst Lenas Nachricht (Handy oben rechts).");
  if (P.step === "c7_alarm") return triage();
  if (P.step === "c7_status") return status();
  toast("Dein Laptop. Alles ruhig.");
}
async function triage() {
  const T = S7.TRIAGE;
  const b = openPanel({ icon: "ti-alert-triangle", title: "Acht neue Tickets", sub: "Was ist dringend?", color: "m", wide: true });
  b.innerHTML = `<div class="mut">Lies jedes Ticket genau: Bis wann muss es fertig sein?</div><div id="trq"></div>`;
  sfx.ring();
  const w = await sortCards($("#trq"), T);
  if (P.step !== "c7_alarm") return;
  P.stars.c7_alarm = Math.max(1, 3 - Math.ceil(w / 2)); P.step = "c7_server"; st().srv = 0; st().sw = 0; save(); gain(25); addWords("c7_alarm");
  $("#trq").insertAdjacentHTML("beforeend", starHtml(P.stars.c7_alarm));
  $("#trq").insertAdjacentHTML("beforeend", `<div class="fb tip"><i class="ti ti-server"></i> Der Server im Keller ist zu heiß. Murat ruft an!</div>`);
  next($("#trq"), "trgo", "Ab in den Keller", async () => { closePanel(); await fadeTo(() => go("server")); setTimeout(briefing, 500); });
}
async function status() {
  const M = S7.STATUS;
  const b = openPanel({ icon: "ti-mail", title: "E-Mail an die Kunden", sub: `An: ${M.to}`, color: "w", wide: true });
  b.innerHTML = `<div class="mut">Betreff: <b>${M.subject}</b>. Formell, klar und höflich.</div><div id="stq"></div>`;
  const w = await cloze($("#stq"), M.parts);
  if (P.step !== "c7_status") return;
  P.stars.c7_status = Math.max(1, 3 - w); P.step = "c7_args"; save(); gain(25); addWords("c7_status");
  $("#stq").insertAdjacentHTML("beforeend", `${starHtml(P.stars.c7_status)}<div class="fb tip"><i class="ti ti-presentation"></i> Noch zwei Stunden bis zum Gespräch. Bereite deine Argumente am Whiteboard vor.</div>`);
  next($("#stq"), "stgo", "Weiter", closePanel);
}

// ---------- server room ----------
// Murat's instructions. Text is hidden first on normal and expert: listen.
function briefing() {
  if (P.step !== "c7_server") return;
  const S = S7.SERVER, open = level() === "easy";
  const b = openPanel({ icon: "ti-phone-call", title: "Murat ruft an", sub: "Merk dir die Reihenfolge!", color: "m" });
  b.innerHTML = `<div class="bub npc">${S.intro}${pref.en ? `<div class="en">${S.introEn}</div>` : ""}</div>
    <div class="paper" style="margin-top:10px"><div id="brt" style="${open ? "" : "filter:blur(7px);user-select:none"}">${S.text}${pref.en ? `<div class="en on">${S.textEn}</div>` : ""}</div></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="brs"><i class="ti ti-volume"></i> Nochmal hören</button>${open || level() === "expert" ? "" : `<button class="btn" id="brv"><i class="ti ti-eye"></i> Text zeigen</button>`}</div>`;
  $("#brs").onclick = () => say(S.text);
  if ($("#brv")) $("#brv").onclick = () => { $("#brt").style.filter = "none"; $("#brv").remove(); };
  next(b, "brgo", "Verstanden, los!", closePanel);
  say(S.intro + " " + S.text);
}
async function serverDo(id) {
  if (P.step !== "c7_server") return;
  const S = S7.SERVER, s = st();
  if (S.order.indexOf(id) >= 0 && S.order.indexOf(id) < s.srv) return toast("Das hast du schon gemacht.");
  if (id !== S.order[s.srv]) {
    s.sw = (s.sw || 0) + 1; sfx.bad(); s.srv = level() === "easy" ? s.srv : 0; save(); sync();
    return toast(`Murat: „${id === "rackA" ? S.never : level() === "easy" ? "Stopp! Das kommt noch nicht. Hör noch einmal zu." : S.early}“`);
  }
  if (id === "rackB") {
    const b = openPanel({ icon: "ti-plug", title: "Rack B", sub: "Drei Kabel", color: "m" });
    const w = await mc(b, S.cable);
    if (P.step !== "c7_server" || s.srv !== 1) return;
    s.sw = (s.sw || 0) + w; closePanel();
  }
  if (id === "terminal") return terminal();
  s.srv++; sfx.good(); save(); gain(5); sync();
  toast(S.done[id], "good");
}
async function terminal() {
  const s = st(); s.srv = 4; sync(); sfx.win();
  const b = openPanel({ icon: "ti-terminal-2", title: "Terminal", sub: "Status: online", color: "ok", closable: false });
  b.innerHTML = `<div class="lcd" style="font-size:15px;line-height:1.7">Rack A: OK<br>Rack B: OK<br>Rack C: OK<br>Temperatur: 22 °C<br>Dashboard: online</div><div id="teq"></div>`;
  const w = await typeIt($("#teq"), S7.SERVER.report);
  P.stars.c7_server = Math.max(1, 3 - (s.sw || 0) - (w > 1 ? 1 : 0)); P.step = "c7_status"; save(); gain(35); addWords("c7_server");
  $("#teq").insertAdjacentHTML("beforeend", `${starHtml(P.stars.c7_server)}<div class="bub npc">Murat: „Du bist mein Held! Schreib bitte noch schnell den Kunden, was passiert ist.“</div>`);
  next($("#teq"), "tego", "Zurück ins Büro", async () => { closePanel(); await fadeTo(() => go("office")); });
}

// ---------- three good arguments ----------
async function whiteboard() {
  if (P.step !== "c7_args") return toast("Das Whiteboard. Hier planst du später.");
  const A = S7.ARGS, items = shuffle([...A.items]), pick = new Set();
  const b = openPanel({ icon: "ti-list-check", title: "Deine Argumente", sub: "Wähl die drei besten", color: "i", wide: true });
  let w = 0;
  b.innerHTML = `<div class="q">Womit überzeugst du Frau Dr. Keller?</div>${pref.en ? `<div class="en">Which three arguments will convince Dr. Keller?</div>` : ""}<div class="pick" id="apk">${items.map((x) => `<button data-id="${x.id}" aria-pressed="false">${x.de}</button>`).join("")}</div><button class="btn pri big" id="aok" style="margin-top:12px">Diese drei nehmen</button><div id="afb"></div><div id="aq"></div>`;
  await new Promise((done) => {
    b.querySelectorAll("#apk button").forEach((x) => (x.onclick = () => { const id = x.dataset.id; pick.has(id) ? pick.delete(id) : pick.add(id); x.classList.toggle("on", pick.has(id)); x.setAttribute("aria-pressed", pick.has(id)); $("#afb").innerHTML = ""; }));
    $("#aok").onclick = () => {
      if (pick.size !== 3) { $("#afb").innerHTML = `<div class="fb tip">Wähl genau drei. Jetzt sind es ${pick.size}.</div>`; return; }
      const bad = items.filter((x) => pick.has(x.id) && !x.good);
      if (bad.length) { w++; sfx.bad(); $("#afb").innerHTML = `<div class="fb warn">${bad.map((x) => `<b>„${x.de}“</b><br>${x.why}`).join("<br><br>")}</div>`; down(); return; }
      sfx.good(); track(w); b.querySelectorAll("#apk button").forEach((x) => (x.disabled = true)); $("#aok").remove();
      $("#afb").innerHTML = `<div class="fb good"><i class="ti ti-check"></i> Drei starke Argumente: Ergebnisse statt Wünsche.</div>`;
      setTimeout(done, 700);
    };
  });
  $("#aq").innerHTML = `<div class="fb tip"><i class="ti ti-bulb"></i> ${A.rule}${pref.en ? `<div class="en">${A.ruleEn}</div>` : ""}</div>`;
  for (const s of A.sentences) w += await orderPuzzle($("#aq"), s, A);
  await sayIt($("#aq"), A.say); // speaking practice: never costs stars
  if (P.step !== "c7_args") return;
  P.stars.c7_args = Math.max(1, 3 - w); P.step = "c7_talk"; save(); gain(25); addWords("c7_args");
  $("#aq").insertAdjacentHTML("beforeend", starHtml(P.stars.c7_args));
  next($("#aq"), "ago", "Bereit für das Gespräch", async () => { closePanel(); await fadeTo(async () => { W.officeStage("review"); renderGoal(); }); toast("15:00 Uhr. Frau Dr. Keller wartet im Raum Spree.", "good"); });
}

// ---------- the salary talk ----------
async function review() {
  if (P.step !== "c7_talk") return toast("Der Raum Spree ist gerade frei.");
  const T = S7.TALK, who = { keller: ["Frau Dr. Keller", off("keller")], lena: ["Lena", off("lena")] };
  let trust = T.start, w = 0;
  const b = openPanel({ icon: "ti-briefcase", title: "Dein Jahresgespräch", sub: "Raum Spree · Lena und Frau Dr. Keller", color: "g", dock: true, closable: false });
  b.innerHTML = `<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><b style="font-size:13px">Vertrauen</b><div class="meter" style="flex:1"><i id="tm" style="width:${trust}%"></i></div></div><div class="log" id="tlog"></div><div id="tq"></div>`;
  const meter = (v) => { trust = Math.max(5, Math.min(100, trust + v)); const m = $("#tm"); m.style.width = trust + "%"; m.style.background = trust < 40 ? "var(--m)" : "var(--ok)"; };
  const log = $("#tlog"), scroll = () => (log.scrollTop = log.scrollHeight);
  const bub = async (k, de, en) => {
    const [name, o] = who[k]; W.focusOn(o);
    log.insertAdjacentHTML("beforeend", `<div class="bub npc"><b>${name}:</b> ${esc(nm(de))}<button class="rep" aria-label="Nochmal"><i class="ti ti-volume"></i></button>${pref.en && en ? `<div class="en">${esc(nm(en))}</div>` : ""}</div>`);
    log.lastElementChild.querySelector(".rep").onclick = () => say(nm(de)); scroll();
    W.setTalking(o, true); await say(nm(de)); W.setTalking(o, false);
  };
  const me = (de) => { log.insertAdjacentHTML("beforeend", `<div class="bub me">${esc(de)}</div>`); scroll(); };
  // One answer per question: it counts, like in real life. The tip explains what would be better.
  const choose = (opts, k) => new Promise((res) => {
    $("#tq").innerHTML = `<div class="opts">${shuffle(opts.map((o, i) => `<button class="opt" data-i="${i}"><i class="ti ti-message"></i>${o.de}</button>`)).join("")}</div>`;
    $("#tq").querySelectorAll("[data-i]").forEach((x) => (x.onclick = async () => {
      const o = opts[+x.dataset.i]; $("#tq").innerHTML = ""; me(o.de); meter(o.v);
      const good = o.v >= 6; if (!good) w++; (good ? sfx.good : sfx.bad)(); track(good ? 0 : 1);
      await bub(k, o.re);
      if (o.why) { $("#tq").innerHTML = `<div class="fb warn">${o.why}</div>`; next($("#tq"), "tnx", "Weiter", () => { $("#tq").innerHTML = ""; res(o); }); } else res(o);
    }));
  });
  for (const r of T.rounds) { await bub(r.who, r.de, r.en); await choose(r.opts, r.who); }
  await bub("keller", T.ask.de, T.ask.en);
  const wish = await askSalary(me);
  w += wish.wrong; meter(wish.wrong ? 4 : 12);
  await bub("keller", T.ask.ok, T.ask.okEn);
  await choose(T.why.opts, "keller");
  // a better conversation = a better offer, never above what you asked for
  const f = (n) => n.toLocaleString("de-DE");
  let offer = Math.min(wish.n, 3200 + Math.round(Math.max(0, trust - 30) / 70 * 400 / 50) * 50); offer = Math.max(3250, offer);
  await bub(T.counter.who, T.counter.de.replace("{offer}", f(offer)), T.counter.en.replace("{offer}", offer.toLocaleString("en-US")));
  const c = await choose(T.counter.opts, "keller");
  const final = Math.max(offer, Math.min(wish.n, offer + (c.plus || 0)));
  await bub(T.end.who, T.end.de.replace("{final}", f(final)), T.end.en.replace("{final}", final.toLocaleString("en-US")));
  st().salary = final;
  P.stars.c7_talk = Math.max(1, 3 - Math.floor(w / 2)); P.step = "c7_roof"; save(); gain(50); addWords("c7_talk"); sfx.win();
  $("#tq").innerHTML = `<div class="ticket"><b>Neuer Vertrag</b> · ${f(final)} € im Monat · eigenes Projekt</div>${starHtml(P.stars.c7_talk)}`;
  next($("#tq"), "tgo7", "Auf die Dachterrasse", async () => { closePanel(); await fadeTo(() => go("roof")); toast("Sonnenuntergang über Berlin. Alle sind da!", "good"); });
}
function askSalary(me) {
  const A = S7.TALK.ask;
  return new Promise((resolve) => {
    let wrong = 0;
    $("#tq").innerHTML = `<div class="fb tip">${A.tip}</div><div class="say"><input class="in" id="sal" autocomplete="off" placeholder="Dein Satz …" aria-label="Dein Satz"><button class="ib pri" id="salok" aria-label="Senden"><i class="ti ti-send"></i></button></div><div id="salf"></div>`;
    $("#sal").focus({ preventScroll: true });
    const fail = (t) => { wrong++; sfx.bad(); $("#salf").innerHTML = `<div class="fb warn">${t}${wrong >= 2 ? `<br>Zum Beispiel: <b>${A.model}</b>` : ""}</div>`; };
    const check = () => {
      const t = $("#sal").value.trim(); if (!t) return;
      const n = +(/(\d[\d.\s]{2,6}\d)/.exec(t)?.[1] || "").replace(/[.\s]/g, "");
      if (!n) return fail("Nenn bitte eine Zahl.");
      if (n < A.min) return fail(A.low);
      if (n > A.max) return fail(A.high);
      if (!/(h(ä|ae)tte|w(ü|ue)rde|k(ö|oe)nnte|stelle mir|w(ä|ae)re)/i.test(t)) return fail(A.rude);
      sfx.good(); track(wrong); $("#tq").innerHTML = ""; me(t); resolve({ wrong, n });
    };
    $("#salok").onclick = check;
    $("#sal").addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
  });
}

// ---------- the roof ----------
async function meet(k, def) {
  const s = st();
  if (s.met[k]) return line(def.name, roof(k), k === "murat" ? "Iss noch etwas! Es ist genug da." : "Prost, Nachbar!");
  const ok = await talk(def, roof(k));
  if (!ok) return;
  s.met[k] = true; s.rw = (s.rw || 0) + 3 - talkStars(); save(); gain(15); renderGoal();
}
const speaker = (root, o) => async (L) => { root.insertAdjacentHTML("beforeend", `<div class="bub npc">${esc(nm(L.de))}${pref.en ? `<div class="en">${esc(nm(L.en))}</div>` : ""}</div>`); down(); W.setTalking(o, true); await say(nm(L.de)); W.setTalking(o, false); };
async function schulz() {
  const s = st(), T = S7.STORY, o = roof("schulz");
  if (s.met.schulz) return line("Frau Schulz", o, "Was für ein schöner Abend!");
  const b = openPanel({ icon: "ti-book", title: "Frau Schulz", sub: "Sie möchte deine Geschichte hören", color: "l", dock: true });
  W.focusOn(o);
  b.innerHTML = `<div id="szl"></div><div id="szq"></div>`;
  const bub = speaker($("#szl"), o);
  await bub(T.hello);
  if (!$("#szq")) return;
  const w = await orderPuzzle($("#szq"), { ...T.order, ok: [T.order.tiles.join(" ")] }, T);
  if (s.met.schulz || !$("#szl")) return;
  s.met.schulz = true; s.rw = (s.rw || 0) + Math.min(2, w); save(); gain(20);
  await bub(T.thanks);
  if ($("#szq")) next($("#szq"), "szgo", "Weiter", closePanel);
  renderGoal();
}
async function lena() {
  if (P.step !== "c7_roof") return line("Lena", P.step === "c7_done" ? roof("lena") : off("lena"), P.step === "c7_done" ? "Auf das nächste Jahr!" : "Bis 15 Uhr! Du schaffst das.");
  if (W.currentArea() !== "roof") return;
  if (PEOPLE.some((k) => !st().met[k])) return line("Lena", roof("lena"), "Schön, oder? Sprich erst mit den anderen. Ich sage später noch etwas.");
  const T = S7.TOAST, o = roof("lena");
  const b = openPanel({ icon: "ti-confetti", title: "Lena hält eine Rede", sub: "Dachterrasse · 20:15 Uhr", color: "ok", dock: true, closable: false });
  W.focusOn(o);
  b.innerHTML = `<div id="tol"></div><div id="toq"></div>`;
  const bub = speaker($("#tol"), o);
  for (const L of T.lines) await bub(L);
  let w = await mc(box($("#toq")), T.q);
  w += await orderPuzzle($("#toq"), T.sentence, T);
  await sayIt($("#toq"), T.say);
  P.stars.c7_roof = Math.max(1, 3 - Math.floor((w + (st().rw || 0)) / 2)); P.step = "c7_done"; save(); gain(50); addWords("c7_roof"); sfx.win();
  $("#toq").insertAdjacentHTML("beforeend", starHtml(P.stars.c7_roof));
  next($("#toq"), "togo", "Feiern!", () => { closePanel(); chapterEnd(7); });
}

export const USE = {
  desk, whiteboard, meeting: review,
  lena: () => (P.step === "c7_talk" ? review() : lena()),
  murat() { line("Murat", off("murat"), P.step === "c7_talk" ? "Viel Erfolg! Denk an deine drei Argumente." : "Heute Abend grille ich auf dem Dach. Komm vorbei!"); },
  reception() { line("Frau Brandt", off("brandt"), "Guten Morgen! Heute ist Ihr großer Tag, oder?"); },
  fan: () => serverDo("fan"), rackA: () => serverDo("rackA"), rackB: () => serverDo("rackB"), rackC: () => serverDo("rackC"), terminal: () => serverDo("terminal"),
  server_exit: briefing,
  r_murat: () => meet("murat", S7.R_MURAT), r_can: () => meet("can", S7.R_CAN), r_schulz: schulz, r_lena: lena,
};
