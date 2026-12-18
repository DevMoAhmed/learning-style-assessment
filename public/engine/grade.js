// Answer checking that understands German spelling.
// - ae/oe/ue/ss typed instead of ä/ö/ü/ß is accepted, with a note.
// - Capital letters are checked (German nouns are capitalised); a case-only slip is flagged.
// - Fuzzy matching (typos) is opt-in: never for grammar, where one letter is the point (den/dem).

const FOLD = [["ä", "ae"], ["ö", "oe"], ["ü", "ue"], ["Ä", "Ae"], ["Ö", "Oe"], ["Ü", "Ue"], ["ß", "ss"], ["ẞ", "SS"]];

export function clean(s) {
  return String(s ?? "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”„]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .replace(/\s*([.!?,;:])\s*$/, "") // trailing punctuation doesn't matter
    .replace(/\s+([,.!?;:])/g, "$1");
}

export function fold(s) {
  let out = String(s);
  for (const [a, b] of FOLD) out = out.split(a).join(b);
  return out;
}

export function lev(a, b) {
  if (a === b) return 0;
  const m = a.length, n = b.length;
  if (!m) return n;
  if (!n) return m;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    prev = cur;
  }
  return prev[n];
}

// 0–100 similarity, case- and umlaut-insensitive.
export function sim(a, b) {
  const x = fold(clean(a)).toLowerCase(), y = fold(clean(b)).toLowerCase();
  if (!x && !y) return 100;
  return Math.round((1 - lev(x, y) / Math.max(x.length, y.length)) * 100);
}

/**
 * Grade typed text against one or more accepted answers.
 * opts.fuzzy: allow typos (>= opts.min similarity, default 85) → result "near".
 * Returns { result: "right" | "near" | "wrong", best, notes: [] }.
 */
export function gradeText(input, answers, opts = {}) {
  const list = (Array.isArray(answers) ? answers : [answers]).filter(Boolean);
  const raw = clean(input);
  const notes = [];
  if (!raw) return { result: "wrong", best: list[0], notes: ["No answer"] };

  for (const a of list) {
    const ans = clean(a);
    if (raw === ans) return { result: "right", best: a, notes };
    if (fold(raw) === fold(ans)) {
      return { result: "right", best: a, notes: ["Write it with ä / ö / ü / ß: " + ans] };
    }
  }
  for (const a of list) {
    const ans = clean(a);
    if (fold(raw).toLowerCase() === fold(ans).toLowerCase()) {
      return { result: "near", best: a, notes: ["Check capital letters: " + ans] };
    }
  }
  if (opts.fuzzy) {
    let best = list[0], bestSim = -1;
    for (const a of list) { const s = sim(raw, a); if (s > bestSim) { bestSim = s; best = a; } }
    if (bestSim >= (opts.min ?? 85)) return { result: "near", best, notes: ["Small typo. Correct: " + clean(best)] };
  }
  return { result: "wrong", best: list[0], notes };
}

// Word-level diff for dictation feedback: [{w, ok}] over the target sentence.
export function wordDiff(input, target) {
  const norm = (w) => fold(w).toLowerCase().replace(/[.,!?;:"']/g, "");
  const said = clean(input).split(" ").map(norm);
  const words = clean(target).split(" ");
  const used = new Array(said.length).fill(false);
  return words.map((w) => {
    const k = norm(w);
    const i = said.findIndex((s, idx) => !used[idx] && (s === k || (k.length > 4 && lev(s, k) <= 1)));
    if (i >= 0) used[i] = true;
    return { w, ok: i >= 0 };
  });
}

// Loose check of free speech: how many expected keyword stems appear.
export function keywordHits(text, stems) {
  const t = fold(String(text)).toLowerCase();
  const hits = stems.filter((s) => t.includes(fold(s).toLowerCase()));
  return { hits, missing: stems.filter((s) => !hits.includes(s)), pct: stems.length ? Math.round((hits.length / stems.length) * 100) : 100 };
}
