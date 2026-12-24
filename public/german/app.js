// Work German practice app. Content lives in ./data, shared logic in ../engine.
// Design: one clear next step, 4 short colour-coded steps a day (words, grammar, speak, listen).
import { $, $$, esc, dayKey, addDays, shuffle, hashId, streakOf, toast } from "../engine/util.js";
import { gradeText, wordDiff, keywordHits, sim, clean } from "../engine/grade.js";
import { review, buildQueue, LEARNED_BOX } from "../engine/srs.js";
import { speak, canSpeak, canListen, listen, listenError, record, voicesFor } from "../engine/speech.js";
import { createStore, signIn, signOutUser, onUser, authMessage, auth } from "../engine/store.js";
import { mergeSaves } from "../berlin/sync.js";
import { UNITS } from "./data/words.js";
import { TOPICS } from "./data/grammar.js";
import { DRILLS, SHADOW } from "./data/speak.js";
import { DICTATION, DIALOGS } from "./data/listen.js";
import { PLACEMENT } from "./data/placement.js";

const LANG = "de-DE";
const LEVELS = ["A1", "A2", "B1"];
const store = createStore("de");
const berlinStore = createStore("berlin"); // Berlin game save, synced with the same Google sign-in

const WORDS = UNITS.flatMap((u) => u.words.map((w) => ({ ...w, unit: u.id })));
const WORD = Object.fromEntries(WORDS.map((w) => [w.id, w]));
const WORD_IDS = WORDS.map((w) => w.id);
const TOPIC = Object.fromEntries(TOPICS.map((t) => [t.id, t]));

// Section colours/icons (CSS classes cw/cg/cs/cl/cm/ci set --c, --c2, --c3).
const SEC = {
  words: { cls: "cw", icon: "cards", name: "Words" },
  grammar: { cls: "cg", icon: "puzzle", name: "Grammar" },
  speak: { cls: "cs", icon: "microphone", name: "Speak" },
  listen: { cls: "cl", icon: "headphones", name: "Listen" },
  mistakes: { cls: "cm", icon: "refresh", name: "Mistakes" },
  level: { cls: "ci", icon: "target-arrow", name: "Level check" },
};
const KIND_SEC = { word: "words", intro: "words", grammar: "grammar", speak: "speak", listen: "listen", placement: "level", mistake: "mistakes" };
const OPT_COLORS = ["var(--w)", "var(--g)", "var(--s)", "var(--l)"];

// ---------- state helpers ----------
const S = {
  profile: () => store.get("profile", { level: "", created: dayKey() }),
  settings: () => ({ rate: 0.9, newWords: 5, voice: "", ...store.get("settings", {}) }),
  cards: () => store.all("card/"),
  days: () => store.all("day/"),
  today: () => ({ items: 0, right: 0, steps: {}, ...store.get("day/" + dayKey(), {}) }),
  mistakes: () => store.all("mist/"),
  topic: (id) => ({ seen: 0, right: 0, recent: [], ...store.get("topic/" + id, {}) }),
  usage: () => store.get("usage", {}),
};
const levelIdx = () => Math.max(0, LEVELS.indexOf(S.profile().level || "A1"));
const atLevel = (x, extra = 0) => LEVELS.indexOf(x.level || "A1") <= levelIdx() + extra;

const dayWord = (n) => n + (n === 1 ? " day" : " days");
const nounLabel = (w) => (w.pos === "n" ? `${w.g} ${w.de}` : w.de);
const gTag = (w) => (w.pos === "n" ? `<span class="g-${esc(w.g)}">${esc(w.g)}</span> ` : "");
const say = (text, slow = false) => {
  const st = S.settings();
  return speak(text, { lang: LANG, rate: slow ? Math.max(0.55, st.rate - 0.3) : st.rate, voiceName: st.voice });
};
const sayBtn = (text, label = "Listen", slow = false) =>
  canSpeak() ? `<button class="say" type="button" data-say="${esc(text)}"${slow ? ' data-slow="1"' : ""}><i class="ti ti-${slow ? "player-play" : "volume"}"></i>${esc(label)}</button>` : "";

document.addEventListener("click", (e) => {
  const b = e.target.closest("[data-say]");
  if (b) { e.preventDefault(); say(b.dataset.say, b.dataset.slow === "1"); }
});

function topicStats(id) {
  const t = S.topic(id);
  const pct = t.recent.length ? Math.round((t.recent.filter(Boolean).length / t.recent.length) * 100) : 0;
  return { ...t, pct, mastered: t.recent.length >= 8 && pct >= 80 };
}
function logTopic(id, ok) {
  const t = S.topic(id);
  t.seen++; if (ok) t.right++;
  t.recent = [...t.recent, ok].slice(-10);
  store.set("topic/" + id, t);
}
const currentTopic = () => TOPICS.find((t) => atLevel(t, 1) && !topicStats(t.id).mastered) || TOPICS[TOPICS.length - 1];
function bumpUsage(id) { const u = S.usage(); u[id] = (u[id] || 0) + 1; store.set("usage", u); }
function leastUsed(pool, n) {
  const u = S.usage();
  return shuffle(pool).sort((a, b) => (u[a.id] || 0) - (u[b.id] || 0)).slice(0, n);
}

// Day record: any answered item makes the day active (streak).
function bumpDay(ok, patch = {}) {
  const d = { ...S.today(), ...patch };
  if (ok !== null) { d.items++; if (ok) d.right++; }
  store.set("day/" + dayKey(), d);
}
const activeMap = () => Object.fromEntries(Object.entries(S.days()).filter(([, d]) => d && d.items > 0).map(([k]) => [k, 1]));
function bestStreak() {
  let best = 0, run = 0, prev = "";
  for (const k of Object.keys(activeMap()).sort()) { run = prev && addDays(prev, 1) === k ? run + 1 : 1; best = Math.max(best, run); prev = k; }
  return best;
}

// ---------- mistakes ----------
function addMistake(kind, ref, item, your, right, why = "") {
  const key = "mist/" + hashId(kind + ":" + ref);
  const old = store.get(key);
  store.set(key, { kind, ref, item, your: String(your ?? ""), right: String(right ?? ""), why, d: dayKey(), n: 0, times: (old?.times || 0) + 1 });
}
function mistakeResult(key, ok) {
  const m = store.get(key);
  if (!m) return;
  if (!ok) store.set(key, { ...m, n: 0, d: dayKey() });
  else if (m.n + 1 >= 2) store.set(key, null); // right on 2 different days → gone
  else store.set(key, { ...m, n: m.n + 1, d: dayKey() });
}
const dueMistakes = () => Object.entries(S.mistakes()).filter(([, m]) => m.d < dayKey());

// ---------- header ----------
const SYNC = {
  local: ["device-floppy", "Saved here", ""], syncing: ["refresh", "Syncing…", "warn"], synced: ["cloud-check", "Synced", "ok"],
  offline: ["cloud-off", "Offline · saved here", "warn"], denied: ["cloud-lock", "Cloud blocked · saved here", "bad"],
};
function renderHeader() {
  $("#streakN").textContent = dayWord(streakOf(activeMap()));
  const signed = !!auth.currentUser;
  const [ic, txt, cls] = signed ? SYNC[store.status] || SYNC.local : ["device-floppy", "Not signed in · saved here", ""];
  $("#syncChip").className = "chip " + cls;
  $("#syncChip").innerHTML = `<i class="ti ti-${ic}"></i>${esc(txt)}`;
  $("#syncChip").title = store.status === "denied" ? "Firestore rules don't allow learn/{uid}/de yet. See firestore-rules-learn.md." : "";
  $("#authBtn").innerHTML = signed ? `<i class="ti ti-logout"></i><span>Sign out</span>` : `<i class="ti ti-login"></i><span>Sign in</span>`;
  $("#authBtn").title = signed ? auth.currentUser.email || "" : "Sign in with Google to sync phone and laptop";
  $("#themeBtn").innerHTML = `<i class="ti ti-${document.documentElement.dataset.theme === "dark" ? "sun" : "moon"}"></i>`;
}
store.onStatus(renderHeader);
$("#authBtn").onclick = async () => {
  if (auth.currentUser) { await Promise.all([store.flush(), berlinStore.flush()]); await signOutUser(); return; }
  try { await signIn(); } catch (e) { const m = authMessage(e.code); if (m) toast(m); }
};
$("#themeBtn").onclick = () => {
  const dark = document.documentElement.dataset.theme === "dark";
  document.documentElement.dataset.theme = dark ? "light" : "dark";
  localStorage.setItem("learn:theme", dark ? "light" : "dark");
  renderHeader();
};

