// Chapter 6 "Der verschwundene Laptop": clues, witnesses, a lie, a phone call and a search in the street at night.
import * as W from "./world.js";
import * as S6 from "./story6.js";
import { $, esc } from "../engine/util.js";
import { P, save, openPanel, closePanel, mc, talk, talkStars, say, toast, sfx, gain, addWords, starHtml, fadeTo, go, renderGoal, pref, nm, chapterEnd, orderPuzzle, cloze, down } from "./main.js";
import { contradiction } from "./puzzles.js";

export const STEPS = ["c6_msg", "c6_scene", "c6_witness", "c6_contra", "c6_call", "c6_street", "c6_swap", "c6_report", "c6_done"];
const st = () => { const s = (P.c6 ||= {}); s.clues ||= {}; s.said ||= {}; return s; };
const at = (...s) => s.includes(P.step);
const after = (s) => STEPS.indexOf(P.step) > STEPS.indexOf(s);
const night = () => STEPS.includes(P.step) && !at("c6_report", "c6_done");

export const LABEL = {
  evDesk: ["Fremden Laptop untersuchen", "Examine the strange laptop"], evLog: ["Türprotokoll lesen", "Read the door log"], whiteboard: ["Raumplan ansehen", "Look at the room plan"],
  manA: ["Mann im Anzug ansprechen", "Speak to the man in the suit"], reception: ["Frau Brandt", "Frau Brandt"], desk: ["Dein Schreibtisch", "Your desk"],
};
export function label(id) {
  if (/^man[B-D]$/.test(id)) return LABEL.manA;
  if (id === "manA" && P.step === "c6_swap") return ["Mit Herrn Albrecht sprechen", "Talk to Herr Albrecht"];
  if (id === "desk" && P.step === "c6_call") return ["Herrn Albrecht anrufen", "Call Herr Albrecht"];
}
export const areaFor = (step) => (["c6_street", "c6_swap"].includes(step) ? "street" : "office");
export function enabled(id) {
  if (!STEPS.includes(P.step)) return undefined;
  if (id === "evDesk" || id === "evLog") return night() && P.step !== "c6_msg";
  if (id === "whiteboard") return night();
  if (id === "manA") return at("c6_street", "c6_swap");
  if (/^man[B-D]$/.test(id)) return P.step === "c6_street";
  if (id === "schulz" || id === "coffee") return false;
  return undefined;
}
export function sync() {
  W.officeEvening(night()); W.streetNight(night());
  if (STEPS.includes(P.step)) W.officeStage("start");
}

export function objective() {
  const s = st(), left = (o, ks) => ks.find((k) => !o[k]);
  switch (P.step) {
    case "c6_msg": return { de: "Lies Lenas Nachricht auf deinem Handy.", en: "Read Lena's message on your phone (top right)." };
    case "c6_scene": {
      const n = left(s.clues, ["desk", "plan", "log"]);
      return { de: "Such drei Spuren im Büro.", en: "Find three clues in the office.", area: "office", target: { desk: "evDesk", plan: "whiteboard", log: "evLog" }[n],
        items: [["Lenas Schreibtisch", s.clues.desk], ["Plan am Whiteboard", s.clues.plan], ["Türprotokoll", s.clues.log]] };
    }
    case "c6_witness": {
      const n = left(s.said, ["brandt", "murat", "lena"]);
      return { de: "Frag drei Zeugen: Wer hat was gesehen?", en: "Question three witnesses: who saw what?", area: "office", target: { brandt: "reception", murat: "murat", lena: "lena" }[n],
        items: [["Frau Brandt (Empfang)", s.said.brandt], ["Murat (Küche)", s.said.murat], ["Lena", s.said.lena]] };
    }
    case "c6_contra": return { de: "Jemand lügt! Vergleich die Aussagen mit den Spuren und sprich mit Murat.", en: "Someone is lying! Compare statements and clues, then talk to Murat.", area: "office", target: "murat" };
    case "c6_call": return { de: "Ruf Herrn Albrecht an: Telefon am Schreibtisch.", en: "Call Herr Albrecht: phone at your desk.", area: "office", target: "desk" };
    case "c6_street": return { de: "Such Herrn Albrecht. Wo steht er? (Notizbuch im Handy)", en: "Find Herr Albrecht. Where is he? Your phone has your notes." };
    case "c6_swap": return { de: "Tausch die Laptops mit Herrn Albrecht.", en: "Swap the laptops with Herr Albrecht.", area: "street", target: "manA" };
    case "c6_report": return { de: "Nächster Morgen: Erzähl Lena, was passiert ist.", en: "Next morning: tell Lena what happened.", area: "office", target: "lena" };
    case "c6_done": return { de: "Kapitel 6 geschafft!", en: "Chapter 6 complete!" };
    default: return { de: "", en: "" };
  }
}

