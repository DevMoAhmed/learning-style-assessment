// Chapter 2 "Anmeldung": flow, panels and puzzles. Uses the shared helpers from main.js.
import * as W from "./world.js";
import * as S2 from "./story2.js";
import { $, esc } from "../engine/util.js";
import { P, save, openPanel, closePanel, mc, talk, talkStars, say, toast, sfx, gain, addWords, starHtml, fadeTo, go, renderGoal, wait, pref, nm, chapterEnd, startChapter } from "./main.js";

export const STEPS = ["c2_msg", "c2_docs", "c2_number", "c2_form", "c2_wait", "c2_clerk", "c2_read", "c2_done"];
const st = () => (P.c2 ||= {});
const after = (s) => STEPS.indexOf(P.step) > STEPS.indexOf(s);

export const LABEL = {
  pass: ["Pass nehmen", "Take the passport"], wgb: ["Bestätigung lesen", "Read the confirmation"],
  numberMachine: ["Wartenummer ziehen", "Take a queue number"], formTable: ["Formular ausfüllen", "Fill in the form"],
  waitSeat: ["Hinsetzen und warten", "Sit down and wait"], clerk: ["Mit Herrn Becker sprechen", "Talk to Herr Becker"], amt_exit: ["Rausgehen", "Leave"],
};
export const areaFor = (step) => (["c2_msg", "c2_docs"].includes(step) ? "flat" : "amt");
export function enabled(id) {
  if (id === "pass") return STEPS.includes(P.step) && !st().pass;
  if (id === "wgb") return STEPS.includes(P.step) && !st().wgb;
  return undefined;
}
// Keep the 3D props in line with the save (called after every area change).
export function sync() {
  const f = W.areaObj("flat");
  if (f?.pass) { const on = STEPS.includes(P.step); f.pass.visible = on && !st().pass; f.wgb.visible = on && !st().wgb; }
}

export function objective() {
  switch (P.step) {
    case "c2_msg": return { de: "Lies die Nachricht auf deinem Handy.", en: "Read the message on your phone (top right)." };
    case "c2_docs": {
      const items = [["Pass", st().pass], ["Wohnungsgeberbestätigung", st().wgb]];
      const next = !st().pass ? "pass" : !st().wgb ? "wgb" : "flat_door";
      const t = { pass: ["Nimm deinen Pass vom Couchtisch.", "Take your passport from the coffee table."], wgb: ["Lies die Wohnungsgeberbestätigung auf dem Esstisch.", "Read the landlord confirmation on the dining table."], flat_door: ["Alles da! Zur Tür: ab zum Bürgeramt.", "All set! To the door: off to the Bürgeramt."] }[next];
      return { de: t[0], en: t[1], area: "flat", target: next, items };
    }
    case "c2_number": return { de: "Zieh eine Wartenummer am Automaten (rechts).", en: "Take a queue number at the machine (on the right).", area: "amt", target: "numberMachine" };
    case "c2_form": return { de: "Füll das Anmeldeformular aus (links: „Formulare“).", en: "Fill in the registration form (left: 'Formulare').", area: "amt", target: "formTable" };
    case "c2_wait": return { de: "Setz dich und warte auf deine Nummer: A 47.", en: "Sit down and wait for your number: A 47.", area: "amt", target: "waitSeat" };
    case "c2_clerk": return { de: "Geh zu Platz 4: Herr Becker.", en: "Go to counter 4: Herr Becker.", area: "amt", target: "clerk" };
    case "c2_read": return { de: "Lies deine Meldebescheinigung (Platz 4).", en: "Read your registration certificate (counter 4).", area: "amt", target: "clerk" };
    case "c2_done": return { de: "Kapitel 2 geschafft!", en: "Chapter 2 complete! The exit leads to chapter 3.", area: "amt", target: "amt_exit" };
    default: return { de: "", en: "" };
  }
}