let inSession = false;
let endSession = null;
onUser(async (user) => {
  await Promise.all([store.attach(user?.uid), berlinStore.attach(user?.uid)]);
  if (user && store.guestCount() > 0 &&
      confirm("You practised on this device before signing in. Move that progress into your account?")) store.importGuest();
  renderHeader();
  if (!inSession) route();
});
store.onChange(() => { renderHeader(); if (!inSession) route(); });
berlinStore.onChange(() => { if (!inSession && (location.hash.slice(1) || "today") === "today") route(); });

// ---------- exercise building blocks ----------
function umlautKeys(input) {
  const bar = document.createElement("div");
  bar.className = "keys";
  for (const ch of ["ä", "ö", "ü", "ß", "Ä", "Ö", "Ü"]) {
    const b = document.createElement("button");
    b.type = "button"; b.textContent = ch; b.setAttribute("aria-label", "Type " + ch);
    b.addEventListener("mousedown", (e) => e.preventDefault());
    b.onclick = () => {
      const s = input.selectionStart ?? input.value.length, e = input.selectionEnd ?? s;
      input.value = input.value.slice(0, s) + ch + input.value.slice(e);
      input.setSelectionRange(s + 1, s + 1); input.focus();
      input.dispatchEvent(new Event("input"));
    };
    bar.append(b);
  }
  return bar;
}

const FB_ICON = { right: "circle-check", near: "alert-circle", wrong: "arrow-back-up" };
function feedback(ex, result, title, lines = []) {
  const box = document.createElement("div");
  box.className = "fb " + result;
  box.innerHTML = `<i class="ti ti-${FB_ICON[result]}"></i><div><div class="t">${esc(title)}</div><div class="d">${lines.filter(Boolean).map((l) => `<div>${l}</div>`).join("")}</div></div>`;
  ex.append(box);
  return box;
}
const labelHtml = (sec, text) => `<span class="pill ${SEC[sec].cls}"><i class="ti ti-${SEC[sec].icon}"></i>${esc(text)}</span>`;

function mcView(ex, { sec, label, q, prompt, promptHtml, big = true, sub, sayText, opts, a, why }, cb) {
  ex.innerHTML = `${labelHtml(sec, label)}
    ${q ? `<p class="q">${esc(q)}</p>` : ""}
    <div class="${big ? "word" : "prompt"}">${promptHtml || esc(prompt)}</div>
    ${sub ? `<p class="muted" style="margin:0 0 10px">${esc(sub)}</p>` : ""}
    <div class="sayrow">${sayText ? sayBtn(sayText) : ""}</div>
    <div class="opts">${opts.map((o, i) => `<button class="opt" data-i="${i}"><kbd style="background:${OPT_COLORS[i % 4]}">${i + 1}</kbd>${esc(o)}</button>`).join("")}</div>`;
  const btns = $$(".opt", ex);
  const choose = (i) => {
    if (btns[0].disabled) return;
    btns.forEach((b) => (b.disabled = true));
    btns[a].classList.add("right");
    const ok = i === a;
    if (!ok) btns[i].classList.add("wrong");
    feedback(ex, ok ? "right" : "wrong", ok ? "Richtig!" : "Not quite. It's: " + opts[a], [why ? esc(why) : ""]);
    cb(ok, opts[i]);
  };
  btns.forEach((b) => (b.onclick = () => choose(+b.dataset.i)));
  ex._keys = (e) => { const n = +e.key; if (n >= 1 && n <= opts.length) choose(n - 1); };
}

function typeView(ex, { sec, label, q, prompt, promptHtml, big = false, sub, sayHtml, placeholder = "Type in German", answers, check, why, multiline }, cb) {
  const tag = multiline ? "textarea" : "input";
  ex.innerHTML = `${labelHtml(sec, label)}
    ${q ? `<p class="q">${esc(q)}</p>` : ""}
    <div class="${big ? "word" : "prompt"}">${promptHtml || esc(prompt)}</div>
    ${sub ? `<p class="muted" style="margin:0 0 10px">${esc(sub)}</p>` : ""}
    <div class="sayrow">${sayHtml || ""}</div>
    <${tag} class="in" autocomplete="off" autocapitalize="off" spellcheck="false" lang="de" placeholder="${esc(placeholder)}"></${tag}>
    <div class="err" role="alert"></div>
    <div class="next"><button class="btn main go">Check</button></div>`;
  const input = $(".in", ex), err = $(".err", ex), go = $(".go", ex);
  input.after(umlautKeys(input));
  setTimeout(() => input.focus(), 50);
  input.oninput = () => (err.textContent = "");
  const submit = () => {
    if (go.disabled) return;
    if (!input.value.trim()) { err.textContent = "Type an answer first."; input.focus(); return; }
    go.disabled = true; input.readOnly = true; go.parentElement.remove();
    const r = check ? check(input.value) : gradeText(input.value, answers);
    const title = r.result === "right" ? "Richtig!" : r.result === "near" ? "Almost!" : "Not quite.";
    const lines = (r.notes || []).filter(Boolean).map(esc);
    if (r.result !== "right" && !r.hideAnswer) lines.push("Answer: <strong>" + esc(clean(r.best)) + "</strong>");
    if (why) lines.push(esc(why));
    if (r.extraHtml) lines.push(r.extraHtml);
    feedback(ex, r.result, title, lines);
    cb(r.result, input.value, r);
  };
  go.onclick = submit;
  input.onkeydown = (e) => { if (e.key === "Enter" && !multiline) { e.preventDefault(); e.stopPropagation(); submit(); } };
}

function orderView(ex, { sec, label, en, words, answers, why }, cb) {
  let picked = [], done = false;
  const pool = shuffle(words.map((w, i) => ({ w, i })));
  ex.innerHTML = `${labelHtml(sec, label)}
    <p class="q">Build the sentence</p>
    <div class="prompt">${esc(en || "")}</div>
    <div class="chunks" id="ans" aria-label="Your sentence"></div>
    <div class="chunks" id="pool"></div>
    <div class="err" role="alert"></div>
    <div class="next"><button class="btn ghost" id="clr">Clear</button><button class="btn main go">Check</button></div>`;
  const draw = () => {
    $("#ans", ex).innerHTML = picked.map((p, k) => `<button class="chunk" data-k="${k}">${esc(p.w)}</button>`).join("");
    $("#pool", ex).innerHTML = pool.filter((p) => !picked.includes(p)).map((p) => `<button class="chunk" data-i="${p.i}">${esc(p.w)}</button>`).join("");
    $$("#ans .chunk", ex).forEach((b) => (b.onclick = () => { if (!done) { picked.splice(+b.dataset.k, 1); draw(); } }));
    $$("#pool .chunk", ex).forEach((b) => (b.onclick = () => { if (!done) { picked.push(pool.find((p) => p.i === +b.dataset.i)); $(".err", ex).textContent = ""; draw(); } }));
  };
  draw();
  $("#clr", ex).onclick = () => { if (!done) { picked = []; draw(); } };
  $(".go", ex).onclick = () => {
    if (done) return;
    if (picked.length < words.length) { $(".err", ex).textContent = "Use all the words first."; return; }
    done = true; $(".go", ex).parentElement.remove();
    const sentence = picked.map((p) => p.w).join(" ");
    const norm = (s) => clean(s).replace(/[.!?]$/, "").toLowerCase();
    const ok = answers.some((a) => norm(a) === norm(sentence));
    const others = answers.filter((a) => norm(a) !== norm(sentence));
    feedback(ex, ok ? "right" : "wrong", ok ? "Richtig!" : "Not quite.", [
      ok && others.length ? "Also correct: " + others.map(esc).join(" / ") : "",
      !ok ? "Answer: <strong>" + esc(answers[0]) + "</strong>" : "",
      why ? esc(why) : "",
      sayBtn(answers[0]),
    ]);
    cb(ok, sentence);
  };
}

