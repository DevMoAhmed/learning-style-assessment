// Harder puzzle types for chapters 6+: free typing, speaking, matching a statement with evidence, sorting against the clock.
import { $, esc, shuffle } from "../engine/util.js";
import { gradeText, wordDiff } from "../engine/grade.js";
import { canListen, listen, listenError } from "../engine/speech.js";
import { say, sfx, track, level, pref, down } from "./main.js";

const block = (root) => { const b = document.createElement("div"); b.style.marginTop = "14px"; root.appendChild(b); down(); return b; };

// Type the answer. After two misses you get the first letters, after four the full solution. Resolves with wrong tries.
export function typeIt(root, { q, en = "", answers, why = "", placeholder = "Antwort auf Deutsch …", min = 86 }) {
  return new Promise((resolve) => {
    const b = block(root); let wrong = 0;
    b.innerHTML = `<div class="q">${q}</div>${pref.en && en ? `<div class="en">${en}</div>` : ""}<div class="say"><input class="in" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${placeholder}" aria-label="${placeholder}"><button class="ib pri" aria-label="Prüfen"><i class="ti ti-check"></i></button></div><div data-f></div>`;
    const inp = $("input", b), f = $("[data-f]", b);
    const check = () => {
      if (!inp.value.trim()) { f.innerHTML = `<div class="fb tip">Schreib zuerst eine Antwort.</div>`; return; }
      const g = gradeText(inp.value, answers, { fuzzy: true, min });
      if (g.result !== "wrong") {
        sfx.good(); inp.disabled = true; $("button", b).disabled = true;
        f.innerHTML = `<div class="fb good"><i class="ti ti-check"></i> <b>${esc(g.best)}</b>${g.result === "near" ? " (achte auf die Schreibweise)" : ""}</div>`;
        track(wrong); setTimeout(() => resolve(wrong), 900); return;
      }
      wrong++; sfx.bad();
      const a = answers[0];
      const hint = wrong >= 4 ? `Lösung: <b>${esc(a)}</b>. Schreib sie einmal ab.` : wrong >= 2 ? `So beginnt es: <b>${esc(a.split(" ").map((w) => w.slice(0, Math.ceil(w.length / 3)) + "…").join(" "))}</b>` : why || "Nicht ganz. Versuch es nochmal.";
      f.innerHTML = `<div class="fb warn">${hint}</div>`; down();
    };
    $("button", b).onclick = check;
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); check(); } });
    inp.addEventListener("input", () => (f.innerHTML = ""));
    inp.focus({ preventScroll: true });
  });
}

// Say the sentence aloud. Without a microphone (or on request) you type it from memory instead.
export function sayIt(root, { de, en }) {
  return new Promise((resolve) => {
    const b = block(root); let wrong = 0;
    b.innerHTML = `<div class="q">Sag es laut</div><div class="paper" style="font-size:18px;font-weight:600">${esc(de)}${pref.en ? `<div class="en">${esc(en)}</div>` : ""}</div>
      <div class="row"><button class="btn" data-h><i class="ti ti-volume"></i> Anhören</button>${canListen() ? `<button class="btn pri" data-m><i class="ti ti-microphone"></i> Sprechen</button>` : ""}<button class="btn" data-t><i class="ti ti-keyboard"></i> Lieber schreiben</button></div><div data-f></div>`;
    const f = $("[data-f]", b);
    $("[data-h]", b).onclick = () => say(de);
    $("[data-t]", b).onclick = async () => { $(".paper", b).remove(); $(".row", b).remove(); f.innerHTML = ""; const w = await typeIt(b, { q: "Schreib den Satz aus dem Kopf", en, answers: [de], min: 80 }); resolve(wrong + w); };
    const m = $("[data-m]", b);
    if (m) m.onclick = async () => {
      m.innerHTML = `<i class="ti ti-microphone"></i> Ich höre zu …`; m.disabled = true;
      try {
        const r = await listen({}), d = wordDiff(r.text, de), ok = d.filter((x) => x.ok).length / d.length;
        f.innerHTML = `<div class="fb ${ok >= 0.7 ? "good" : "warn"}">${d.map((x) => (x.ok ? `<b>${esc(x.w)}</b>` : `<span style="text-decoration:underline wavy">${esc(x.w)}</span>`)).join(" ")}</div>`;
        if (ok >= 0.7) { sfx.good(); track(wrong); setTimeout(() => resolve(wrong), 1400); return; }
        wrong++; sfx.bad();
      } catch (e) { f.innerHTML = `<div class="fb warn">${listenError(e.message)}</div>`; }
      m.disabled = false; m.innerHTML = `<i class="ti ti-microphone"></i> Nochmal`; down();
    };
  });
}