// Notebook tab in the phone: everything found so far.
export function notes() {
  if (!STEPS.includes(P.step) || P.step === "c6_msg") return "";
  const s = st(), row = (t, d) => `<div class="msg"><div class="mh"><span>${t}</span></div><div>${d}</div></div>`;
  const cl = Object.keys(S6.CLUES).filter((k) => s.clues[k]).map((k) => row(S6.CLUES[k].title, S6.CLUES[k].note)).join("");
  const sd = S6.SAID.filter((x) => s.said[x.by]).map((x) => row(x.who, x.de)).join("");
  const call = after("c6_call") ? row("Herr Albrecht (Telefon)", "Adalbertstraße, Seite von Haus Nummer 12, zwischen Pflanzkasten und Laterne. Er trägt einen Anzug.") : "";
  return call + (cl ? `<div class="q">Spuren</div>${cl}` : "") + (sd ? `<div class="q" style="margin-top:12px">Aussagen</div>${sd}` : "") || `<div class="mut">Noch keine Notizen. Such zuerst Spuren im Büro.</div>`;
}

const npc = (k) => W.areaObj("office")?.[k];
function line(who, k, de, obj) { const o = obj || npc(k); W.setTalking(o, true); say(nm(de)).then(() => W.setTalking(o, false)); toast(`${who}: „${nm(de)}“`); }
const box = (root) => { const d = document.createElement("div"); d.style.marginTop = "12px"; root.appendChild(d); return d; };

// ---------- clues ----------
async function clue(k) {
  if (P.step === "c6_msg") return toast("Lies zuerst Lenas Nachricht (Handy oben rechts).");
  const C = S6.CLUES[k], s = st(), known = s.clues[k];
  const b = openPanel({ icon: C.icon, title: C.title, sub: C.sub, color: "i" });
  b.innerHTML = (k === "desk"
    ? `<div class="paper" style="text-align:center"><div class="mut">Aufkleber auf dem Laptop</div><div style="font-size:22px;font-weight:800;margin:6px 0">Eigentum der Grünwerk GmbH</div><div>Gerät GW-204 · Abteilung Vertrieb</div></div>`
    : `<div class="paper"><table class="tbl">${C.rows.map((r) => `<tr>${r.map((c, i) => `<td>${i ? c : `<b>${c}</b>`}</td>`).join("")}</tr>`).join("")}</table></div>`) + `<div id="clq"></div>`;
  if (known) { b.insertAdjacentHTML("beforeend", `<div class="fb tip"><i class="ti ti-notes"></i> ${C.note}</div>`); return; }
  const w = await mc(box($("#clq")), C.q);
  if (!document.contains(b) || !$("#clq")) return;
  s.clues[k] = true; s.cw = (s.cw || 0) + w; save(); gain(10);
  const all = ["desk", "plan", "log"].every((x) => s.clues[x]);
  if (all && P.step === "c6_scene") { P.stars.c6_scene = Math.max(1, 3 - s.cw); P.step = "c6_witness"; save(); addWords("c6_scene"); }
  $("#clq").insertAdjacentHTML("beforeend", `<div class="fb tip"><i class="ti ti-notes"></i> Notizbuch: ${C.note}</div>${all ? starHtml(P.stars.c6_scene) : ""}<button class="btn pri big" id="clgo" style="margin-top:10px">${all ? "Jetzt die Zeugen fragen" : "Weiter suchen"}</button>`);
  down();
  $("#clgo").onclick = closePanel;
}