// ---------- flat: documents ----------
const docRow = ([k, v]) => `<div style="display:flex;justify-content:space-between;gap:14px;border-bottom:1px dashed #d6d3d1;padding:6px 0"><span class="mut" style="margin:0">${k}</span><b style="text-align:right">${esc(nm(v))}</b></div>`;
function checkDocs() {
  if (!st().pass || !st().wgb) return renderGoal();
  P.stars.c2_docs = Math.max(1, 3 - (st().docW || 0)); save(); gain(10); addWords("c2_docs");
  toast("Alles da! Jetzt zum Bürgeramt.", "good"); renderGoal();
}
function openPass() {
  const b = openPanel({ icon: "ti-id", title: "Reisepass", sub: "Arabische Republik Ägypten · Passport", color: "m" });
  b.innerHTML = `<div class="paper">${S2.PASS.rows.map(docRow).join("")}</div><button class="btn pri big" id="pgo" style="margin-top:12px"><i class="ti ti-check"></i> Pass einstecken</button>`;
  $("#pgo").onclick = () => { st().pass = true; save(); sfx.good(); say("der Pass"); toast("+ Pass", "good"); closePanel(); sync(); checkDocs(); };
}
async function openWgb() {
  const D = S2.WGB;
  const b = openPanel({ icon: "ti-file-text", title: D.title, sub: "von Frau Schulz", color: "m", wide: true });
  b.innerHTML = `<div class="paper">${D.rows.map(docRow).join("")}<div style="margin-top:8px;font-family:Georgia,serif;font-style:italic">${D.sign}</div></div><div class="en">Wohnungsgeber = landlord. Einzug = moving in.</div><div id="wq" style="margin-top:12px"></div>`;
  st().docW = await mc($("#wq"), D.q, { speakQ: true });
  st().wgb = true; save(); sync();
  $("#wq").insertAdjacentHTML("beforeend", `<button class="btn pri big" id="wgo" style="margin-top:10px"><i class="ti ti-check"></i> Einstecken</button>`);
  $("#wgo").onclick = () => { closePanel(); checkDocs(); };
}
export function leaveFlat() {
  if (P.step === "c2_msg") return toast("Lies zuerst deine Nachricht (Handy oben rechts).");
  const miss = [!st().pass && "den Pass", !st().wgb && "die Wohnungsgeberbestätigung"].filter(Boolean);
  if (miss.length) { sfx.bad(); return toast(`Du brauchst noch ${miss.join(" und ")}!`, "warn"); }
  P.step = "c2_number"; save();
  toast("Mit dem Bus M29 zum Bürgeramt …");
  fadeTo(() => go("amt"));
}

// ---------- Bürgeramt ----------
async function numberMachine() {
  if (after("c2_number")) return toast("Du hast schon eine Nummer: A 47.");
  const N = S2.NUMBER;
  const b = openPanel({ icon: "ti-ticket", title: "Wartenummer-Automat", sub: "Bitte wählen Sie Ihr Anliegen", color: "i" });
  b.innerHTML = `<div class="tm"><h3>${N.q}</h3><div class="en" style="color:#94A3B8">${N.en}</div><div class="tb" id="nb" style="margin-top:12px">${N.opts.map((o, i) => `<button data-i="${i}">${o.de}</button>`).join("")}</div></div><div id="nf"></div>`;
  let wrong = 0;
  await new Promise((res) => b.querySelectorAll("#nb button").forEach((x) => (x.onclick = () => {
    const o = N.opts[+x.dataset.i];
    if (o.ok) { sfx.good(); say(o.de); res(); }
    else { wrong++; sfx.bad(); x.classList.add("wrong"); $("#nf").innerHTML = `<div class="fb warn">${o.why}${pref.en ? `<div class="en">${o.en}</div>` : ""}</div>`; }
  })));
  P.stars.c2_number = Math.max(1, 3 - wrong); P.step = "c2_form"; save(); gain(10); addWords("c2_number"); sfx.win();
  await wait(500); say("Ihre Nummer: " + N.say);
  $("#nf").innerHTML = `<div class="ticket" style="text-align:center"><small>Ihre Wartenummer</small><div style="font-size:42px;font-weight:800;letter-spacing:2px">${N.number}</div><small>Anmeldung · Bitte füllen Sie das Formular aus.</small></div><div style="margin-top:10px">${starHtml(P.stars.c2_number)}</div><button class="btn pri big" id="ngo" style="margin-top:10px">Nummer nehmen</button>`;
  $("#ngo").onclick = closePanel;
}