// Detective: which statement is false, and which evidence proves it?
export function contradiction(root, { q, en, said, proof, a, why, wrongWhy = {} }) {
  return new Promise((resolve) => {
    const b = block(root); let wrong = 0, s = null, e = null;
    b.innerHTML = `<div class="q">${q}</div>${pref.en ? `<div class="en">${en}</div>` : ""}<div class="duo" style="margin-top:10px">
      <div><div class="mut">Aussage</div><div class="pick" data-s>${said.map((x) => `<button data-id="${x.id}" aria-pressed="false"><b>${x.who}</b>${x.de}</button>`).join("")}</div></div>
      <div><div class="mut">Beweis</div><div class="pick" data-e>${proof.map((x) => `<button data-id="${x.id}" aria-pressed="false"><b>${x.t}</b>${x.de}</button>`).join("")}</div></div></div>
      <button class="btn pri big" data-ok style="margin-top:12px"><i class="ti ti-gavel"></i> Beweis zeigen</button><div data-f></div>`;
    const sel = (box, set) => b.querySelectorAll(`[data-${box}] button`).forEach((x) => (x.onclick = () => { set(x.dataset.id); b.querySelectorAll(`[data-${box}] button`).forEach((y) => { y.classList.toggle("on", y === x); y.setAttribute("aria-pressed", y === x); }); $("[data-f]", b).innerHTML = ""; }));
    sel("s", (v) => (s = v)); sel("e", (v) => (e = v));
    $("[data-ok]", b).onclick = () => {
      const f = $("[data-f]", b);
      if (!s || !e) { f.innerHTML = `<div class="fb tip">Wähl eine Aussage und einen Beweis.</div>`; down(); return; }
      if (s === a[0] && e === a[1]) {
        sfx.win(); b.querySelectorAll("button").forEach((x) => (x.disabled = true)); $("[data-ok]", b).remove();
        f.innerHTML = `<div class="fb good"><i class="ti ti-check"></i> ${why}</div>`; down(); track(wrong); setTimeout(() => resolve(wrong), 2200); return;
      }
      wrong++; sfx.bad();
      f.innerHTML = `<div class="fb warn">${s === a[0] ? "Die Aussage ist verdächtig, aber der Beweis passt nicht." : wrongWhy[s] || "Diese Aussage passt zu allen Beweisen. Such weiter."}</div>`; down();
    };
  });
}

// Sort cards into three buckets, against the clock on normal and expert. Running out of time costs a star, never the game.
export function sortCards(root, { items, buckets, secs }) {
  return new Promise((resolve) => {
    const b = block(root), list = shuffle([...items]); let i = 0, wrong = 0, late = false, iv = 0;
    const limit = level() === "easy" ? 0 : level() === "expert" ? Math.round(secs * 0.65) : secs;
    let left = limit;
    b.innerHTML = `${limit ? `<div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><i class="ti ti-clock"></i><div class="meter" style="flex:1"><i style="width:100%;transition:width 1s linear"></i></div><b data-c style="min-width:44px;text-align:right">${limit} s</b></div>` : ""}<div data-t></div><div class="bk3">${buckets.map((x) => `<button class="btn" data-b="${x.id}"><i class="ti ${x.icon}"></i><b>${x.de}</b><span class="mut" style="margin:0">${x.sub}</span></button>`).join("")}</div><div data-f style="min-height:70px"></div>`;
    const draw = () => { $("[data-t]", b).innerHTML = `<div class="tick"><b>Ticket ${i + 1} von ${list.length} · ${list[i].from}</b>${list[i].de}</div>`; };
    if (limit) iv = setInterval(() => {
      if (!document.contains(b)) return clearInterval(iv);
      left--; $("[data-c]", b).textContent = Math.max(0, left) + " s"; const m = $(".meter i", b); m.style.width = Math.max(0, left / limit * 100) + "%"; if (left < limit * 0.3) m.style.background = "var(--m)";
      if (left <= 0) { clearInterval(iv); late = true; $("[data-f]", b).innerHTML = `<div class="fb tip">Die Zeit ist um. Mach in Ruhe weiter.</div>`; }
    }, 1000);
    draw();
    b.querySelectorAll("[data-b]").forEach((x) => (x.onclick = () => {
      const it = list[i], f = $("[data-f]", b);
      if (x.dataset.b !== it.a) { wrong++; sfx.bad(); f.innerHTML = `<div class="fb warn">${it.why}</div>`; return; }
      sfx.good(); f.innerHTML = "";
      if (++i < list.length) return draw();
      clearInterval(iv); track(wrong); $("[data-t]", b).innerHTML = ""; $(".bk3", b).remove();
      f.innerHTML = `<div class="fb good"><i class="ti ti-check"></i> Alle Tickets sortiert${limit && !late ? `, ${left} Sekunden übrig` : ""}.</div>`;
      setTimeout(() => resolve(wrong + (late ? 1 : 0)), 900);
    }));
  });
}