// ---------- witnesses ----------
async function witness(k, def) {
  const s = st();
  const ok = await talk(def, npc(k));
  if (!ok) return;
  s.said[k] = true; s.tw = (s.tw || 0) + (3 - talkStars()); gain(15);
  if (["brandt", "murat", "lena"].every((x) => s.said[x])) {
    P.stars.c6_witness = Math.max(1, 3 - Math.round(s.tw / 2)); P.step = "c6_contra"; addWords("c6_witness");
    toast("Alle Aussagen sind im Notizbuch. Aber eine stimmt nicht!", "good");
  }
  save(); renderGoal();
}
function brandt() {
  if (P.step === "c6_witness" && !st().said.brandt) return witness("brandt", S6.BRANDT);
  line("Frau Brandt", "brandt", night() ? "Fragen Sie auch die anderen. Vielleicht hat jemand etwas gesehen." : "Guten Morgen! Ich habe gehört, der Laptop ist wieder da!");
}
function murat() {
  if (P.step === "c6_witness" && !st().said.murat) return witness("murat", S6.MURAT);
  if (P.step === "c6_contra") return confront();
  line("Murat", "murat", after("c6_contra") ? "Pssst! Kein Wort über die Torte!" : "Äh … ich habe gerade gar keine Zeit!");
}
function lena() {
  if (P.step === "c6_witness" && !st().said.lena) return witness("lena", S6.LENA);
  if (P.step === "c6_report") return report();
  line("Lena", "lena", P.step === "c6_done" ? "Danke nochmal! Du bist unser Detektivbüro." : "Hast du schon etwas gefunden? Ich bin so nervös.");
}

// ---------- the lie ----------
async function confront() {
  const b = openPanel({ icon: "ti-gavel", title: "Wer sagt nicht die Wahrheit?", sub: "Vergleich Aussagen und Beweise", color: "i", wide: true });
  let wrong = await contradiction(b, { ...S6.CONTRA, said: S6.SAID, proof: S6.PROOF });
  if (!document.contains($("#card")) || P.step !== "c6_contra" || $("#sheet").classList.contains("hidden")) return;
  const n = openPanel({ icon: "ti-message-circle", title: "Murat", sub: "Er gibt es zu …", color: "m", closable: false, dock: true });
  W.focusOn(npc("murat"));
  n.innerHTML = `<div id="cfl"></div><div id="cfq"></div>`;
  for (const L of S6.CONFESS.lines) {
    $("#cfl").insertAdjacentHTML("beforeend", `<div class="bub npc">${L.de}${pref.en ? `<div class="en">${L.en}</div>` : ""}</div>`); down();
    W.setTalking(npc("murat"), true); await say(L.de); W.setTalking(npc("murat"), false);
  }
  wrong += await mc(box($("#cfq")), S6.CONFESS.q);
  $("#cfq").insertAdjacentHTML("beforeend", `<div class="fb tip"><i class="ti ti-bulb"></i> Also war es nicht Murat. Aber wer hatte einen Laptop unter dem Arm?</div>`);
  wrong += await orderPuzzle($("#cfq"), S6.CONFESS.solve, S6.CONFESS);
  P.stars.c6_contra = Math.max(1, 3 - wrong); P.step = "c6_call"; save(); gain(30); addWords("c6_contra");
  $("#cfq").insertAdjacentHTML("beforeend", `${starHtml(P.stars.c6_contra)}<button class="btn pri big" id="cfgo" style="margin-top:10px">Herrn Albrecht anrufen</button>`);
  down();
  $("#cfgo").onclick = closePanel;
}