async function fillForm() {
  if (P.step === "c2_number") return toast("Zieh zuerst eine Wartenummer (rechts).");
  if (after("c2_form")) return toast("Dein Formular ist schon fertig.");
  const F = S2.FORM;
  const b = openPanel({ icon: "ti-forms", title: F.title, sub: "Anmeldeformular · nur auf Deutsch", color: "w", wide: true });
  b.innerHTML = `<div class="paper" style="font-size:14px"><b>Deine Papiere</b><div>Pass: Mansour, ${esc(nm("{name}"))} · ägyptisch · geb. 14.05.1999 in Kairo</div><div>Wohnungsgeberbestätigung: Adalbertstraße 12, 10999 Berlin · Einzug 18.12.2026</div><div class="mut">Du bist nicht verheiratet.</div></div><div id="ff" style="margin-top:12px"></div><div id="fq" style="margin-top:12px"></div>`;
  const filled = [];
  const draw = (cur) => {
    $("#ff").innerHTML = `<div style="border:2px solid #cbd5e1;border-radius:14px;overflow:hidden">${F.fields.map((f, i) => `<div style="display:flex;justify-content:space-between;gap:12px;padding:8px 12px;border-top:${i ? "1px solid #e2e8f0" : "0"};background:${i === cur ? "#fef3c7" : "#fff"}"><span>${f.label}${pref.en ? ` <small style="color:#64748b">(${f.en})</small>` : ""}</span><b>${filled[i] ? esc(nm(f.opts[f.a])) : i === cur ? "?" : ""}</b></div>`).join("")}</div>`;
  };
  let wrong = 0;
  for (let i = 0; i < F.fields.length; i++) {
    const f = F.fields[i];
    draw(i); $("#fq").innerHTML = "";
    const why = Object.fromEntries(Object.entries(f.why || {}).map(([k, v]) => [k, nm(v)]));
    wrong += await mc($("#fq"), { q: `${f.label}?`, en: f.en, opts: f.opts.map(nm), a: f.a, why });
    filled[i] = true;
  }
  draw(-1);
  P.stars.c2_form = Math.max(1, 3 - Math.floor(wrong / 2)); P.step = "c2_wait"; save(); gain(20); addWords("c2_form"); sfx.win();
  $("#fq").innerHTML = `${starHtml(P.stars.c2_form)}<div class="fb good">Formular fertig! Jetzt setz dich und warte auf <b>A 47</b>.</div><button class="btn pri big" id="fgo" style="margin-top:10px">Zum Wartebereich</button>`;
  $("#fgo").onclick = closePanel;
}

