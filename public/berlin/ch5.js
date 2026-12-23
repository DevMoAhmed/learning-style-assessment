// Chapter 5 "Der Kunde": flow, panels and puzzles in the TechCycle office. Uses the shared helpers from main.js.
import * as W from "./world.js";
import * as S5 from "./story5.js";
import { $, esc } from "../engine/util.js";
import { P, save, openPanel, closePanel, mc, talk, talkStars, say, toast, sfx, gain, addWords, starHtml, fadeTo, renderGoal, wait, pref, nm, chapterEnd, orderPuzzle, cloze, down } from "./main.js";

export const STEPS = ["c5_msg", "c5_call", "c5_mail", "c5_chart", "c5_murat", "c5_present", "c5_done"];
const after = (s) => STEPS.indexOf(P.step) > STEPS.indexOf(s);

export const LABEL = {
  whiteboard: ["Präsentation vorbereiten", "Prepare the presentation"], meeting: ["Zum Kundenmeeting", "Join the client meeting"],
  desk: ["Laptop öffnen", "Open your laptop"], reception: ["Frau Brandt", "Frau Brandt"],
};
export function label(id) { if (id === "desk" && P.step === "c5_call") return ["Telefon abnehmen", "Answer the phone"]; }
export const areaFor = () => "office";
export function enabled(id) {
  if (id === "whiteboard") return STEPS.includes(P.step);
  if (id === "coffee") return STEPS.includes(P.step) ? false : undefined;
  return undefined;
}
let ringT = 0;
export function sync() {
  if (!STEPS.includes(P.step)) return;
  W.officeStage(["c5_present", "c5_done"].includes(P.step) ? "client" : "start");
  if (P.step === "c5_call" && !ringT) {
    toast("Dein Telefon klingelt! (Schreibtisch)");
    ringT = setInterval(() => {
      if (P.step !== "c5_call") { clearInterval(ringT); ringT = 0; return; }
      if (document.querySelector("#sheet.hidden") && document.querySelector("#title.hidden")) sfx.ring();
    }, 2600);
  }
}

export function objective() {
  switch (P.step) {
    case "c5_msg": return { de: "Lies die Nachricht auf deinem Handy.", en: "Read the message on your phone (top right)." };
    case "c5_call": return { de: "Dein Telefon klingelt: Geh an deinen Schreibtisch.", en: "Your phone is ringing: go to your desk.", area: "office", target: "desk" };
    case "c5_mail": return { de: "Schreib Herrn Albrecht eine Bestätigung (Laptop).", en: "Write Herr Albrecht a confirmation (laptop).", area: "office", target: "desk" };
    case "c5_chart": return { de: "Bereite die Präsentation vor: Whiteboard (links).", en: "Prepare the presentation: whiteboard (left wall).", area: "office", target: "whiteboard" };
    case "c5_murat": return { de: "13:45. Kurze Pause: Murat ist in der Küche.", en: "13:45. Short break: Murat is in the kitchen.", area: "office", target: "murat" };
    case "c5_present": return { de: "14:30: Der Kunde ist da! Raum „Spree“.", en: "14:30: the client is here! Room 'Spree'.", area: "office", target: "meeting" };
    case "c5_done": return { de: "Kapitel 5 geschafft!", en: "Chapter 5 complete!" };
    default: return { de: "", en: "" };
  }
}

const npc = (k) => W.areaObj("office")[k];
function line(who, k, de) { W.setTalking(npc(k), true); say(nm(de)).then(() => W.setTalking(npc(k), false)); toast(`${who}: „${nm(de)}“`); }