// ---------- the call ----------
async function desk() {
  if (P.step !== "c6_call") return toast(night() ? "Dein Schreibtisch. Zuerst brauchst du mehr Informationen." : "Dein Laptop. Zum Glück ist er noch da!");
  sfx.ring();
  const ok = await talk(S6.CALL, null);
  if (!ok) return;
  let w = 3 - talkStars();
  const n = openPanel({ icon: "ti-notes", title: "Deine Notizen", sub: "Wo steht Herr Albrecht?", color: "w", closable: false });
  n.innerHTML = `<div id="cnq"></div>`;
  for (const q of S6.NOTES) w += await mc(box($("#cnq")), q);
  P.stars.c6_call = Math.max(1, 3 - w); P.step = "c6_street"; st().miss = 0; save(); gain(25); addWords("c6_call");
  $("#cnq").insertAdjacentHTML("beforeend", `${starHtml(P.stars.c6_call)}<button class="btn pri big" id="cngo" style="margin-top:10px"><i class="ti ti-moon"></i> Los in die Adalbertstraße</button>`);
  down();
  $("#cngo").onclick = async () => { closePanel(); await fadeTo(() => go("street")); toast("Es ist Abend. Viele Männer tragen einen Anzug. Wer ist Herr Albrecht?"); };
}

// ---------- the search ----------
function man(id) {
  const o = W.areaObj("street")?.men?.[id];
  if (id !== "manA") {
    const s = st(); s.miss = (s.miss || 0) + 1; save(); sfx.bad();
    line("Mann im Anzug", null, S6.MEN[id], o);
    if (s.miss >= 2) setTimeout(() => toast(S6.HINT), 600);
    return;
  }
  if (P.step === "c6_street") {
    const s = st(); sfx.good();
    P.stars.c6_street = Math.max(1, 3 - (s.miss || 0)); P.step = "c6_swap"; save(); gain(25);
    renderGoal();
  }
  swap();
}
async function swap() {
  const ok = await talk(S6.SWAP, W.areaObj("street").men.manA);
  if (!ok) return;
  P.stars.c6_swap = talkStars(); P.step = "c6_report"; save(); gain(20); addWords("c6_swap");
  await fadeTo(() => go("office"));
  toast("Nächster Morgen, 8:45 Uhr. Lena wartet schon!", "good");
}

// ---------- the report ----------
async function report() {
  const R = S6.REPORT;
  const b = openPanel({ icon: "ti-report-search", title: "Der Fall ist gelöst", sub: "Erzähl Lena alles", color: "ok", dock: true, closable: false });
  W.focusOn(npc("lena"));
  b.innerHTML = `<div id="rpl"></div><div id="rpq"></div>`;
  const bub = async (L) => { $("#rpl").insertAdjacentHTML("beforeend", `<div class="bub npc">${L.de}${pref.en ? `<div class="en">${L.en}</div>` : ""}</div>`); down(); W.setTalking(npc("lena"), true); await say(L.de); W.setTalking(npc("lena"), false); };
  await bub(R.hello);
  let w = 0;
  for (const s of R.sentences) w += await orderPuzzle($("#rpq"), s, S6.CONFESS);
  $("#rpq").innerHTML = `<div class="q">E-Mail an das Team</div><div class="mut">Betreff: <b>${esc(R.mail.subject)}</b></div>`;
  down();
  w += await cloze($("#rpq"), R.mail.parts);
  w += await mc(box($("#rpq")), R.bday);
  $("#rpq").innerHTML = "";
  await bub(R.thanks);
  P.stars.c6_report = Math.max(1, 3 - Math.floor(w / 2)); P.step = "c6_done"; save(); gain(40); addWords("c6_report");
  $("#rpq").innerHTML = `${starHtml(P.stars.c6_report)}<button class="btn pri big" id="rpgo" style="margin-top:10px">Torte essen!</button>`;
  down();
  $("#rpgo").onclick = () => { closePanel(); chapterEnd(6); };
}

export const USE = {
  evDesk: () => clue("desk"), whiteboard: () => clue("plan"), evLog: () => clue("log"),
  reception: brandt, murat, lena, desk,
  manA: () => man("manA"), manB: () => man("manB"), manC: () => man("manC"), manD: () => man("manD"),
  meeting() { toast("Der Raum Spree ist leer. Hier war bis fünf Uhr das Meeting."); },
  coffee() {}, spati_door() { toast("Keine Zeit für den Späti: Herr Albrecht wartet!"); },
};
