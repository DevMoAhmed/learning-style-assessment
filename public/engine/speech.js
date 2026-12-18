// Speech for any language: text-to-speech with the best local voice,
// speech recognition (Chrome / Edge / Safari), and a simple voice recorder.
// No undocumented Google Translate audio fallback (it can break any day).

let voicesCache = [];
function loadVoices() {
  voicesCache = window.speechSynthesis ? speechSynthesis.getVoices() : [];
  return voicesCache;
}
if (window.speechSynthesis) {
  loadVoices();
  speechSynthesis.addEventListener?.("voiceschanged", loadVoices);
}

const GOOD = /(natural|neural|online|google|premium|enhanced|siri)/i;

export function voicesFor(lang) {
  const base = lang.split("-")[0].toLowerCase();
  return (voicesCache.length ? voicesCache : loadVoices())
    .filter((v) => v.lang && v.lang.toLowerCase().replace("_", "-").startsWith(base))
    .sort((a, b) => score(b, lang) - score(a, lang));
}

function score(v, lang) {
  let s = 0;
  if (v.lang.replace("_", "-").toLowerCase() === lang.toLowerCase()) s += 4;
  if (GOOD.test(v.name)) s += 3;
  if (v.localService === false) s += 1;
  return s;
}

export const canSpeak = () => !!window.speechSynthesis;

export function speak(text, { lang = "de-DE", rate = 0.9, voiceName = "" } = {}) {
  return new Promise((resolve) => {
    if (!window.speechSynthesis) return resolve(false);
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    u.rate = rate;
    const list = voicesFor(lang);
    const v = list.find((x) => x.name === voiceName) || list[0];
    if (v) u.voice = v;
    u.onend = () => resolve(true);
    u.onerror = () => resolve(false);
    speechSynthesis.speak(u);
  });
}

const Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
export const canListen = () => !!Rec;

/**
 * Listen once. onInterim(text) gets live text. Resolves { text, alts } or rejects with Error(code).
 * Codes: "not-supported", "no-speech", "not-allowed" (mic blocked), "network", "aborted".
 */
export function listen({ lang = "de-DE", onInterim, maxMs = 15000 } = {}) {
  if (!Rec) return Promise.reject(new Error("not-supported"));
  const r = new Rec();
  r.lang = lang;
  r.interimResults = true;
  r.maxAlternatives = 3;
  r.continuous = false;
  let finalText = "", alts = [];
  const p = new Promise((resolve, reject) => {
    const timer = setTimeout(() => r.stop(), maxMs);
    r.onresult = (e) => {
      let interim = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        if (res.isFinal) {
          finalText += res[0].transcript;
          alts = [...res].map((a) => a.transcript);
        } else interim += res[0].transcript;
      }
      onInterim?.((finalText + " " + interim).trim());
    };
    r.onerror = (e) => { clearTimeout(timer); reject(new Error(e.error || "error")); };
    r.onend = () => { clearTimeout(timer); finalText.trim() ? resolve({ text: finalText.trim(), alts }) : reject(new Error("no-speech")); };
  });
  r.start();
  p.stop = () => r.stop();
  return p;
}

export const listenError = (code) => ({
  "not-supported": "This browser can't recognise speech. Use Chrome or Edge, or type your answer.",
  "no-speech": "I didn't hear anything. Try again, a bit closer to the mic.",
  "not-allowed": "The microphone is blocked. Allow it in the browser's site settings.",
  "service-not-allowed": "The microphone is blocked. Allow it in the browser's site settings.",
  network: "Speech recognition needs internet. Check the connection.",
  aborted: "Stopped.",
}[code] || "Speech recognition failed (" + code + "). Type your answer instead.");

// Record your own voice so you can compare it with the model (shadowing).
export async function record(maxMs = 12000) {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mr = new MediaRecorder(stream);
  const chunks = [];
  mr.ondataavailable = (e) => chunks.push(e.data);
  const done = new Promise((resolve) => {
    mr.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      resolve(URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || "audio/webm" })));
    };
  });
  mr.start();
  const timer = setTimeout(() => mr.state === "recording" && mr.stop(), maxMs);
  return { stop: () => { clearTimeout(timer); if (mr.state === "recording") mr.stop(); return done; }, done };
}
