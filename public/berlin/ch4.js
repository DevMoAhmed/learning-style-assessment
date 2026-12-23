// Chapter 4 "Das Konto": flow, panels and puzzles. Uses the shared helpers from main.js.
import * as W from "./world.js";
import * as S4 from "./story4.js";
import { $, esc } from "../engine/util.js";
import { P, save, openPanel, closePanel, mc, talk, talkStars, say, toast, sfx, gain, addWords, starHtml, fadeTo, go, renderGoal, wait, pref, nm, chapterEnd, receive, orderPuzzle, cloze, openPhone, down } from "./main.js";

export const STEPS = ["c4_msg", "c4_docs", "c4_empfang", "c4_berater", "c4_konto", "c4_atm", "c4_mail", "c4_done"];
const st = () => (P.c4 ||= {});

export const LABEL = {
  pass: ["Papiere einpacken", "Pack your documents"], flat_door: ["Zur Bank", "Go to the bank"],
  bankInfo: ["Zum Empfang", "Reception"], advisor: ["Zu Frau Neumann", "Talk to Frau Neumann"], atm: ["Geldautomat", "Cash machine"],
};
export const areaFor = (step) => (["c4_msg", "c4_docs"].includes(step) ? "flat" : "bank");
export function enabled(id) {
  if (id === "pass") return P.step === "c4_docs" && !st().docs;
  if (id === "wgb") return false;
  return undefined;
}
export function sync() {
  const f = W.areaObj("flat");
  if (f?.pass && STEPS.includes(P.step)) { f.pass.visible = P.step === "c4_docs" && !st().docs; f.wgb.visible = false; }
}

export function objective() {
  switch (P.step) {
    case "c4_msg": return { de: "Lies die Nachricht auf deinem Handy.", en: "Read the message on your phone (top right)." };
    case "c4_docs": return st().docs
      ? { de: "Alles eingepackt! Zur Tür: ab zur Bank.", en: "All packed! To the door: off to the bank.", area: "flat", target: "flat_door" }
      : { de: "Pack deine Papiere ein (Couchtisch).", en: "Pack your documents (coffee table).", area: "flat", target: "pass" };
    case "c4_empfang": return { de: "Melde dich am Empfang (links).", en: "Check in at reception (on the left).", area: "bank", target: "bankInfo" };
    case "c4_berater": return { de: "Geh nach hinten rechts: Beratung 2, Frau Neumann.", en: "Go to the back right: Beratung 2, Frau Neumann.", area: "bank", target: "advisor" };
    case "c4_konto": return { de: "Eröffne dein Konto bei Frau Neumann.", en: "Open your account with Frau Neumann.", area: "bank", target: "advisor" };
    case "c4_atm": return { de: "Geldautomat (rechts): PIN ändern, Kontostand ansehen.", en: "Cash machine (right): change your PIN, check your balance.", area: "bank", target: "atm" };
    case "c4_mail": return { de: "Schick Sabine deine IBAN: Handy oben rechts.", en: "Send Sabine your IBAN: phone, top right." };
    case "c4_done": return { de: "Kapitel 4 geschafft!", en: "Chapter 4 complete!" };
    default: return { de: "", en: "" };
  }
}

const npc = (k) => W.areaObj("bank")?.[k];
function line(who, k, de) { W.setTalking(npc(k), true); say(nm(de)).then(() => W.setTalking(npc(k), false)); toast(`${who}: „${nm(de)}“`); }

