// Spaced repetition (Leitner boxes), fixing the English app's problems:
// - a card moves at most one step up per day (no same-day box jumps),
// - recognition (multiple choice) can only lift a card to box 2; real recall moves it higher,
// - the top box still comes back (every 120 days), it never disappears,
// - "again" drops the card back and shows it again in the same session.
import { dayKey, addDays } from "./util.js";

export const INTERVALS = [0, 1, 2, 4, 8, 16, 35, 70, 120]; // days for box 0..8
export const MAX_BOX = INTERVALS.length - 1;
export const LEARNED_BOX = 3; // box >= 3 counts as "learned" in stats

export const newCard = () => ({ box: 0, due: dayKey(), last: "", seen: 0, lapses: 0 });

/**
 * grade: "again" | "hard" | "good" | "easy"
 * kind: "recall" (typed/spoken) | "recognize" (multiple choice)
 */
export function review(card, grade, kind = "recall", today = dayKey()) {
  const c = { ...newCard(), ...card };
  const alreadyMovedToday = c.last === today && c.movedUp;
  c.seen++;
  c.movedUp = false;

  if (grade === "again") {
    c.lapses++;
    c.box = c.box > 4 ? 2 : 1; // well-known words don't fall all the way back
    c.due = today; // comes back this session / today
  } else if (grade === "hard") {
    c.due = addDays(today, Math.max(1, Math.ceil(INTERVALS[c.box] / 2)));
  } else {
    let step = grade === "easy" ? 2 : 1;
    if (alreadyMovedToday) step = 0;
    let target = Math.min(MAX_BOX, c.box + step);
    if (kind === "recognize") target = Math.min(target, Math.max(c.box, 2));
    c.movedUp = target > c.box;
    c.box = target;
    c.due = addDays(today, Math.max(1, INTERVALS[c.box]));
  }
  c.last = today;
  return c;
}

export const isDue = (card, today = dayKey()) => !!card && card.box > 0 && card.due <= today;

// Pick today's queue: due cards first (most overdue first), then up to `newLimit` unseen ids.
export function buildQueue(cards, orderedIds, { dueLimit = 10, newLimit = 5, today = dayKey() } = {}) {
  const due = orderedIds
    .filter((id) => isDue(cards[id], today))
    .sort((a, b) => (cards[a].due < cards[b].due ? -1 : 1))
    .slice(0, dueLimit);
  const fresh = orderedIds.filter((id) => !cards[id] || cards[id].box === 0).slice(0, newLimit);
  return { due, fresh };
}