// Listening game: the display calls numbers, press "Das bin ich!" at A 47.
async function waitCalls() {
  if (P.step === "c2_number") return toast("Zieh zuerst eine Wartenummer (rechts).");
  if (P.step === "c2_form") return toast("Füll zuerst das Formular aus (links).");
  if (after("c2_wait")) return toast("Deine Nummer war schon dran: Platz 4.");
  const b = openPanel({ icon: "ti-hourglass", title: "Wartebereich", sub: "Deine Nummer: A 47", color: "w", closable: false });
  b.innerHTML = `<div class="paper" style="display:flex;align-items:center;gap:14px"><div style="font-size:30px;font-weight:800">A 47</div><div>Hör die Aufrufe. Bei deiner Nummer: <b>„Das bin ich!“</b><div class="en">Listen to the calls. When you hear your number, press the button.</div></div></div>
    <div id="wtx" class="fb tip hidden" style="margin-top:10px"></div><div id="wfb" style="margin-top:10px;min-height:20px"></div>
    <div class="row" style="margin-top:10px"><button class="btn" id="wrep"><i class="ti ti-volume"></i> Nochmal</button><button class="btn" id="wtxt"><i class="ti ti-text-caption"></i> Text</button></div>
    <button class="btn pri big" id="wme" style="margin-top:10px" disabled><i class="ti ti-hand-stop"></i> Das bin ich!</button>`;
  let last = "", hints = 0, wrong = 0, press = null;
  $("#wrep").onclick = () => last && say(last);
  $("#wtxt").onclick = () => { const t = $("#wtx"); t.classList.toggle("hidden"); if (!t.classList.contains("hidden")) hints++; };
  $("#wme").onclick = () => press?.(true);
  const waitPress = (ms) => new Promise((res) => {
    $("#wme").disabled = false;
    const t = setTimeout(() => done(false), ms);
    const done = (v) => { clearTimeout(t); press = null; $("#wme").disabled = true; res(v); };
    press = done;
  });
  const C = S2.CALLS;
  W.amtDisplay([{ t: "Aufruf", size: 0.09, color: "#93c5fd" }, { t: "· · ·", size: 0.2 }]);
  await wait(800);
  for (let i = 0; i < C.length;) {
    const c = C[i];
    await sfx.chime();
    last = c.say; $("#wtx").innerHTML = `<i class="ti ti-speakerphone"></i> ${c.say}`; $("#wfb").innerHTML = "";
    await say(c.say);
    const pressed = await waitPress(c.mine ? 9000 : 4500);
    W.amtDisplay([{ t: "Aufruf", size: 0.09, color: "#93c5fd" }, { t: `${c.n}  →  Platz ${c.platz}`, size: 0.2, weight: 700 }]);
    if (c.mine && pressed) { sfx.good(); break; }
    if (c.mine) { wrong++; sfx.bad(); $("#wfb").innerHTML = `<div class="fb warn">Das war <b>deine</b> Nummer: A siebenundvierzig! Sie wird gleich nochmal aufgerufen.</div>`; await wait(2600); continue; }
    if (pressed) { wrong++; sfx.bad(); $("#wfb").innerHTML = `<div class="fb warn">${c.trap || "Das war nicht deine Nummer."}</div>`; await wait(3200); }
    i++;
  }
  $("#wme").remove(); $("#wrep").parentElement.remove();
  $("#wfb").innerHTML = `<div class="fb good"><i class="ti ti-check"></i> Ja! A siebenundvierzig, das bist du.</div><div id="wq" style="margin-top:10px"></div>`;
  wrong += await mc($("#wq"), S2.PLATZ);
  P.stars.c2_wait = Math.max(1, 3 - wrong - (hints > 2 ? 1 : 0)); P.step = "c2_clerk"; save(); gain(20); addWords("c2_wait");
  $("#wq").insertAdjacentHTML("beforeend", `${starHtml(P.stars.c2_wait)}<button class="btn pri big" id="wgo" style="margin-top:10px">Zu Platz 4</button>`);
  $("#wgo").onclick = closePanel;
}

async function clerk() {
  const npc = W.areaObj("amt").clerk;
  const line = (de) => { W.setTalking(npc, true); say(de).then(() => W.setTalking(npc, false)); toast(`Herr Becker: „${de}“`); };
  if (["c2_number", "c2_form"].includes(P.step)) return line("Bitte ziehen Sie erst eine Nummer und füllen Sie das Formular aus.");
  if (P.step === "c2_wait") return line("Bitte warten Sie, bis Ihre Nummer aufgerufen wird.");
  if (P.step === "c2_read") return readMelde();
  if (P.step === "c2_done") return line("Auf Wiedersehen!");
  const ok = await talk(S2.BECKER, npc);
  if (!ok) return;
  P.stars.c2_clerk = talkStars(); P.step = "c2_read"; save(); gain(25); addWords("c2_clerk");
  readMelde();
}
async function readMelde() {
  const M = S2.MELDE;
  const b = openPanel({ icon: "ti-file-certificate", title: M.title, sub: M.office, color: "ok", wide: true, closable: false });
  b.innerHTML = `<div class="paper">${M.rows.map(docRow).join("")}<div class="fb tip" style="margin-top:10px"><i class="ti ti-mail"></i> ${M.note}</div></div><button class="btn" id="mr" style="margin-top:10px"><i class="ti ti-volume"></i> Vorlesen</button><div id="mq" style="margin-top:12px"></div>`;
  $("#mr").onclick = () => say(M.rows.map(([k, v]) => `${k}: ${nm(v)}`).join(". ") + ". " + M.note);
  let wrong = 0;
  for (const q of M.questions) { const box = document.createElement("div"); box.style.marginTop = "12px"; $("#mq").appendChild(box); wrong += await mc(box, q); }
  P.stars.c2_read = Math.max(1, 3 - wrong); P.step = "c2_done"; save();
  closePanel();
  chapterEnd(2);
}
function amtExit() {
  if (P.step === "c2_done") return startChapter(3);
  toast("Du bist noch nicht fertig. Ohne Meldebescheinigung geht's nicht!");
}

export const USE = { pass: openPass, wgb: openWgb, numberMachine, formTable: fillForm, waitSeat: waitCalls, clerk, amt_exit: amtExit };
