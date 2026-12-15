export const SUITS = ['spade', 'heart', 'diamond', 'club'];
export const RANKS = ['A','2','3','4','5','6','7','8','9','10','J','Q','K'];
export const rankOf = c => c % 13;
export const suitOf = c => Math.floor(c / 13);
export const value = c => (c % 13 < 9 ? (c % 13) + 1 : 0);
export const total = h => h.reduce((s, c) => s + value(c), 0) % 10;
export const isNatural = h => h.length === 2 && total(h) >= 8;
export const newSeed = () => Math.random().toString(36).slice(2, 8).toUpperCase();
function rng(str) {
  let h = 2166136261;
  for (const ch of str) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  return () => {
    h = (h + 0x6d2b79f5) | 0;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(seed) {
  const r = rng(seed), d = [...Array(52).keys()];
  for (let i = 51; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}
export function labels(h, specials = true) {
  const out = [];
  if (isNatural(h)) out.push({ name: 'Natural ' + total(h), bonus: 5 });
  if (!specials) return out;
  if (h.length === 3 && h.every(c => rankOf(c) === rankOf(h[0]))) out.push({ name: 'Three of a kind', bonus: 10 });
  if (h.length === 3 && h.every(c => rankOf(c) >= 10)) out.push({ name: 'Three face cards', bonus: 8 });
  if (h.length >= 2 && h.every(c => suitOf(c) === suitOf(h[0]))) out.push({ name: 'Suited hand', bonus: 3 });
  return out;
}
export const winner = (p, a) => total(p) > total(a) ? 'player' : total(p) < total(a) ? 'ai' : 'draw';
export const newMatch = ({ seed = newSeed(), difficulty = 'normal', length = 5, practice = false, specials = true } = {}) => ({
  seed, difficulty, length, practice, specials, shuffles: 0, deck: [], seen: [], p: [], a: [],
  phase: 'idle', round: 0, score: { p: 0, a: 0 }, points: { p: 0, a: 0 }, rounds: [], result: null, over: false
});
const MULT = { easy: 1, normal: 1.5, hard: 2, expert: 3 };
function settle(m, forced) {
  const w = forced || winner(m.p, m.a);
  const tags = forced || w === 'draw' ? [] : labels(w === 'player' ? m.p : m.a, m.specials);
  const base = w === 'draw' ? 0 : tags.reduce((s, t) => s + t.bonus, 10);
  const pts = w === 'player' ? Math.round(base * MULT[m.difficulty]) : base;
  const score = { p: m.score.p + (w === 'player'), a: m.score.a + (w === 'ai') };
  const points = { p: m.points.p + (w === 'player' ? pts : 0), a: m.points.a + (w === 'ai' ? pts : 0) };
  const round = m.round + 1;
  const result = { n: round, p: m.p, a: m.a, pt: total(m.p), at: total(m.a), w, pts, labels: tags.map(t => t.name), surrender: !!forced };
  const need = Math.floor(m.length / 2) + 1;
  const over = m.length > 0 && (Math.max(score.p, score.a) >= need || (round >= m.length && score.p !== score.a));
  return { ...m, phase: 'done', score, points, round, result, over, rounds: [...m.rounds, result].slice(-100), seen: [...m.seen, ...m.p, ...m.a] };
}
export function deal(m) {
  if (m.over || (m.phase !== 'idle' && m.phase !== 'done')) return m;
  let { deck, seen, shuffles } = m;
  if (deck.length < 6) { deck = shuffle(`${m.seed}-${shuffles}`); shuffles++; seen = []; }
  const next = { ...m, shuffles, seen, p: [deck[0], deck[2]], a: [deck[1], deck[3]], deck: deck.slice(4), phase: 'player', result: null };
  return isNatural(next.p) || isNatural(next.a) ? settle(next) : next;
}
export function playerAct(m, draw) {
  if (m.phase !== 'player') return m;
  return draw ? { ...m, p: [...m.p, m.deck[0]], deck: m.deck.slice(1), phase: 'ai' } : { ...m, phase: 'ai' };
}
export function aiResolve(m, draw) {
  if (m.phase !== 'ai') return m;
  return settle(draw ? { ...m, a: [...m.a, m.deck[0]], deck: m.deck.slice(1) } : m);
}
export const surrender = m => (m.phase === 'player' ? settle(m, 'ai') : m);
