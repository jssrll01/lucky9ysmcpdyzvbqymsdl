import { total, value, aiResolve } from './engine.js';
const count = cards => cards.reduce((c, x) => { c[value(x)]++; return c; }, Array(10).fill(0));
// Uses only the AI hand plus unseen cards. The player hand stays in the unseen pool.
export function aiDraws(m, rand = Math.random) {
  const cur = total(m.a);
  if (m.difficulty === 'easy') return rand() < 0.5;
  if (m.difficulty === 'normal') return cur < 5 || (cur === 5 && rand() < 0.5);
  if (m.difficulty === 'hard') {
    const c = count([...Array(52).keys()].filter(x => !m.a.includes(x)));
    let up = 0, down = 0;
    c.forEach((n, v) => { const t = (cur + v) % 10; if (t > cur) up += n; if (t < cur) down += n; });
    return up > down;
  }
  const c = count([...m.deck, ...m.p]);
  const dist = Array(10).fill(0);
  for (let i = 0; i < 10; i++) for (let j = 0; j < 10; j++) {
    const t = (i + j) % 10;
    if (t < 8) dist[t] += c[i] * Math.max(0, c[j] - (i === j ? 1 : 0));
  }
  const score = t => dist.reduce((s, w, o) => s + (o < t ? w : o === t ? w / 2 : 0), 0);
  const n = c.reduce((s, x) => s + x, 0);
  return c.reduce((s, k, v) => s + k * score((cur + v) % 10), 0) / n > score(cur);
}
export const aiAct = m => (m.phase === 'ai' ? aiResolve(m, aiDraws(m)) : m);