// ---------- flat: pack exactly the right papers ----------
function packDocs() {
  if (P.step !== "c4_docs") return;
  const D = S4.DOCS, pick = new Set();
  const b = openPanel({ icon: "ti-backpack", title: "Deine Papiere", sub: "Was brauchst du für die Bank?", color: "m", wide: true });
  let wrong = 0;
  const draw = (fb = "") => {
    b.innerHTML = `<div class="mut">Tipp auf alles, was du mitnehmen musst. Lies nochmal Sabines Nachricht, wenn du unsicher bist.</div>
      <div class="opts" style="grid-template-columns:repeat(auto-fill,minmax(210px,1fr));display:grid;gap:8px;margin-top:10px">${D.items.map((it, i) => `<button class="opt" data-i="${i}" style="${pick.has(it.id) ? "border-color:var(--ok);background:var(--ok2)" : ""}"><i class="ti ${pick.has(it.id) ? "ti-square-check" : it.icon}"></i>${esc(it.de)}</button>`).join("")}</div>
      <button class="btn pri big" id="dgo" style="margin-top:12px"><i class="ti ti-backpack"></i> Einpacken (${pick.size})</button><div id="dfb">${fb}</div>`;
    b.querySelectorAll("[data-i]").forEach((x) => (x.onclick = () => { const it = D.items[+x.dataset.i]; pick.has(it.id) ? pick.delete(it.id) : (pick.add(it.id), say(it.de)); draw(); }));
    $("#dgo").onclick = () => {
      const extra = D.items.filter((it) => pick.has(it.id) && !it.need), miss = D.items.filter((it) => it.need && !pick.has(it.id));
      if (!extra.length && !miss.length) {
        sfx.good(); st().docs = true;
        P.stars.c4_docs = Math.max(1, 3 - wrong); save(); gain(10); addWords("c4_docs"); sync();
        b.innerHTML = `<div class="fb good"><i class="ti ti-check"></i> Pass, Meldebescheinigung, Arbeitsvertrag: alles dabei!</div>${starHtml(P.stars.c4_docs)}<button class="btn pri big" id="dgo2" style="margin-top:10px">Los zur Bank</button>`;
        $("#dgo2").onclick = closePanel;
        return;
      }
      wrong++; sfx.bad();
      draw(`<div class="fb warn">${extra.length ? extra.map((e) => e.why).join("<br>") : D.missing}</div>`);
    };
  };
  draw();
}
function leaveFlat() {
  if (P.step === "c4_msg") return toast("Lies zuerst deine Nachricht (Handy oben rechts).");
  if (P.step === "c4_docs" && !st().docs) { sfx.bad(); return toast("Pack zuerst deine Papiere ein (Couchtisch).", "warn"); }
  if (P.step === "c4_docs") { P.step = "c4_empfang"; save(); }
  toast("Zu Fuß zur Spreebank, Oranienstraße …");
  fadeTo(() => go("bank"));
}

// ---------- bank ----------
async function empfang() {
  if (P.step !== "c4_empfang") return line("Herr Yılmaz", "yilmaz", P.step === "c4_berater" ? "Frau Neumann wartet: hinten rechts, Beratung 2." : "Einen schönen Tag noch!");
  const ok = await talk(S4.YILMAZ, npc("yilmaz"));
  if (!ok) return;
  P.stars.c4_empfang = talkStars(); P.step = "c4_berater"; save(); gain(15); addWords("c4_empfang"); renderGoal();
}
async function advisor() {
  if (P.step === "c4_empfang") return line("Frau Neumann", "neumann", "Guten Tag! Bitte melden Sie sich zuerst am Empfang.");
  if (P.step === "c4_berater") {
    const ok = await talk(S4.NEUMANN, npc("neumann"));
    if (!ok) return;
    P.stars.c4_berater = talkStars(); P.step = "c4_konto"; save(); gain(20); addWords("c4_berater");
  }
  if (P.step === "c4_konto") return kontoFlow();
  line("Frau Neumann", "neumann", P.step === "c4_atm" ? "Der Geldautomat ist vorne rechts. Viel Erfolg!" : "Auf Wiedersehen und alles Gute!");
}

