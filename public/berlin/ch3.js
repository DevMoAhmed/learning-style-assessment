// Chapter 3 "Erster Arbeitstag": flow, panels and puzzles. Uses the shared helpers from main.js.
import * as W from "./world.js";
import * as S3 from "./story3.js";
import { $, esc, shuffle } from "../engine/util.js";
import { P, save, openPanel, closePanel, mc, talk, say, toast, sfx, gain, addWords, starHtml, fadeTo, renderGoal, wait, pref, nm, chapterEnd, receive } from "./main.js";

export const STEPS = ["c3_msg", "c3_reception", "c3_lena", "c3_desk", "c3_coffee", "c3_meeting", "c3_done"];
const st = () => (P.c3 ||= {});
const after = (s) => STEPS.indexOf(P.step) > STEPS.indexOf(s);

export const LABEL = {
  reception: ["Zum Empfang", "Reception"], lena: ["Mit Lena sprechen", "Talk to Lena"], desk: ["Laptop öffnen", "Open your laptop"],
  murat: ["Mit Murat sprechen", "Talk to Murat"], coffee: ["Kaffeemaschine", "Coffee machine"], meeting: ["Zum Stand-up", "Join the stand-up"],
};
export const areaFor = () => "office";
export function enabled() { return undefined; }
export function sync() { if (STEPS.includes(P.step)) W.officeStage(["c3_meeting", "c3_done"].includes(P.step) ? "meeting" : "start"); }

export function objective() {
  switch (P.step) {
    case "c3_msg": return { de: "Lies die Nachricht auf deinem Handy.", en: "Read the message on your phone (top right)." };
    case "c3_reception": return { de: "Geh zum Empfang und melde dich.", en: "Go to reception and check in.", area: "office", target: "reception" };
    case "c3_lena": return { de: "Geradeaus, dann links: Lena wartet.", en: "Straight ahead, then left: Lena is waiting.", area: "office", target: "lena" };
    case "c3_desk": return { de: "Öffne deinen Laptop und lies die E-Mail.", en: "Open your laptop and read the e-mail.", area: "office", target: "desk" };
    case "c3_coffee": return st().ordered
      ? { de: "Mach Murat einen Cappuccino ohne Zucker.", en: "Make Murat a cappuccino without sugar.", area: "office", target: "coffee" }
      : { de: "Geh in die Küche: Murat wartet.", en: "Go to the kitchen: Murat is waiting.", area: "office", target: "murat" };
    case "c3_meeting": return { de: "Zum Stand-up in den Raum „Spree“.", en: "Go to the stand-up in room 'Spree'.", area: "office", target: "meeting" };
    case "c3_done": return { de: "Kapitel 3 geschafft!", en: "Chapter 3 complete!" };
    default: return { de: "", en: "" };
  }
}

const npc = (k) => W.areaObj("office")[k];
function line(who, k, de) { W.setTalking(npc(k), true); say(nm(de)).then(() => W.setTalking(npc(k), false)); toast(`${who}: „${nm(de)}“`); }

async function reception() {
  if (P.step === "c3_msg") return toast("Lies zuerst deine Nachricht (Handy oben rechts).");
  if (P.step !== "c3_reception") return line("Frau Brandt", "brandt", "Einen schönen ersten Tag!");
  const ok = await talk(S3.BRANDT, npc("brandt"));
  if (!ok) return;
  P.stars.c3_reception = 3; P.step = "c3_lena"; save(); gain(20); addWords("c3_reception");
  toast("+ Mitarbeiterausweis", "good"); renderGoal();
}
async function lena() {
  if (["c3_msg", "c3_reception"].includes(P.step)) return line("Lena", "lena", "Hallo! Melde dich bitte zuerst am Empfang.");
  if (P.step === "c3_meeting") return standup();
  if (P.step !== "c3_lena") return line("Lena", "lena", P.step === "c3_desk" ? "Lies bitte zuerst die E-Mail von der IT." : "Bis gleich im Meeting!");
  const ok = await talk(S3.LENA, npc("lena"));
  if (!ok) return;
  P.stars.c3_lena = 3; P.step = "c3_desk"; save(); gain(25); addWords("c3_lena"); renderGoal();
}

