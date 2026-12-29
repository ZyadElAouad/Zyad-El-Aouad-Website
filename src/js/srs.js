// Spaced repetition. Each word sits in a box; the higher the box, the longer until it comes back.
export const GAPS = [0, 1, 3, 7, 16, 35, 90];              // days until the next review, by box
export const NEW_PER_DAY = 10;
export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset()*60000) / 864e5);

export function answer(card, knew, today) {
  const box = knew ? Math.min((card?.box ?? 0) + 1, GAPS.length - 1) : 0;
  return { box, due: today + GAPS[box], first: card?.first ?? today };
}
export function plan(words, state, today, unit = null) {
  const pool = unit === null ? words : words.filter(w => w.unit === unit);
  const due = pool.filter(w => state[w.w] && state[w.w].due <= today).sort((a, b) => state[a.w].due - state[b.w].due);
  const started = Object.values(state).filter(c => c.first === today).length;
  const fresh = pool.filter(w => !state[w.w]).slice(0, Math.max(0, NEW_PER_DAY - started));
  return { due, fresh, queue: [...due, ...fresh] };
}
export const level = c => !c ? "new" : c.box >= 4 ? "known" : "learning";