async function kontoFlow() {
  const M = S4.MODELS, n = npc("neumann");
  const speak = async (de) => { W.setTalking(n, true); await say(nm(de)); W.setTalking(n, false); };
  const b = openPanel({ icon: "ti-building-bank", title: "Konto eröffnen", sub: "Beratung 2 · Frau Neumann", color: "g", wide: true, closable: false });
  b.innerHTML = `<div class="q">1. Welches Konto?</div>
    <div style="overflow-x:auto;margin-top:8px"><table style="border-collapse:collapse;width:100%;font-size:14px;min-width:460px">${[M.cols, ...M.rows].map((r, ri) => `<tr>${r.map((c, ci) => `<${ri === 0 ? "th" : "td"} style="padding:7px 9px;border:1px solid #e2e8f0;text-align:${ci ? "center" : "left"};${ri === 0 ? "background:#0f766e;color:#fff" : ci === 0 ? "font-weight:600" : ""}">${c}</${ri === 0 ? "th" : "td"}>`).join("")}</tr>`).join("")}</table></div>
    <div class="paper" style="margin-top:10px"><b>Dein Wunsch:</b> ${M.wish.de}${pref.en ? `<div class="en">${M.wish.en}</div>` : ""}</div><div id="kq"></div>`;
  let wrong = await mc($("#kq"), M.q1);
  const q2 = document.createElement("div"); q2.style.marginTop = "12px"; $("#kq").appendChild(q2);
  wrong += await mc(q2, M.q2);
  // 2. questions with modal verbs
  b.insertAdjacentHTML("beforeend", `<div class="q" style="margin-top:18px">2. Deine Fragen an Frau Neumann</div><div class="fb tip"><i class="ti ti-bulb"></i> ${S4.MODAL.rule}${pref.en ? `<div class="en">${S4.MODAL.ruleEn}</div>` : ""}</div><div id="kp"></div>`);
  down();
  let pw = 0;
  for (const s of S4.MODAL.sentences) {
    pw += await orderPuzzle($("#kp"), s, S4.MODAL);
    $("#kp").insertAdjacentHTML("beforeend", `<div class="bub npc" style="margin-top:8px"><b>Frau Neumann:</b> ${esc(s.reply)}</div>`);
    down();
    await speak(s.reply);
  }
  wrong += Math.floor(pw / 2);
  // 3. contract + signature
  const C = S4.CONTRACT;
  b.insertAdjacentHTML("beforeend", `<div class="q" style="margin-top:18px">3. Der Vertrag</div><div class="paper">${C.rows.map(([k, v]) => `<div style="display:flex;justify-content:space-between;gap:14px;border-bottom:1px dashed #d6d3d1;padding:6px 0"><span class="mut" style="margin:0">${k}</span><b>${esc(nm(v))}</b></div>`).join("")}<div id="sig" style="margin-top:12px;min-height:34px;border-bottom:2px solid #1f2937;font-family:'Segoe Script','Brush Script MT',cursive;font-size:24px"></div><div class="mut" style="margin:2px 0 0">Unterschrift</div></div><div id="kc"></div>`);
  down();
  wrong += await mc($("#kc"), C.q);
  await new Promise((res) => {
    $("#kc").insertAdjacentHTML("beforeend", `<button class="btn pri big" id="ksign" style="margin-top:10px"><i class="ti ti-signature"></i> Unterschreiben</button>`);
    $("#ksign").onclick = () => { $("#sig").textContent = nm("{name} Mansour"); sfx.good(); $("#ksign").remove(); res(); };
  });
  P.stars.c4_konto = Math.max(1, 3 - wrong); save(); addWords("c4_konto");
  // 4. IBAN by ear: two hidden blocks
  const I = S4.IBAN_READ, parts = S4.IBAN.split(" ");
  const inp = (i) => `<input class="in" data-ib="${i}" inputmode="numeric" maxlength="4" style="width:76px;display:inline-block;padding:4px 6px;font:inherit;text-align:center" placeholder="····">`;
  b.insertAdjacentHTML("beforeend", `<div class="q" style="margin-top:18px">4. Deine IBAN</div><div class="mut">Frau Neumann liest deine IBAN vor. Hör zu und schreib die fehlenden Zahlen. Deutsche lesen Zahlen oft in Paaren: „neunzehn achtunddreißig“ = 19 38.</div>
    <div class="paper" style="font-family:ui-monospace,Consolas,monospace;font-size:19px;letter-spacing:1px;margin-top:8px">${parts[0]} ${parts[1]} ${parts[2]} ${inp(0)} ${inp(1)} ${parts[5]}</div>
    <div class="row" style="margin-top:8px"><button class="btn" id="irep"><i class="ti ti-volume"></i> Nochmal</button><button class="btn" id="islow"><i class="ti ti-turtle"></i> Einzeln, langsam</button><button class="btn pri" id="iok"><i class="ti ti-check"></i> Prüfen</button></div><div id="ifb"></div>`);
  down();
  let slow = 0, iw = 0;
  $("#irep").onclick = () => speak(I.say);
  $("#islow").onclick = () => { slow++; speak(I.slow); };
  speak(I.say);
  await new Promise((res) => {
    const check = () => {
      const v = [...b.querySelectorAll("[data-ib]")].map((x) => x.value.replace(/\D/g, ""));
      const ok = v.map((x, i) => x === I.blanks[i]);
      b.querySelectorAll("[data-ib]").forEach((x, i) => (x.style.borderColor = ok[i] ? "var(--ok)" : "#f59e0b"));
      if (ok.every(Boolean)) { sfx.good(); b.querySelectorAll("[data-ib]").forEach((x) => (x.disabled = true)); $("#iok").parentElement.remove(); $("#ifb").innerHTML = `<div class="fb good"><i class="ti ti-check"></i> Richtig: <b>${S4.IBAN}</b></div>`; return res(); }
      iw++; sfx.bad();
      $("#ifb").innerHTML = `<div class="fb warn">Noch nicht ganz. Hör nochmal: Block vier und Block fünf.${iw > 1 ? " Tipp: „Einzeln, langsam“." : ""}</div>`;
    };
    $("#iok").onclick = check;
    b.querySelectorAll("[data-ib]").forEach((x) => x.addEventListener("keydown", (e) => e.key === "Enter" && check()));
  });
  P.stars.c4_iban = Math.max(1, 3 - iw - (slow > 1 ? 1 : 0));
  // 5. card + PIN
  b.insertAdjacentHTML("beforeend", `<div class="ticket" style="margin-top:14px;display:flex;align-items:center;gap:14px"><i class="ti ti-credit-card" style="font-size:34px;color:#0f766e"></i><div><b>Spreebank Debitkarte</b><br><small>${esc(nm("{NAME} MANSOUR"))} · PIN-Brief: <b>7 3 1 9</b></small></div></div><div id="kend"></div>`);
  down();
  await speak(S4.PIN.say);
  P.step = "c4_atm"; save(); gain(30); sfx.win();
  $("#kend").innerHTML = `${starHtml(Math.round((P.stars.c4_konto + P.stars.c4_iban) / 2))}<div class="fb tip"><i class="ti ti-bulb"></i> Merk dir die PIN: <b>7 3 1 9</b>. Am Geldautomaten änderst du sie.</div><button class="btn pri big" id="kgo" style="margin-top:10px">Karte nehmen</button>`;
  $("#kgo").onclick = closePanel;
}