// ---------- phone call (listening first: the text is blurred) ----------
async function desk() {
  if (P.step === "c5_msg") return toast("Lies zuerst Lenas Nachricht (Handy oben rechts).");
  if (P.step === "c5_call") return call();
  if (P.step === "c5_mail") return mail();
  toast("Dein Laptop. Die E-Mail an Herrn Albrecht ist schon raus.");
}
async function call() {
  const b = openPanel({ icon: "ti-phone-call", title: "Telefon", sub: "+49 30 … · Grünwerk GmbH", color: "g" });
  sfx.good();
  let wrong = await mc(b, { ...S5.ANSWER, opts: S5.ANSWER.opts.map(nm), why: Object.fromEntries(Object.entries(S5.ANSWER.why).map(([k, v]) => [k, nm(v)])) });
  say(nm(S5.ANSWER.opts[S5.ANSWER.a]));
  await wait(900);
  const ok = await talk(S5.CALL, null);
  if (!ok) return;
  const n = openPanel({ icon: "ti-notes", title: "Deine Notizen", sub: "Was hat Herr Albrecht gesagt?", color: "w", closable: false });
  n.innerHTML = `<div class="mut">Ohne Text: Was weißt du noch?</div><div id="nq"></div>`;
  for (const q of S5.NOTES) { const box = document.createElement("div"); box.style.marginTop = "12px"; $("#nq").appendChild(box); wrong += await mc(box, q); }
  P.stars.c5_call = Math.max(1, 3 - wrong); P.step = "c5_mail"; save(); gain(25); addWords("c5_call");
  $("#nq").insertAdjacentHTML("beforeend", `<div class="ticket" style="margin-top:12px"><b>Notiz</b> · Grünwerk · <b>14:30 Uhr</b> (halb drei) · 2 Personen · Raum Spree</div>${starHtml(P.stars.c5_call)}<button class="btn pri big" id="ngo5" style="margin-top:10px">Jetzt die E-Mail schreiben</button>`);
  $("#ngo5").onclick = () => { closePanel(); setTimeout(mail, 200); };
}
async function mail() {
  const M = S5.MAIL;
  const b = openPanel({ icon: "ti-mail", title: "Neue E-Mail", sub: `An: ${M.to}`, color: "w", wide: true });
  b.innerHTML = `<div class="mut">Betreff: <b>${M.subject}</b>. Formell schreiben: Herr Albrecht ist ein Kunde (Sie).</div><div id="mc5"></div>`;
  const wrong = await cloze($("#mc5"), M.parts);
  P.stars.c5_mail = Math.max(1, 3 - wrong); P.step = "c5_chart"; save(); gain(20); addWords("c5_mail");
  $("#mc5").insertAdjacentHTML("beforeend", `${starHtml(P.stars.c5_mail)}<div class="fb tip"><i class="ti ti-presentation"></i> Jetzt die Präsentation vorbereiten: Whiteboard an der linken Wand.</div><button class="btn pri big" id="mgo5" style="margin-top:10px">Weiter</button>`);
  $("#mgo5").onclick = closePanel;
}

// ---------- chart ----------
export function chartSvg() {
  const C = S5.CHART, max = 2000, w = 520, h = 250, bw = 52, gap = 28, x0 = 54, y0 = 210;
  const y = (v) => y0 - (v / max) * 170;
  const grid = [0, 500, 1000, 1500, 2000].map((v) => `<line x1="${x0 - 6}" x2="${w - 10}" y1="${y(v)}" y2="${y(v)}" stroke="#e2e8f0"/><text x="${x0 - 10}" y="${y(v) + 4}" font-size="11" text-anchor="end" fill="#64748b">${v.toLocaleString("de-DE")}</text>`).join("");
  const bars = C.vals.map((v, i) => { const x = x0 + 10 + i * (bw + gap); return `<rect x="${x}" y="${y(v)}" width="${bw}" height="${y0 - y(v)}" rx="6" fill="${i === 4 ? "#0f766e" : i === 5 ? "#f59e0b" : "#6366f1"}"/><text x="${x + bw / 2}" y="${y(v) - 6}" font-size="12" font-weight="700" text-anchor="middle" fill="#1f2937">${v.toLocaleString("de-DE")}</text><text x="${x + bw / 2}" y="${y0 + 16}" font-size="12" text-anchor="middle" fill="#334155">${C.months[i]}</text>`; }).join("");
  return `<svg viewBox="0 0 ${w} ${h + 16}" style="width:100%;max-width:560px;display:block;margin:6px auto;background:#fff;border-radius:14px"><text x="${w / 2}" y="20" font-size="14" font-weight="700" text-anchor="middle" fill="#0f172a">${C.title}</text>${grid}${bars}<text x="${w - 12}" y="${h + 10}" font-size="12" text-anchor="end" fill="#0f172a">Summe: <tspan font-weight="700">${C.sum} Geräte</tspan></text></svg>`;
}
async function whiteboard() {
  const C = S5.CHART;
  if (!["c5_chart"].includes(P.step)) {
    const b = openPanel({ icon: "ti-presentation", title: "Whiteboard", sub: "Präsentation für Grünwerk", color: "i", wide: true });
    b.innerHTML = chartSvg() + `<div class="fb tip"><i class="ti ti-note"></i> ${C.note}</div>`;
    return;
  }
  const b = openPanel({ icon: "ti-presentation", title: "Präsentation vorbereiten", sub: "Verkaufszahlen · 1. Halbjahr", color: "i", wide: true });
  b.innerHTML = chartSvg() + `<div class="fb tip"><i class="ti ti-note"></i> ${C.note}</div>
    <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">${C.vocab.map(([inf, perf, arr]) => `<button class="chip" data-say="${perf}" style="display:block;text-align:center"><div style="font-size:22px">${arr}</div><b>${inf}</b><div class="en" style="margin:0">${perf}</div></button>`).join("")}</div><div id="cq5"></div>`;
  b.querySelectorAll("[data-say]").forEach((x) => (x.onclick = () => say(x.dataset.say)));
  let wrong = 0;
  for (const q of C.qs) { const box = document.createElement("div"); box.style.marginTop = "12px"; $("#cq5").appendChild(box); wrong += await mc(box, q); }
  P.stars.c5_chart = Math.max(1, 3 - wrong); P.step = "c5_murat"; save(); gain(20); addWords("c5_chart");
  $("#cq5").insertAdjacentHTML("beforeend", `${starHtml(P.stars.c5_chart)}<div class="fb tip"><i class="ti ti-coffee"></i> Gut vorbereitet! Es ist 13:45. Kurze Pause in der Küche?</div><button class="btn pri big" id="cgo5" style="margin-top:10px">Weiter</button>`);
  $("#cgo5").onclick = closePanel;
}