// ---------- tasks ----------
const resultToGrade = (r) => (r === "right" ? "good" : r === "near" ? "hard" : "again");
const reviewCard = (id, grade, kind) => store.set("card/" + id, review(store.get("card/" + id), grade, kind));

const T = {
  intro: (w) => ({
    kind: "intro",
    render(ex, done) {
      const unit = UNITS.find((u) => u.id === w.unit);
      ex.innerHTML = `${labelHtml("words", "New word · " + (unit?.title || ""))}
        <div class="newcard" style="margin-top:18px">
          <div class="word">${gTag(w)}${esc(w.de)}</div>
          ${w.pos === "n" && w.pl ? `<p class="muted" style="margin:0">Plural: die ${esc(w.pl)}</p>` : ""}
          ${w.forms ? `<p class="muted" style="margin:0">${esc(w.forms)}${w.sep ? " · separable" : ""}</p>` : ""}
          <p style="font-size:22px;font-weight:600;margin:12px 0">${esc(w.en)}</p>
          ${w.ex ? `<p style="margin:0"><em>${esc(w.ex)}</em></p><p class="muted small" style="margin:2px 0 0">${esc(w.exEn || "")}</p>` : ""}
          <div class="sayrow" style="margin-bottom:0">${sayBtn(nounLabel(w))}${w.ex ? sayBtn(w.ex, "Example") : ""}</div>
        </div>
        <div class="next"><button class="btn main" id="got">Got it</button></div>`;
      say(nounLabel(w));
      $("#got", ex).onclick = () => done({ auto: true });
      setTimeout(() => $("#got", ex)?.focus(), 50);
    },
  }),

  recognize: (w, label = "Word review") => ({
    kind: "word",
    render(ex, done) {
      const others = shuffle(WORDS.filter((x) => x.id !== w.id && x.en !== w.en && x.pos === w.pos)).slice(0, 3).map((x) => x.en);
      const opts = shuffle([w.en, ...others]);
      mcView(ex, { sec: "words", label, q: "What does it mean?", promptHtml: gTag(w) + esc(w.de), sayText: nounLabel(w), opts, a: opts.indexOf(w.en) }, (ok, your) => {
        reviewCard(w.id, ok ? "good" : "again", "recognize");
        if (!ok) addMistake("word", w.id, null, your, nounLabel(w) + " = " + w.en);
        done({ ok, requeue: !ok });
      });
    },
  }),

  recall: (w, label = "Word review") => ({
    kind: "word",
    render(ex, done) {
      const isNoun = w.pos === "n";
      typeView(ex, {
        sec: "words", label, big: true,
        q: isNoun ? "Write it in German, with der / die / das" : "Write it in German",
        prompt: w.en, sub: w.pos === "v" ? "verb" : "",
        check: (input) => {
          if (!isNoun) return gradeText(input, [w.de], { fuzzy: true });
          const m = clean(input).match(/^(der|die|das)\s+(.+)$/i);
          const r = gradeText(m ? m[2] : input, [w.de], { fuzzy: true });
          if (!m) return { result: "wrong", best: nounLabel(w), notes: [r.result !== "wrong" ? "Right word. Always learn it with its article." : ""] };
          if (m[1].toLowerCase() !== w.g) return { result: "wrong", best: nounLabel(w), notes: [r.result !== "wrong" ? `Right word, but it's ${w.g}.` : ""] };
          return { ...r, best: nounLabel(w) };
        },
      }, (result, your) => {
        reviewCard(w.id, resultToGrade(result), "recall");
        if (result === "wrong") addMistake("word", w.id, null, your, nounLabel(w) + " = " + w.en);
        $(".fb .d", ex)?.insertAdjacentHTML("beforeend", `<div style="margin-top:6px">${sayBtn(nounLabel(w))}</div>`);
        done({ ok: result !== "wrong", requeue: result === "wrong" });
      });
    },
  }),

  article: (w, label = "der, die or das?") => ({
    kind: "word",
    render(ex, done) {
      const opts = ["der", "die", "das"];
      mcView(ex, { sec: "words", label, q: w.en, prompt: w.de, opts, a: opts.indexOf(w.g), why: w.pl ? `Plural: die ${w.pl}` : "" }, (ok, your) => {
        if (!ok) { reviewCard(w.id, "again", "recognize"); addMistake("article", w.id, null, your + " " + w.de, nounLabel(w)); }
        done({ ok, requeue: !ok });
      });
    },
  }),

  grammar: (topicId, item, mistakeKey) => ({
    kind: mistakeKey ? "mistake" : "grammar",
    render(ex, done) {
      const topic = TOPIC[topicId];
      const sec = mistakeKey ? "mistakes" : "grammar";
      const label = (mistakeKey ? "Retest · " : "") + (topic?.title || "Grammar");
      const finish = (ok, your) => {
        if (mistakeKey) mistakeResult(mistakeKey, ok);
        else {
          logTopic(topicId, ok);
          if (!ok) addMistake("grammar", topicId + ":" + (item.q || item.a?.[0]), { topicId, item }, your, item.t === "mc" ? item.opts[item.a] : item.a[0], item.why);
        }
        done({ ok });
      };
      if (item.t === "mc") mcView(ex, { sec, label, q: "Choose the right one", prompt: item.q, big: false, opts: item.opts, a: item.a, why: item.why }, finish);
      else if (item.t === "type") typeView(ex, { sec, label, q: "Fill the gap", prompt: item.q, answers: item.a, why: item.why, placeholder: "Missing word" }, (r, your) => finish(r !== "wrong", your));
      else orderView(ex, { sec, label, en: item.en, words: item.words, answers: item.a, why: item.why }, finish);
    },
  }),

  wordMistake: (key, m) => ({
    kind: "mistake",
    render(ex, done) {
      const w = WORD[m.ref];
      if (!w) { store.set(key, null); return done({ auto: true }); }
      const t = m.kind === "article" ? T.article(w, "Retest · der, die or das?") : T.recall(w, "Retest · word");
      t.render(ex, (res) => { mistakeResult(key, res.ok); done({ ok: res.ok }); });
    },
  }),

  speakDrill: (d) => ({
    kind: "speak",
    render(ex, done) {
      bumpUsage(d.id);
      ex.innerHTML = `${labelHtml("speak", "Speaking · " + d.title)}
        <div class="prompt" style="margin-top:18px">${esc(d.prompt)}</div>
        <p class="muted" style="margin:0">${esc(d.en)}</p>
        <div class="sayrow">${sayBtn(d.prompt, "Hear the question")}</div>
        <div class="hints">${(d.hints || []).map((h) => `<span>${esc(h)}</span>`).join("")}</div>
        ${canListen() ? `<div class="next" style="margin:0 0 12px"><button class="btn main" id="mic"><i class="ti ti-microphone"></i>Speak your answer</button></div><p class="small muted" id="live"></p>`
          : `<p class="small muted">This browser can't turn speech into text. Say it out loud, then type it.</p>`}
        <textarea class="in" lang="de" placeholder="Your answer appears here. You can type or fix it too."></textarea>
        <div class="err" role="alert"></div>
        <div class="next"><button class="btn ghost" id="skip">Show the model</button><button class="btn main go">Check</button></div>`;
      const ta = $("textarea", ex), err = $(".err", ex), go = $(".go", ex);
      ta.after(umlautKeys(ta));
      ta.oninput = () => (err.textContent = "");
      wireMic(ex, ta);
      const finish = (skipped) => {
        if (go.disabled) return;
        if (!skipped && !ta.value.trim()) { err.textContent = "Say or type your answer first."; return; }
        go.disabled = true; go.parentElement.remove();
        const k = keywordHits(ta.value, d.keywords || []);
        const result = skipped ? "near" : k.pct >= 60 ? "right" : k.pct >= 30 ? "near" : "wrong";
        feedback(ex, result, skipped ? "Here's a model answer" : result === "right" ? "Gut gemacht!" : "Good try. Keep going.", [
          skipped ? "" : `You used: ${k.hits.map(esc).join(", ") || "none of the key words"}${k.missing.length ? ` · try adding: ${k.missing.map(esc).join(", ")}` : ""}`,
          `Model: <em>${esc(d.model)}</em>`,
          `<div style="margin-top:6px;display:flex;gap:8px;flex-wrap:wrap">${sayBtn(d.model, "Hear it")}${sayBtn(d.model, "Slow", true)}</div>`,
          "Now say the model out loud twice.",
        ]);
        done({ ok: result !== "wrong" });
      };
      go.onclick = () => finish(false);
      $("#skip", ex).onclick = () => finish(true);
    },
  }),

  shadow: (s) => ({
    kind: "speak",
    render(ex, done) {
      bumpUsage(s.id);
      ex.innerHTML = `${labelHtml("speak", "Listen and repeat")}
        <div class="prompt" style="margin-top:18px">${esc(s.de)}</div>
        <p class="muted" style="margin:0">${esc(s.en)}</p>
        <div class="sayrow">${sayBtn(s.de)}${sayBtn(s.de, "Slow", true)}</div>
        <div class="next" style="margin-top:0">${canListen() ? `<button class="btn main" id="mic"><i class="ti ti-microphone"></i>Repeat it</button>` : `<button class="btn main" id="rec"><i class="ti ti-microphone"></i>Record yourself</button>`}</div>
        <p class="small muted" id="live"></p><div id="out"></div>`;
      say(s.de);
      let reported = false;
      const report = (ok) => { if (!reported) { reported = true; done({ ok }); } };
      if (canListen()) {
        let busy = false;
        $("#mic", ex).onclick = async () => {
          if (busy) return; busy = true;
          $("#live", ex).textContent = "Listening…";
          try {
            const r = await listen({ lang: LANG, onInterim: (t) => ($("#live", ex).textContent = t) });
            const best = [r.text, ...(r.alts || [])].reduce((a, b) => (sim(b, s.de) > sim(a, s.de) ? b : a), r.text);
            const score = sim(best, s.de);
            const result = score >= 80 ? "right" : score >= 60 ? "near" : "wrong";
            const diff = wordDiff(best, s.de).map((p) => `<span class="${p.ok ? "" : "miss"}">${esc(p.w)}</span>`).join(" ");
            $("#out", ex).innerHTML = "";
            feedback($("#out", ex), result, `${score}% match`, [`I heard: <em>${esc(best)}</em>`, `<div class="diff">${diff}</div>`,
              result === "right" ? "" : "Underlined words weren't clear. Listen again and repeat."]);
            $("#mic", ex).innerHTML = `<i class="ti ti-microphone"></i>Try again`;
            report(result !== "wrong");
          } catch (e) { $("#live", ex).textContent = listenError(e.message); }
          finally { busy = false; }
        };
      } else {
        $("#rec", ex).onclick = async () => {
          try {
            const r = await record(8000);
            $("#rec", ex).innerHTML = `<i class="ti ti-player-stop"></i>Stop`;
            $("#rec", ex).onclick = async () => {
              const url = await r.stop();
              $("#out", ex).innerHTML = `<audio controls src="${url}"></audio><div class="next"><button class="btn" id="bad">Not yet</button><button class="btn main" id="good">Sounded right</button></div>`;
              $("#good", ex).onclick = () => { $("#out .next", ex)?.remove(); report(true); };
              $("#bad", ex).onclick = () => { $("#out .next", ex)?.remove(); report(false); };
            };
          } catch { toast("The microphone is blocked. Allow it in the site settings."); }
        };
      }
    },
  }),

  dictation: (d, mistakeKey) => ({
    kind: mistakeKey ? "mistake" : "listen",
    render(ex, done) {
      if (!mistakeKey) bumpUsage(d.id);
      typeView(ex, {
        sec: mistakeKey ? "mistakes" : "listen", label: (mistakeKey ? "Retest · " : "") + "Listen and write",
        q: "Write what you hear", prompt: "", promptHtml: `<i class="ti ti-headphones" style="font-size:54px;color:var(--l)"></i>`,
        sayHtml: `${sayBtn(d.de, "Play")}${sayBtn(d.de, "Slow", true)}`, placeholder: "Write the sentence",
        check: (input) => {
          const score = sim(input, d.de);
          const diff = wordDiff(input, d.de).map((p) => `<span class="${p.ok ? "" : "miss"}">${esc(p.w)}</span>`).join(" ");
          const exact = gradeText(input, [d.de]);
          const result = exact.result === "right" ? "right" : score >= 75 ? "near" : "wrong";
          return { result, best: d.de, hideAnswer: true, notes: [`${score}% match`], extraHtml: `<div class="diff" style="font-size:18px">${diff}</div><div class="small">${esc(d.en)}</div>` };
        },
      }, (result, your) => {
        if (mistakeKey) mistakeResult(mistakeKey, result !== "wrong");
        else if (result === "wrong") addMistake("dict", d.id, d, your, d.de);
        done({ ok: result !== "wrong" });
      });
      setTimeout(() => say(d.de), 300);
    },
  }),

  placement: (q, i, answers) => ({
    kind: "placement",
    render(ex, done) {
      mcView(ex, { sec: "level", label: `Level check · ${i + 1} of ${PLACEMENT.length}`, q: "Choose the best answer", prompt: q.q, big: false, opts: q.opts, a: q.a }, (ok) => {
        answers.push({ level: q.level, ok });
        done({ ok, noLog: true });
      });
    },
  }),
};

function wireMic(ex, ta) {
  const mic = $("#mic", ex);
  if (!mic) return;
  let rec = null;
  mic.onclick = async () => {
    if (rec) { rec.stop?.(); return; }
    mic.innerHTML = `<i class="ti ti-player-stop"></i>Stop`;
    $("#live", ex).textContent = "Listening…";
    const before = ta.value.trim();
    try {
      rec = listen({ lang: LANG, maxMs: 30000, onInterim: (t) => (ta.value = (before + " " + t).trim()) });
      const r = await rec;
      ta.value = (before + " " + r.text).trim();
      $("#live", ex).textContent = "";
    } catch (e) { $("#live", ex).textContent = listenError(e.message); }
    finally { rec = null; mic.innerHTML = `<i class="ti ti-microphone"></i>Speak your answer`; }
  };
}

function mistakeTask(key, m) {
  if (m.kind === "word" || m.kind === "article") return T.wordMistake(key, m);
  if (m.kind === "grammar" && m.item?.item) return T.grammar(m.item.topicId, m.item.item, key);
  if (m.kind === "dict" && m.item) return T.dictation(m.item, key);
  return null;
}

// ---------- today's 4 steps ----------
function planSteps() {
  const cards = S.cards();
  const st = S.settings();
  const { due, fresh } = buildQueue(cards, WORD_IDS, { dueLimit: 8, newLimit: st.newWords });
  const words = [];
  fresh.forEach((id) => words.push(T.intro(WORD[id]), T.recognize(WORD[id], "New word")));
  due.forEach((id, k) => {
    const w = WORD[id];
    words.push(cards[id].box <= 1 ? T.recognize(w) : T.recall(w));
    if (w.pos === "n" && k % 3 === 2) words.push(T.article(w));
  });
  const topic = currentTopic();
  const grammar = [
    ...shuffle(topic.items).slice(0, 5).map((it) => T.grammar(topic.id, it)),
    ...dueMistakes().slice(0, 3).map(([k, m]) => mistakeTask(k, m)).filter(Boolean),
  ];
  const odd = new Date().getDate() % 2;
  const drill = leastUsed(DRILLS.filter((d) => atLevel(d)), 1)[0];
  const speakTasks = odd && drill ? [T.speakDrill(drill)] : leastUsed(SHADOW.filter((s) => atLevel(s)), 2).map(T.shadow);
  const listenTasks = leastUsed(DICTATION.filter((d) => atLevel(d)), 2).map((d) => T.dictation(d));
  const done = S.today().steps || {};
  const steps = [
    { k: "words", title: "Words", sub: words.length ? `${fresh.length} new · ${due.length} to review` : "Nothing due today", mins: Math.max(1, Math.round(words.length * 0.35)), tasks: words },
    { k: "grammar", title: "Grammar", sub: topic.title, mins: 3, tasks: grammar },
    { k: "speak", title: "Speak", sub: odd && drill ? drill.title : "Repeat 2 sentences", mins: 2, tasks: speakTasks },
    { k: "listen", title: "Listen", sub: "Write 2 sentences you hear", mins: 2, tasks: listenTasks },
  ];
  steps.forEach((s) => (s.done = !!done[s.k] || !s.tasks.length));
  return steps;
}

function startStep(step) {
  if (!step) return;
  runSession(step.tasks, {
    sec: step.k,
    onFinish: ({ results, stopped, mins }) => {
      if (stopped) { route(); return; }
      const t = S.today();
      const steps = { ...(t.steps || {}), [step.k]: true };
      const all = planSteps().every((s) => s.done || steps[s.k]);
      bumpDay(null, { steps, session: t.session || all, mins: (t.mins || 0) + mins });
      showStepDone(step, results, all);
    },
  });
}

function startShort() {
  const cards = S.cards();
  const { due, fresh } = buildQueue(cards, WORD_IDS, { dueLimit: 4, newLimit: 1 });
  const tasks = [];
  fresh.forEach((id) => tasks.push(T.intro(WORD[id]), T.recognize(WORD[id], "New word")));
  due.forEach((id) => tasks.push(cards[id].box <= 1 ? T.recognize(WORD[id]) : T.recall(WORD[id])));
  const topic = currentTopic();
  tasks.push(...shuffle(topic.items).slice(0, 2).map((it) => T.grammar(topic.id, it)));
  tasks.push(...leastUsed(SHADOW.filter((s) => atLevel(s)), 1).map(T.shadow));
  runSession(tasks, {
    sec: "words",
    onFinish: ({ results, stopped, mins }) => {
      if (stopped) { route(); return; }
      const t = S.today();
      bumpDay(null, { session: true, short: true, mins: (t.mins || 0) + mins });
      showStepDone({ k: "short", title: "5-minute version" }, results, true);
    },
  });
}

function showStepDone(step, results, all) {
  const right = results.filter((r) => r.ok).length;
  const next = planSteps().find((s) => !s.done && s.k !== step.k);
  $("#view").innerHTML = `<div class="card celebrate">
      <div class="ico solid cok"><i class="ti ti-${all ? "trophy" : "circle-check"}"></i></div>
      <h1>${all ? "Today is done. Super!" : esc(step.title) + " done!"}</h1>
      <p class="muted" style="font-size:18px">${right} of ${results.length} right${all ? ` · streak: ${dayWord(streakOf(activeMap()))}` : ""}</p>
      ${next && !all ? `<div class="hero ${SEC[next.k].cls}" style="margin-top:22px;text-align:left">
          <div class="big"><i class="ti ti-${SEC[next.k].icon}"></i></div>
          <div><small>Up next · ${next.mins} min</small><h1>${esc(next.title)}</h1><p>${esc(next.sub)}</p></div>
          <div class="act"><button class="btn white" id="goNext"><i class="ti ti-player-play"></i>Start</button><a class="btn ghost" href="#today">Take a break</a></div></div>`
        : `<div class="next"><a class="btn main cok" href="#today">Back to Today</a></div>`}
    </div>`;
  $("#goNext")?.addEventListener("click", () => startStep(next));
  renderHeader();
}

// ---------- session runner ----------
function runSession(tasks, { sec = "grammar", onFinish } = {}) {
  inSession = true;
  const view = $("#view");
  const started = Date.now();
  const results = [];
  const requeued = new Set();
  let i = 0;
  const keyHandler = (e) => {
    const ex = $("#ex");
    if (!ex) return;
    if (e.key === "Enter" && $("#next")) { e.preventDefault(); $("#next").click(); return; }
    if (e.key === "Escape") { finish(true); return; }
    if (ex._keys && !["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) ex._keys(e);
  };
  const cleanup = () => { document.removeEventListener("keydown", keyHandler); inSession = false; endSession = null; window.speechSynthesis?.cancel(); };
  endSession = cleanup;
  document.addEventListener("keydown", keyHandler);

  function show() {
    if (i >= tasks.length) return finish(false);
    const t = tasks[i];
    const tsec = SEC[KIND_SEC[t.kind]] || SEC[sec] || SEC.grammar;
    view.innerHTML = `<div class="exhead ${tsec.cls}">
        <button class="btn sm icon" id="quit" aria-label="Stop"><i class="ti ti-x"></i></button>
        <div class="bar"><i style="width:${Math.max(4, Math.round((i / tasks.length) * 100))}%"></i></div>
        <span class="pill">${i + 1} / ${tasks.length}</span></div>
      <div class="stage ${tsec.cls}" id="ex"></div>`;
    $("#quit").onclick = () => finish(true);
    const ex = $("#ex");
    t.render(ex, (res) => {
      if (res.auto) { i++; return show(); }
      if (res.ok !== undefined && !res.noLog) bumpDay(res.ok);
      results.push({ kind: t.kind, ok: res.ok });
      if (res.requeue && !requeued.has(t)) { requeued.add(t); tasks.push(t); }
      ex._keys = null;
      const nx = document.createElement("div");
      nx.className = "next";
      nx.innerHTML = `<button class="btn main" id="next">${i + 1 >= tasks.length ? "Finish" : "Next"} <i class="ti ti-arrow-right"></i></button>`;
      ex.append(nx);
      $("#next").onclick = () => { i++; show(); };
      setTimeout(() => $("#next")?.focus({ preventScroll: true }), 30);
      nx.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });
  }

  function finish(stopped) {
    cleanup();
    const mins = Math.max(1, Math.round((Date.now() - started) / 60000));
    if (onFinish) return onFinish({ results, stopped, mins });
    if (stopped) return route();
    const right = results.filter((r) => r.ok).length;
    const s = SEC[sec] || SEC.grammar;
    const here = location.hash.slice(1).split("/")[0] || "today";
    view.innerHTML = `<div class="card celebrate"><div class="ico solid cok"><i class="ti ti-circle-check"></i></div>
      <h1>Practice done!</h1><p class="muted" style="font-size:18px">${right} of ${results.length} right · ${mins} min</p>
      <div class="next"><a class="btn" href="#today">Today</a>${dueMistakes().length ? `<a class="btn main cm" href="#mistakes">Mistakes (${dueMistakes().length})</a>` : `<button class="btn main ${s.cls}" id="again">More ${esc(s.name.toLowerCase())}</button>`}</div></div>`;
    $("#again")?.addEventListener("click", () => { location.hash = "#" + here; route(); });
    renderHeader();
  }

  if (!tasks.length) return finish(false);
  show();
}

// ---------- Berlin game: pick a chapter from the board ----------
// The game saves in this browser (localStorage "berlin:save", same site), so the board can read and mark chapters.
const BERLIN = [
  { n: 1, title: "Ankunft", sub: "Ticket, U-Bahn, Späti, flat", level: "A1" },
  { n: 2, title: "Anmeldung", sub: "Bürgeramt, form, waiting number", level: "A1" },
  { n: 3, title: "Erster Arbeitstag", sub: "Office, du/Sie, stand-up", level: "A1–A2" },
  { n: 4, title: "Das Konto", sub: "Bank, modal verbs, IBAN", level: "A2" },
  { n: 5, title: "Der Kunde", sub: "Phone, formal e-mail, Perfekt", level: "A2" },
  { n: 6, title: "Der verschwundene Laptop", sub: "Detective case, weil, clues", level: "A2+" },
  { n: 7, title: "Das Angebot", sub: "Server room, salary talk, roof party", level: "B1" },
  { n: 8, title: "Jetzt hilfst du", sub: "Teach Karim, translate, memory test", level: "B1" },
];
const berlinLocal = () => { try { return JSON.parse(localStorage.getItem("berlin:save") || "{}"); } catch { return {}; } };
const berlinSave = () => (auth.currentUser ? mergeSaves(berlinLocal(), berlinStore.get("save")) : berlinLocal());
const berlinDone = () => { const s = berlinSave(), d = { ...(s.f?.done ? { 1: true } : {}), ...(s.done || {}) }; return Object.fromEntries(Object.entries(d).filter(([, v]) => v)); };
function berlinToggle(n) {
  const b = berlinSave(), on = !berlinDone()[n];
  b.done = { ...(b.done || {}), [n]: on }; // false (not deleted) so an undo also wins on other devices
  if (n === 1 && !on && b.f) b.f = { ...b.f, done: false };
  b.at = Date.now();
  localStorage.setItem("berlin:save", JSON.stringify(b));
  if (auth.currentUser) berlinStore.set("save", b);
}
function berlinCard() {
  const done = berlinDone(), next = (BERLIN.find((c) => !done[c.n]) || BERLIN[0]).n;
  return `<div class="card bgame"><div class="bhead"><span class="bico"><i class="ti ti-building-castle"></i></span><div><h2>Berlin game</h2><small>${Object.keys(done).length} of ${BERLIN.length} chapters done · pick any chapter</small></div><a class="btn main ci" href="../berlin/?ch=${next}"><i class="ti ti-player-play"></i>Play chapter ${next}</a></div>
    <div class="bchs">${BERLIN.map((c) => `<div class="bch ${done[c.n] ? "done" : ""}"><a href="../berlin/?ch=${c.n}"><span class="num">${done[c.n] ? '<i class="ti ti-check"></i>' : c.n}</span><span><b>${esc(c.title)}</b><small>${esc(c.level)} · ${esc(c.sub)}</small></span></a><button class="mk" data-bch="${c.n}">${done[c.n] ? "Done · undo" : "Mark done"}</button></div>`).join("")}</div></div>`;
}

// ---------- views ----------
const statTile = (cls, icon, big, small) => `<div class="stat ${cls}"><i class="ti ti-${icon}"></i><div><b>${esc(big)}</b><span>${esc(small)}</span></div></div>`;

const views = {
  today() {
    const p = S.profile();
    const steps = planSteps();
    const next = steps.find((s) => !s.done);
    const total = steps.reduce((a, s) => a + s.mins, 0);
    const left = steps.filter((s) => !s.done).reduce((a, s) => a + s.mins, 0);
    const pct = total ? Math.round(((total - left) / total) * 100) : 100;
    const cards = S.cards();
    const learned = WORDS.filter((w) => (cards[w.id]?.box || 0) >= LEARNED_BOX).length;
    const mastered = TOPICS.filter((t) => topicStats(t.id).mastered).length;
    const streak = streakOf(activeMap());
    const hero = !p.level
      ? `<div class="hero ci"><div class="big"><i class="ti ti-target-arrow"></i></div>
          <div><small>Start here · 5 minutes</small><h1>Find your level</h1><p>18 quick questions so Today fits you.</p></div>
          <div class="act"><a class="btn white" href="#level"><i class="ti ti-player-play"></i>Start</a><button class="btn ghost" id="skipLevel">Skip, I'm A1</button></div></div>`
      : next
        ? `<div class="hero ${SEC[next.k].cls}"><div class="big"><i class="ti ti-${SEC[next.k].icon}"></i></div>
          <div><small>Up next · ${next.mins} min</small><h1>${esc(next.title)}: ${esc(next.sub)}</h1><p>${left} min left today. One small step at a time.</p></div>
          <div class="act"><button class="btn white" id="startNext"><i class="ti ti-player-play"></i>Start</button><button class="btn ghost" id="shortDay">Tired? 5-minute version</button></div></div>`
        : `<div class="hero done"><div class="big"><i class="ti ti-trophy"></i></div>
          <div><small>All 4 steps done</small><h1>Today is done. Super!</h1><p>Your streak is safe. Want more? Pick a tile below.</p></div></div>`;
    return `${hero}
      <div class="plan">
        <div class="card timer"><div class="ring" style="--p:${pct}"><div><b>${left}</b><span>min left of ${total}</span></div></div>
          <p>Only one step at a time.<br>Stop whenever you need to.</p></div>
        <div class="card steps"><h2>Today's 4 small steps</h2>
          ${steps.map((s) => `<div class="step ${SEC[s.k].cls} ${s.done ? "done" : s === next ? "now" : ""}" data-step="${s.k}" role="button" tabindex="0">
              <span class="chk">${s.done ? '<i class="ti ti-check"></i>' : ""}</span>
              <span class="ico"><i class="ti ti-${SEC[s.k].icon}"></i></span>
              <div><b>${esc(s.title)}</b><small>${esc(s.sub)}</small></div><span class="min">${s.done ? "done" : s.mins + " min"}</span></div>`).join("")}
          <div class="reward"><i class="ti ti-gift"></i><span>${next ? `Finish all 4 to make it ${dayWord(streak + (S.today().items ? 0 : 1))} in a row.` : "Reward unlocked: your streak is safe today."}</span></div>
        </div>
      </div>
      <div class="tiles">
        <a class="tile" style="background:var(--w)" href="#words"><i class="ti ti-cards"></i><h3>Words</h3><p>${learned} of ${WORDS.length} learned</p></a>
        <a class="tile" style="background:var(--g)" href="#grammar"><i class="ti ti-puzzle"></i><h3>Grammar</h3><p>${mastered} of ${TOPICS.length} topics</p></a>
        <a class="tile" style="background:var(--s)" href="#speak"><i class="ti ti-microphone"></i><h3>Speak</h3><p>${DRILLS.length} tasks · repeat drills</p></a>
        <a class="tile" style="background:var(--l)" href="#listen"><i class="ti ti-headphones"></i><h3>Listen</h3><p>Dictation · ${DIALOGS.length} dialogs</p></a>
      </div>
      <div class="stats">
        ${statTile("cs", "flame", dayWord(streak), "streak · best " + bestStreak())}
        ${statTile("cw", "cards", learned + " / " + WORDS.length, "words learned")}
        ${statTile("cm", "refresh", Object.keys(S.mistakes()).length, "mistakes to fix")}
        ${statTile("ci", "target-arrow", p.level || "—", "level · goal B1")}
      </div>
      ${berlinCard()}`;
  },

  words(unitId) {
    const cards = S.cards();
    if (unitId) {
      const u = UNITS.find((x) => x.id === unitId);
      if (!u) return `<a class="back" href="#words"><i class="ti ti-arrow-left"></i>Units</a><div class="card">Unit not found.</div>`;
      return `<a class="back" href="#words"><i class="ti ti-arrow-left"></i>All units</a>
        <div class="banner cw"><span class="ico"><i class="ti ti-cards"></i></span><div><h1>${esc(u.title)}</h1><p>${esc(u.en)} · ${esc(u.level)} · ${u.words.length} words</p></div>
          <button class="btn main" id="practiceUnit"><i class="ti ti-player-play"></i>Practise</button></div>
        <div class="list">${u.words.map((w) => {
          const c = cards[w.id];
          const [txt, cls] = !c || c.box === 0 ? ["new", ""] : c.box >= LEARNED_BOX ? ["learned", "cok"] : ["learning", "cw"];
          return `<div><div class="grow"><b style="font-size:17px">${gTag(w)}${esc(w.de)}</b>${w.pos === "n" && w.pl ? ` <span class="muted small">· die ${esc(w.pl)}</span>` : ""}
            <div class="small muted">${esc(w.en)}${w.forms ? " · " + esc(w.forms) : ""}</div></div>
            <span class="pill ${cls}">${txt}</span>${canSpeak() ? `<button class="btn sm icon" data-say="${esc(nounLabel(w))}" aria-label="Listen"><i class="ti ti-volume"></i></button>` : ""}</div>`;
        }).join("")}</div>`;
    }
    const learned = WORDS.filter((w) => (cards[w.id]?.box || 0) >= LEARNED_BOX).length;
    const due = WORD_IDS.filter((id) => cards[id] && cards[id].box > 0 && cards[id].due <= dayKey()).length;
    return `<div class="banner cw"><span class="ico"><i class="ti ti-cards"></i></span><div><h1>Words</h1><p>${learned} of ${WORDS.length} learned · ${due} due for review</p></div>
        ${due ? `<button class="btn main" id="reviewDue"><i class="ti ti-player-play"></i>Review ${Math.min(due, 15)}</button>` : ""}</div>
      <div class="cards">${UNITS.map((u) => {
        const l = u.words.filter((w) => (cards[w.id]?.box || 0) >= LEARNED_BOX).length;
        const s = u.words.filter((w) => (cards[w.id]?.box || 0) > 0).length;
        return `<a class="ucard cw" href="#words/${esc(u.id)}"><div class="head"><span class="ico"><i class="ti ti-${l === u.words.length ? "circle-check" : "cards"}"></i></span>
          <div><h3>${esc(u.title)}</h3><div class="sub">${esc(u.en)} · ${esc(u.level)}</div></div></div>
          <div class="bar"><i style="width:${Math.round((l / u.words.length) * 100)}%"></i></div><div class="sub">${l} learned · ${s} seen · ${u.words.length} words</div></a>`;
      }).join("")}</div>`;
  },

  grammar(topicId) {
    if (topicId) {
      const t = TOPIC[topicId];
      if (!t) return `<a class="back" href="#grammar"><i class="ti ti-arrow-left"></i>Topics</a><div class="card">Topic not found.</div>`;
      const s = topicStats(t.id);
      return `<a class="back" href="#grammar"><i class="ti ti-arrow-left"></i>All topics</a>
        <div class="banner cg"><span class="ico"><i class="ti ti-puzzle"></i></span><div><h1>${esc(t.title)}</h1>
          <p>${esc(t.level)} · ${s.recent.length ? `${s.pct}% of your last ${s.recent.length} answers${s.mastered ? " · mastered" : ""}` : "not practised yet"}</p></div>
          <button class="btn main" id="practiceTopic"><i class="ti ti-player-play"></i>Practise ${Math.min(10, t.items.length)}</button></div>
        <div class="explain"><h3 style="margin-bottom:6px">How it works</h3><ul>${t.explain.map((b) => `<li>${esc(b)}</li>`).join("")}</ul></div>`;
    }
    const cur = currentTopic().id;
    return `<div class="banner cg"><span class="ico"><i class="ti ti-puzzle"></i></span><div><h1>Grammar</h1><p>Now: ${esc(TOPIC[cur].title)} · 80% over 8 answers = mastered</p></div>
        <a class="btn main" href="#grammar/${esc(cur)}"><i class="ti ti-player-play"></i>Continue</a></div>
      <div class="cards">${TOPICS.map((t) => {
        const s = topicStats(t.id);
        const tag = s.mastered ? ["Mastered", "cok"] : t.id === cur ? ["Now", "cg"] : [t.level, ""];
        return `<a class="ucard cg" href="#grammar/${esc(t.id)}"><div class="head"><span class="ico"><i class="ti ti-${s.mastered ? "circle-check" : "puzzle"}"></i></span>
          <div style="flex:1"><h3>${esc(t.title)}</h3><div class="sub">${t.items.length} exercises</div></div><span class="pill ${tag[1]}">${esc(tag[0])}</span></div>
          <div class="bar"><i style="width:${s.pct}%"></i></div></a>`;
      }).join("")}</div>`;
  },

  speak() {
    return `<div class="banner cs"><span class="ico"><i class="ti ti-microphone"></i></span><div><h1>Speak</h1><p>Listen and repeat 5 short sentences · about 3 min</p></div>
        <button class="btn main" id="shadow5"><i class="ti ti-player-play"></i>Start</button></div>
      ${canListen() ? "" : `<div class="reward" style="margin-bottom:16px"><i class="ti ti-info-circle"></i><span>This browser can't turn speech into text. Chrome or Edge can. You can still record yourself.</span></div>`}
      ${LEVELS.map((lv) => {
        const ds = DRILLS.filter((d) => d.level === lv);
        return ds.length ? `<h2 class="sec">${lv} speaking tasks</h2><div class="list">${ds.map((d) =>
          `<div><span class="ico cs"><i class="ti ti-message-circle"></i></span><div class="grow"><b>${esc(d.title)}</b><div class="small muted">${esc(d.prompt)}</div></div>
           <button class="btn sm" data-drill="${esc(d.id)}">Practise</button></div>`).join("")}</div>` : "";
      }).join("")}`;
  },

  listen(dialogId) {
    if (dialogId) {
      const g = DIALOGS.find((x) => x.id === dialogId);
      if (!g) return `<a class="back" href="#listen"><i class="ti ti-arrow-left"></i>Listening</a><div class="card">Dialog not found.</div>`;
      return `<a class="back" href="#listen"><i class="ti ti-arrow-left"></i>Listening</a>
        <div class="banner cl"><span class="ico"><i class="ti ti-messages"></i></span><div><h1>${esc(g.title)}</h1><p>${esc(g.level)} · listen first, then answer</p></div>
          <button class="btn main" id="playDialog"><i class="ti ti-player-play"></i>Play</button></div>
        <div class="row" style="margin-bottom:16px"><button class="btn" id="toggleText"><i class="ti ti-eye"></i>Show text</button><button class="btn main cl" id="dialogQs">Answer ${g.questions.length} questions</button></div>
        <div class="list" id="lines" hidden>${g.lines.map((l) => `<div><span class="pill cl">${esc(l.who)}</span><div class="grow">${esc(l.de)}<div class="small muted">${esc(l.en)}</div></div>
          ${canSpeak() ? `<button class="btn sm icon" data-say="${esc(l.de)}" aria-label="Listen"><i class="ti ti-volume"></i></button>` : ""}</div>`).join("")}</div>`;
    }
    return `<div class="banner cl"><span class="ico"><i class="ti ti-headphones"></i></span><div><h1>Listen</h1><p>Dictation: hear 5 sentences and write them · about 4 min</p></div>
        <button class="btn main" id="dict5"><i class="ti ti-player-play"></i>Start</button></div>
      <h2 class="sec">Dialogs</h2>
      <div class="cards">${DIALOGS.map((g) => `<a class="ucard cl" href="#listen/${esc(g.id)}"><div class="head"><span class="ico"><i class="ti ti-messages"></i></span>
        <div><h3>${esc(g.title)}</h3><div class="sub">${esc(g.level)} · ${g.lines.length} lines · ${g.questions.length} questions</div></div></div></a>`).join("")}</div>`;
  },

  mistakes() {
    const all = Object.entries(S.mistakes()).sort((a, b) => (a[1].d < b[1].d ? 1 : -1));
    if (!all.length) return `<div class="banner cok"><span class="ico" style="background:var(--ok)"><i class="ti ti-sparkles"></i></span><div><h1>No mistakes waiting</h1>
      <p>Wrong answers land here. Each one leaves after you get it right on 2 different days.</p></div></div>`;
    const kind = { word: ["Word", "cw"], article: ["Article", "cw"], grammar: ["Grammar", "cg"], dict: ["Dictation", "cl"] };
    return `<div class="banner cm"><span class="ico"><i class="ti ti-refresh"></i></span><div><h1>${all.length} mistakes to fix</h1>
        <p>Get each one right on 2 different days and it's gone.</p></div><button class="btn main" id="retestAll"><i class="ti ti-player-play"></i>Retest all</button></div>
      <div class="list">${all.map(([k, m]) => {
        const [kn, kc] = kind[m.kind] || [m.kind, ""];
        return `<div><span class="pill ${kc}">${esc(kn)}</span><div class="grow"><b>${esc(m.right)}</b>${m.your ? `<div class="small muted">You wrote: ${esc(m.your)}</div>` : ""}
          ${m.why ? `<div class="small">${esc(m.why)}</div>` : ""}</div><span class="small muted">${m.n ? "1 of 2" : "0 of 2"}</span>
          <button class="btn sm icon" data-del="${esc(k)}" aria-label="Remove this mistake"><i class="ti ti-trash"></i></button></div>`;
      }).join("")}</div>`;
  },

  progress() {
    const cards = S.cards();
    const learned = WORDS.filter((w) => (cards[w.id]?.box || 0) >= LEARNED_BOX).length;
    const seen = WORDS.filter((w) => (cards[w.id]?.box || 0) > 0).length;
    const mastered = TOPICS.filter((t) => topicStats(t.id).mastered).length;
    const days = S.days(), today = dayKey();
    const start = addDays(today, -(7 * 11 + new Date().getDay()));
    const cells = [];
    for (let k = 0; k < 84; k++) {
      const key = addDays(start, k);
      if (key > today) break;
      const d = days[key];
      cells.push(`<i class="${d?.session ? "full" : d?.items ? "on" : ""}" title="${key}${d?.items ? ": " + d.items + " answers" : ""}"></i>`);
    }
    const st = S.settings(), p = S.profile(), voices = voicesFor(LANG);
    return `<div class="banner ci"><span class="ico"><i class="ti ti-chart-bar"></i></span><div><h1>Progress</h1><p>Level ${esc(p.level || "not checked")} · goal B1 by Dec 2027</p></div>
        <a class="btn main" href="#level"><i class="ti ti-target-arrow"></i>Level check</a></div>
      <div class="stats" style="margin-top:0">
        ${statTile("cs", "flame", dayWord(streakOf(activeMap())), "streak · best " + bestStreak())}
        ${statTile("cg", "calendar", Object.keys(activeMap()).length, "active days")}
        ${statTile("cw", "cards", learned + " learned", seen + " seen of " + WORDS.length)}
        ${statTile("ci", "puzzle", mastered + " / " + TOPICS.length, "grammar mastered")}
      </div>
      <div class="card" style="margin-top:20px"><h3 style="margin-bottom:12px">Last 12 weeks</h3><div class="heat">${cells.join("")}</div>
        <p class="small muted" style="margin:10px 0 0">Light = practised · dark = all 4 steps done</p></div>
      <div class="card" style="margin-top:20px"><h3 style="margin-bottom:12px">Settings</h3>
        <div class="row" style="margin-bottom:10px"><span style="min-width:160px">Speech speed</span><select class="sel" id="rate">${[0.7, 0.8, 0.9, 1].map((r) => `<option value="${r}" ${st.rate === r ? "selected" : ""}>${r === 1 ? "Normal" : r === 0.9 ? "A bit slower" : r === 0.8 ? "Slower" : "Slow"}</option>`).join("")}</select></div>
        <div class="row" style="margin-bottom:10px"><span style="min-width:160px">New words a day</span><select class="sel" id="newWords">${[3, 5, 8, 10].map((r) => `<option ${st.newWords === r ? "selected" : ""}>${r}</option>`).join("")}</select></div>
        <div class="row" style="margin-bottom:10px"><span style="min-width:160px">German voice</span><select class="sel" id="voice"><option value="">Best available</option>${voices.map((v) => `<option ${st.voice === v.name ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select>${sayBtn("Guten Morgen! Wie geht es Ihnen?", "Test")}</div>
        ${voices.length ? "" : `<p class="err">No German voice on this device. Windows: Settings → Time and language → Speech → add German.</p>`}
        <button class="btn sm" id="export"><i class="ti ti-download"></i>Download my data</button></div>`;
  },
};

// ---------- routing + wiring ----------
function route() {
  if (inSession) return;
  const [name, arg] = (location.hash.slice(1) || "today").split("/");
  const active = views[name] ? name : "today";
  $$("#nav a").forEach((a) => (a.getAttribute("href") === "#" + active ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  if (name === "level") return startLevelCheck();
  $("#view").innerHTML = views[active](arg);
  wire(active, arg);
  renderHeader();
}
window.addEventListener("hashchange", () => { endSession?.(); route(); });

function wire(name, arg) {
  const on = (sel, f) => { const el = $(sel); if (el) el.onclick = f; };
  if (name === "today") {
    const steps = planSteps();
    on("#startNext", () => startStep(steps.find((s) => !s.done)));
    on("#shortDay", startShort);
    on("#skipLevel", () => store.set("profile", { ...S.profile(), level: "A1" }));
    $$("[data-bch]").forEach((b) => (b.onclick = () => { berlinToggle(+b.dataset.bch); route(); }));
    $$("[data-step]").forEach((el) => {
      const go = () => { const s = steps.find((x) => x.k === el.dataset.step); if (s.tasks.length) startStep(s); else toast("Nothing to do in this step today."); };
      el.onclick = go;
      el.onkeydown = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } };
    });
  }
  on("#practiceUnit", () => {
    const u = UNITS.find((x) => x.id === arg), cards = S.cards(), tasks = [];
    shuffle(u.words).slice(0, 12).forEach((w) => {
      const c = cards[w.id];
      if (!c || c.box === 0) tasks.push(T.intro(w), T.recognize(w, "New word"));
      else tasks.push(c.box <= 1 ? T.recognize(w) : T.recall(w));
    });
    runSession(tasks, { sec: "words" });
  });
  on("#reviewDue", () => {
    const cards = S.cards();
    const ids = WORD_IDS.filter((id) => cards[id] && cards[id].box > 0 && cards[id].due <= dayKey()).slice(0, 15);
    runSession(ids.map((id) => (cards[id].box <= 1 ? T.recognize(WORD[id]) : T.recall(WORD[id]))), { sec: "words" });
  });
  on("#practiceTopic", () => { const t = TOPIC[arg]; runSession(shuffle(t.items).slice(0, 10).map((it) => T.grammar(t.id, it)), { sec: "grammar" }); });
  on("#shadow5", () => runSession(leastUsed(SHADOW.filter((s) => atLevel(s)), 5).map(T.shadow), { sec: "speak" }));
  $$("[data-drill]").forEach((b) => (b.onclick = () => runSession([T.speakDrill(DRILLS.find((d) => d.id === b.dataset.drill))], { sec: "speak" })));
  on("#dict5", () => runSession(leastUsed(DICTATION.filter((d) => atLevel(d)), 5).map((d) => T.dictation(d)), { sec: "listen" }));
  on("#retestAll", () => runSession(Object.entries(S.mistakes()).map(([k, m]) => mistakeTask(k, m)).filter(Boolean), { sec: "mistakes" }));
  $$("[data-del]").forEach((b) => (b.onclick = () => store.set(b.dataset.del, null)));
  if (name === "listen" && arg) {
    const g = DIALOGS.find((x) => x.id === arg);
    if (!g) return;
    const playAll = async () => { for (const l of g.lines) { if (!(await say(l.de))) break; await new Promise((r) => setTimeout(r, 350)); } };
    on("#toggleText", () => { const l = $("#lines"); l.hidden = !l.hidden; $("#toggleText").innerHTML = `<i class="ti ti-eye${l.hidden ? "" : "-off"}"></i>${l.hidden ? "Show text" : "Hide text"}`; });
    on("#playDialog", playAll);
    on("#dialogQs", () => runSession(g.questions.map((q, i) => ({
      kind: "listen",
      render(ex, done) {
        mcView(ex, { sec: "listen", label: `${g.title} · question ${i + 1}`, q: "About the dialog", prompt: q.q, big: false, opts: q.opts, a: q.a }, (ok) => done({ ok }));
        $(".sayrow", ex).innerHTML = canSpeak() ? `<button class="say" type="button" id="replay"><i class="ti ti-repeat"></i>Replay dialog</button>` : "";
        $("#replay", ex)?.addEventListener("click", playAll);
      },
    })), { sec: "listen" }));
  }
  if (name === "progress") {
    const save = (patch) => store.set("settings", { ...store.get("settings", {}), ...patch });
    $("#rate").onchange = (e) => save({ rate: +e.target.value });
    $("#newWords").onchange = (e) => save({ newWords: +e.target.value });
    $("#voice").onchange = (e) => save({ voice: e.target.value });
    on("#export", () => {
      const a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([store.exportJSON()], { type: "application/json" }));
      a.download = "german-progress-" + dayKey() + ".json";
      a.click();
    });
  }
}

function startLevelCheck() {
  const answers = [];
  runSession(PLACEMENT.map((q, i) => T.placement(q, i, answers)), {
    sec: "level",
    onFinish: ({ stopped }) => {
      if (stopped) { history.replaceState(null, "", "#today"); route(); return; }
      const pct = (lv) => { const a = answers.filter((x) => x.level === lv); return a.length ? a.filter((x) => x.ok).length / a.length : 0; };
      let level = "A1";
      if (pct("A1") >= 0.67 && pct("A2") >= 0.67) level = pct("B1") >= 0.67 ? "B1" : "A2";
      store.set("profile", { ...S.profile(), level, levelDate: dayKey(), levelScores: LEVELS.map((l) => Math.round(pct(l) * 100)) });
      history.replaceState(null, "", "#today");
      $("#view").innerHTML = `<div class="card celebrate"><div class="ico solid ci"><i class="ti ti-target-arrow"></i></div>
        <h1>Your level: ${esc(level)}</h1>
        <div class="row" style="justify-content:center;margin:14px 0">${LEVELS.map((l) => `<span class="pill ci">${l}: ${Math.round(pct(l) * 100)}%</span>`).join("")}</div>
        <p class="muted">Today now uses ${esc(level)} words, grammar, speaking and listening. Check again in about 3 months.</p>
        <div class="next"><a class="btn main ci" href="#today">Go to Today</a></div></div>`;
    },
  });
}

route();