async function desk() {
  if (!after("c3_lena") && P.step !== "c3_desk") return toast("Sprich zuerst mit Lena.");
  const M = S3.IT_MAIL, user = nm("{user}");
  const b = openPanel({ icon: "ti-mail", title: "Posteingang", sub: "Dein Laptop · TechCycle", color: "w", wide: true });
  b.innerHTML = `<div class="msg"><div class="mh"><span>Von: ${M.from}</span><span>Betreff: ${M.subject}</span></div><div style="line-height:1.6">${esc(nm(M.de)).replace("{user}", user)}</div><div class="en">${esc(nm(M.en))}</div></div><button class="btn" id="er"><i class="ti ti-volume"></i> Vorlesen</button><div id="eq" style="margin-top:12px"></div>`;
  $("#er").onclick = () => say(nm(M.de));
  if (P.step !== "c3_desk") return;
  let wrong = await mc($("#eq"), M.pw);
  const b2 = document.createElement("div"); b2.style.marginTop = "12px"; $("#eq").appendChild(b2);
  wrong += await mc(b2, M.room);
  const C = S3.CALENDAR;
  $("#eq").insertAdjacentHTML("beforeend", `<div class="q" style="margin-top:16px"><i class="ti ti-calendar"></i> Dein Kalender heute</div><div style="border:2px solid #cbd5e1;border-radius:14px;overflow:hidden;margin-top:6px">${C.rows.map(([t, w, r], i) => `<div style="display:grid;grid-template-columns:64px 1fr auto;gap:10px;padding:8px 12px;border-top:${i ? "1px solid #e2e8f0" : "0"}"><b>${t}</b><span>${w}</span><span style="color:#64748b">${r}</span></div>`).join("")}</div><div id="cq" style="margin-top:12px"></div>`);
  wrong += await mc($("#cq"), C.q);
  P.stars.c3_desk = Math.max(1, 3 - wrong); P.step = "c3_coffee"; save(); gain(20); addWords("c3_desk");
  $("#cq").insertAdjacentHTML("beforeend", `${starHtml(P.stars.c3_desk)}<button class="btn pri big" id="dgo2" style="margin-top:10px">Laptop zuklappen</button>`);
  $("#dgo2").onclick = () => { closePanel(); setTimeout(() => receive("c3_murat"), 700); };
}

async function murat() {
  if (P.step === "c3_meeting") return standup();
  if (P.step !== "c3_coffee") return line("Murat", "murat", after("c3_coffee") ? "Danke für den Kaffee!" : "Hey! Willkommen im Team!");
  if (st().ordered) return line("Murat", "murat", "Cappuccino, ohne Zucker. Danke!");
  const ok = await talk(S3.MURAT, npc("murat"));
  if (!ok) return;
  st().ordered = true; save(); addWords("c3_coffee"); renderGoal();
}
async function coffee() {
  if (P.step !== "c3_coffee" || !st().ordered) return toast(P.step === "c3_coffee" ? "Sprich zuerst mit Murat." : "Die Kaffeemaschine. Lecker!");
  const K = S3.COFFEE;
  const b = openPanel({ icon: "ti-coffee", title: "Kaffeemaschine", sub: "Für Murat", color: "m" });
  let d = -1, s = -1, wrong = 0;
  const draw = () => {
    b.innerHTML = `<div class="tm"><h3>Getränk wählen</h3><div class="tb">${K.drinks.map((x, i) => `<button data-d="${i}" class="${i === d ? "on" : ""}" style="${i === d ? "outline:3px solid #fbbf24" : ""}">${x}</button>`).join("")}</div>
      <h3 style="margin-top:14px">Zucker</h3><div class="tb">${K.sugar.map((x, i) => `<button data-s="${i}" style="${i === s ? "outline:3px solid #fbbf24" : ""}">${x}</button>`).join("")}</div></div>
      <button class="btn pri big" id="kgo" style="margin-top:12px"><i class="ti ti-player-play"></i> Start</button><div id="kf"></div>`;
    b.querySelectorAll("[data-d]").forEach((x) => (x.onclick = () => { d = +x.dataset.d; say(K.drinks[d]); draw(); }));
    b.querySelectorAll("[data-s]").forEach((x) => (x.onclick = () => { s = +x.dataset.s; say(K.sugar[s]); draw(); }));
    $("#kgo").onclick = async () => {
      if (d < 0 || s < 0) { $("#kf").innerHTML = `<div class="fb warn">Wähl ein Getränk und den Zucker.</div>`; return; }
      if (d !== K.drink || s !== K.sug) { wrong++; sfx.bad(); $("#kf").innerHTML = `<div class="fb warn">${d !== K.drink ? K.whyDrink : K.whySugar}</div>`; return; }
      sfx.good(); $("#kgo").disabled = true;
      $("#kf").innerHTML = `<div class="fb tip"><i class="ti ti-loader-2"></i> Die Maschine macht: Cappuccino, ohne Zucker …</div>`;
      await wait(1600);
      P.stars.c3_coffee = Math.max(1, 3 - wrong); P.step = "c3_meeting"; save(); gain(15);
      closePanel();
      await fadeTo(async () => { W.officeStage("meeting"); renderGoal(); });
      line("Murat", "murat", "Perfekt, danke! Komm, das Stand-up fängt an.");
    };
  };
  draw();
}

// Word order: build the sentence from tiles (verb in position 2).
function orderPuzzle(root, s) {
  return new Promise((resolve) => {
    let pool = shuffle([...s.tiles]);
    if (pool.join(" ") === s.tiles.join(" ")) pool = [...pool.slice(1), pool[0]];
    const built = []; let wrong = 0;
    const box = document.createElement("div"); box.style.marginTop = "14px"; root.appendChild(box);
    const draw = () => {
      box.innerHTML = `<div class="q">Bau den Satz</div>${pref.en ? `<div class="en">${s.en}</div>` : ""}
        <div style="min-height:52px;border:2px dashed #cbd5e1;border-radius:14px;padding:8px;margin-top:8px;display:flex;flex-wrap:wrap;gap:8px">${built.map((t, i) => `<button class="chip" data-b="${i}">${esc(t)}</button>`).join("") || `<span class="en" style="margin:6px">Tipp die Wörter in der richtigen Reihenfolge.</span>`}</div>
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
          setTimeout(() => resolve(wrong), 900);
        } else { wrong++; sfx.bad(); fb.innerHTML = `<div class="fb warn">${S3.STANDUP.rule}${pref.en ? `<div class="en">${S3.STANDUP.ruleEn}</div>` : ""}</div>`; }
      };
    };
    draw();
  });
}
async function standup() {
  if (P.step !== "c3_meeting") return toast(after("c3_meeting") ? "Das Stand-up ist vorbei. Feierabend!" : "Das Stand-up ist um 10 Uhr.");
  const U = S3.STANDUP;
  const b = openPanel({ icon: "ti-users", title: "Daily Stand-up", sub: "Raum Spree · 10:00", color: "i", wide: true, closable: false });
  b.innerHTML = `<div class="log" id="slog" style="max-height:none"></div><div id="sq"></div>`;
  const bub = async (L, k) => {
    $("#slog").insertAdjacentHTML("beforeend", `<div class="bub npc"><b>${L.who}:</b> ${esc(nm(L.de))}<button class="rep" aria-label="Nochmal"><i class="ti ti-volume"></i></button>${pref.en ? `<div class="en">${esc(nm(L.en))}</div>` : ""}</div>`);
    $("#slog").lastElementChild.querySelector(".rep").onclick = () => say(nm(L.de));
    W.setTalking(npc(k), true); await say(nm(L.de)); W.setTalking(npc(k), false);
  };
  await bub(U.intro, "lena");
  await bub(U.murat, "murat");
  let wrong = await mc($("#sq"), U.q);
  await bub(U.turn, "lena");
  $("#sq").innerHTML = `<div class="fb tip"><i class="ti ti-bulb"></i> ${U.rule}${pref.en ? `<div class="en">${U.ruleEn}</div>` : ""}</div>`;
  for (const s of U.sentences) wrong += await orderPuzzle($("#sq"), s);
  $("#sq").innerHTML = "";
  await bub(U.end, "lena");
  P.stars.c3_meeting = Math.max(1, 3 - Math.floor(wrong / 2)); P.step = "c3_done"; save(); gain(30); addWords("c3_meeting");
  $("#sq").innerHTML = `${starHtml(P.stars.c3_meeting)}<button class="btn pri big" id="sgo3" style="margin-top:10px">Feierabend!</button>`;
  $("#sgo3").onclick = () => { closePanel(); chapterEnd(3); };
}

export const USE = { reception, lena, desk, murat, coffee, meeting: standup };