// ---------- Murat: small talk in the Perfekt ----------
async function murat() {
  if (P.step !== "c5_murat") return line("Murat", "murat", after("c5_murat") ? "Viel Glück! Du schaffst das!" : "Hey! Ich hab gerade viel zu tun. Bis später!");
  const ok = await talk(S5.MURAT, npc("murat"));
  if (!ok) return;
  P.stars.c5_murat = talkStars(); P.step = "c5_present"; save(); gain(20); addWords("c5_murat");
  await fadeTo(async () => { W.officeStage("client"); renderGoal(); });
  toast("14:30: Frau Lindner und Herr Albrecht sind da!", "good");
}
function lena() {
  if (P.step === "c5_present") return present();
  line("Lena", "lena", P.step === "c5_done" ? "Super Präsentation! Schönen Feierabend!" : "Du schaffst das! Um halb drei im Raum Spree.");
}

// ---------- the presentation ----------
async function present() {
  if (P.step !== "c5_present") return toast(after("c5_present") ? "Das Meeting ist vorbei. Feierabend!" : "Das Meeting ist um 14:30.");
  const U = S5.PRESENT;
  const b = openPanel({ icon: "ti-presentation", title: "Kundenmeeting", sub: "Raum Spree · Grünwerk GmbH", color: "i", wide: true, closable: false });
  b.innerHTML = chartSvg() + `<div class="log" id="plog" style="max-height:none"></div><div id="pq5"></div>`;
  const bub = async (L) => {
    $("#plog").insertAdjacentHTML("beforeend", `<div class="bub npc"><b>${L.who}:</b> ${esc(nm(L.de || L.q))}<button class="rep" aria-label="Nochmal"><i class="ti ti-volume"></i></button>${pref.en ? `<div class="en">${esc(nm(L.en))}</div>` : ""}</div>`);
    $("#plog").lastElementChild.querySelector(".rep").onclick = () => say(nm(L.de || L.q));
    down();
    W.setTalking(npc(L.k), true); await say(nm(L.de || L.q)); W.setTalking(npc(L.k), false);
  };
  await bub(U.intro);
  await bub(U.hello);
  $("#pq5").innerHTML = `<div class="fb tip"><i class="ti ti-bulb"></i> Jetzt du! ${U.rule}${pref.en ? `<div class="en">${U.ruleEn}</div>` : ""}</div>`;
  let pw = 0;
  for (const s of U.sentences) { pw += await orderPuzzle($("#pq5"), s, U); down(); }
  let wrong = Math.floor(pw / 2);
  $("#pq5").innerHTML = `<div class="fb tip"><i class="ti ti-note"></i> ${S5.CHART.note}</div>`;
  for (const q of U.qs) {
    await bub(q);
    const box = document.createElement("div"); box.style.marginTop = "10px"; $("#pq5").appendChild(box);
    wrong += await mc(box, { q: "Deine Antwort:", opts: q.opts, a: q.a, why: q.why });
    down();
  }
  $("#pq5").innerHTML = "";
  await bub(U.thanks);
  await bub(U.end);
  P.stars.c5_present = Math.max(1, 3 - wrong); P.step = "c5_done"; save(); gain(40); addWords("c5_present");
  $("#pq5").innerHTML = `${starHtml(P.stars.c5_present)}<button class="btn pri big" id="pgo5" style="margin-top:10px">Feierabend!</button>`;
  down();
  $("#pgo5").onclick = () => { closePanel(); chapterEnd(5); };
}

export const USE = {
  desk, whiteboard, murat, lena, meeting: present,
  reception() { line("Frau Brandt", "brandt", "Guten Morgen! Heute kommt Besuch von Grünwerk, oder?"); },
  coffee() { toast("Kaffee? Später. Heute ist viel zu tun!"); },
};