// ---------- cash machine ----------
function keypad(root, { title, sub = "", onDone, check }) {
  let v = "";
  const draw = (err = "") => {
    root.innerHTML = `<h3>${title}</h3>${sub ? `<div class="mut" style="color:#94A3B8">${sub}</div>` : ""}<div class="lcd" style="margin-top:10px;justify-content:center;letter-spacing:10px;font-size:26px">${"●".repeat(v.length)}${"○".repeat(4 - v.length)}</div>
      <div class="tb" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:10px">${[1, 2, 3, 4, 5, 6, 7, 8, 9, "Korr.", 0, "OK"].map((k) => `<button data-k="${k}" style="${k === "OK" ? "background:#15803d;color:#fff" : k === "Korr." ? "background:#f59e0b;color:#1f2937" : ""}">${k}</button>`).join("")}</div>${err ? `<div class="fb warn" style="margin-top:8px">${err}</div>` : ""}`;
    root.querySelectorAll("[data-k]").forEach((x) => (x.onclick = () => {
      const k = x.dataset.k;
      if (k === "Korr.") { v = v.slice(0, -1); sfx.coin(); return draw(); }
      if (k === "OK") { if (v.length < 4) return draw("Bitte vier Zahlen eingeben."); const e = check?.(v); if (e) { sfx.bad(); v = ""; return draw(e); } sfx.good(); return onDone(v); }
      if (v.length < 4) { v += k; sfx.coin(); } draw();
    }));
  };
  draw();
}
function atm() {
  if (["c4_empfang", "c4_berater", "c4_konto"].includes(P.step)) return toast("Du hast noch keine Karte. Erst zu Frau Neumann.");
  if (P.step !== "c4_atm") return toast("Geldautomat: alles erledigt.");
  const A = S4.ATM;
  const b = openPanel({ icon: "ti-cash", title: "Geldautomat", sub: "Spreebank · nur auf Deutsch", color: "g", wide: true });
  b.innerHTML = `<div class="paper"><b>Aufgabe</b><div>${A.task.de}</div>${pref.en ? `<div class="en">${A.task.en}</div>` : ""}</div><div class="tm" id="am" style="margin-top:10px"></div><div id="afb"></div><button class="btn" id="apin" style="margin-top:8px"><i class="ti ti-mail"></i> PIN-Brief ansehen</button>`;
  $("#apin").onclick = () => { $("#afb").innerHTML = `<div class="ticket">PIN-Brief · Ihre Geheimzahl: <b>7 3 1 9</b></div>`; };
  let wrong = 0, newPin = "";
  const done = { pin: false, bal: false };
  const scr = $("#am");
  const menu = () => {
    $("#afb").innerHTML = "";
    scr.innerHTML = `<h3>Bitte wählen Sie</h3><div class="mut" style="color:#94A3B8">Hauptmenü</div><div class="tb" style="margin-top:10px">${A.menu.map((m, i) => `<button data-i="${i}">${m.de}${done[m.id] ? " ✓" : ""}</button>`).join("")}</div>`;
    scr.querySelectorAll("[data-i]").forEach((x) => (x.onclick = () => {
      const m = A.menu[+x.dataset.i];
      say(m.de);
      if (m.why) { wrong++; sfx.bad(); $("#afb").innerHTML = `<div class="fb warn">${m.why}</div>`; return; }
      if (m.id === "pin") return keypad(scr, { title: "Neue Geheimzahl", sub: "Bitte geben Sie eine neue PIN ein.", check: (v) => (v === S4.PIN.code ? "Die neue PIN muss anders sein als die alte." : ""), onDone: (v) => { newPin = v; keypad(scr, { title: "Neue Geheimzahl wiederholen", sub: "Bitte geben Sie die neue PIN noch einmal ein.", check: (w) => (w !== newPin ? "Die PINs sind nicht gleich. Nochmal." : ""), onDone: () => { done.pin = true; scr.innerHTML = `<h3>Ihre PIN wurde geändert.</h3>`; say("Ihre PIN wurde geändert."); setTimeout(menu, 1500); } }); } });
      if (m.id === "bal") {
        scr.innerHTML = `<h3>Kontostand</h3><div class="lcd" style="margin-top:10px"><span>Konto Online · ${S4.IBAN.slice(-7)}</span><span>50,00 €</span></div><div class="mut" style="color:#94A3B8">Startguthaben</div><div id="abq" style="margin-top:10px;background:#fff;border-radius:12px;padding:10px;color:#1f2937"></div>`;
        return mc($("#abq"), A.bal, { speakQ: true }).then((w) => { wrong += w; done.bal = true; setTimeout(menu, 500); });
      }
      if (m.id === "end") {
        if (!done.pin || !done.bal) { wrong++; sfx.bad(); $("#afb").innerHTML = `<div class="fb warn">Noch nicht fertig: ${[!done.pin && "PIN ändern", !done.bal && "Kontostand"].filter(Boolean).join(" und ")}.</div>`; return; }
        return finishAtm();
      }
    }));
  };
  const finishAtm = async () => {
    scr.innerHTML = `<h3>Bitte entnehmen Sie Ihre Karte.</h3><div class="en" style="color:#94A3B8">Please take your card.</div>`;
    say("Bitte entnehmen Sie Ihre Karte."); sfx.win();
    P.stars.c4_atm = Math.max(1, 3 - wrong); P.step = "c4_mail"; save(); gain(20); addWords("c4_atm");
    $("#apin").remove();
    $("#afb").innerHTML = `${starHtml(P.stars.c4_atm)}<div class="fb tip"><i class="ti ti-mail"></i> Jetzt schnell Sabine die IBAN schicken.</div><button class="btn pri big" id="ago" style="margin-top:10px">Handy: E-Mail an Sabine</button>`;
    $("#ago").onclick = () => { closePanel(); openPhone(); };
  };
  // card in → old PIN → menu
  scr.innerHTML = `<h3>Willkommen bei der Spreebank</h3><div class="mut" style="color:#94A3B8">Bitte stecken Sie Ihre Karte ein.</div><div class="tb" style="margin-top:10px"><button id="acard"><i class="ti ti-credit-card"></i> Karte einstecken</button></div>`;
  say("Bitte stecken Sie Ihre Karte ein.");
  $("#acard").onclick = () => { sfx.coin(); keypad(scr, { title: "Bitte Geheimzahl eingeben", sub: "PIN aus dem PIN-Brief", check: (v) => (v === S4.PIN.code ? "" : (wrong++, "Falsche Geheimzahl. Schau in den PIN-Brief.")), onDone: menu }); };
}

// ---------- phone: e-mail to Sabine ----------
export async function phoneTask(root) {
  if (P.step !== "c4_mail") return;
  const M = S4.MAIL;
  root.innerHTML = `<div class="fb tip"><i class="ti ti-mail"></i> Neue E-Mail an <b>${M.to}</b> · Betreff: ${M.subject}</div>`;
  const wrong = await cloze(root, M.parts);
  P.stars.c4_mail = Math.max(1, 3 - wrong); P.step = "c4_done"; save(); gain(15); addWords("c4_mail");
  await wait(600);
  closePanel();
  receive("c4_sabine");
  await wait(1200);
  chapterEnd(4);
}

export const USE = { pass: packDocs, wgb: packDocs, flat_door: leaveFlat, bankInfo: empfang, advisor, atm };
