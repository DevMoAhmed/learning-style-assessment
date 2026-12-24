// Per word the card that was practised last wins, so practice on the phone and on the laptop both count.
function mergeCards(a = {}, b = {}) {
  const m = { ...a, ...b };
  for (const k of Object.keys(a)) if (b[k] && ((a[k].last || "") > (b[k].last || "") || (a[k].last === b[k].last && (a[k].seen || 0) > (b[k].seen || 0)))) m[k] = a[k];
  return m;
}
function mergeMem(a = {}, b = {}) {
  const m = { ...a, ...b };
  for (const k of ["loci", "tell", "fin"]) m[k] = { ...a[k], ...b[k] };
  m.r = (a.r?.n || 0) > (b.r?.n || 0) ? a.r : b.r || a.r || { n: 0, ok: 0 };
  m.day = [a.day || "", b.day || ""].sort()[1];
  return m;
}

// Merge two Berlin saves (this device + Google account) without losing progress.
// The newer save (by `at`) decides where you are in the story; chapters done,
// stars, XP and words are combined from both.
// "done" uses newest-wins per chapter, so an undo (false) from the board sticks.
export function mergeSaves(a, b) {
  if (!a || !Object.keys(a).length) return b ? { ...b } : {};
  if (!b || !Object.keys(b).length) return { ...a };
  const [old, neu] = (a.at || 0) >= (b.at || 0) ? [b, a] : [a, b];
  const m = { ...old, ...neu };
  m.done = { ...(old.done || {}), ...(neu.done || {}) };
  m.stars = { ...(old.stars || {}) };
  for (const [k, v] of Object.entries(neu.stars || {})) m.stars[k] = Math.max(v, m.stars[k] || 0);
  m.xp = Math.max(old.xp || 0, neu.xp || 0);
  m.words = { ...(old.words || {}), ...(neu.words || {}) };
  m.cards = mergeCards(old.cards, neu.cards);
  m.gram = mergeCards(old.gram, neu.gram);
  m.mem = mergeMem(old.mem, neu.mem);
  m.missions = { ...(old.missions || {}), ...(neu.missions || {}) };
  m.name = neu.name || old.name || "";
  return m;
}

// Keep the newer save's place in the story but add the other save's progress.
export function addProgress(base, other) {
  const m = mergeSaves(base, other);
  return { ...base, done: m.done, stars: m.stars, xp: m.xp, words: m.words, cards: m.cards, gram: m.gram, mem: m.mem, missions: m.missions, name: base.name || m.name };
}

export const doneCount = (s) => Object.values(s?.done || {}).filter(Boolean).length;
