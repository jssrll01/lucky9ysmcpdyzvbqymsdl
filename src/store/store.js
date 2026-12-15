import { useSyncExternalStore } from 'react';
const KEY = 'lucky9';
const base = () => ({
  v: 1,
  profile: { name: 'Player', avatar: 'user', opponent: 'Dealer' },
  settings: { difficulty: 'normal', length: 5, practice: false, specials: true, sound: true, volume: 60, haptics: true, motion: 'normal', cardBack: 'classic', felt: 'emerald', cardSize: 72, radius: 9, handValue: true, deckCounter: true, hints: false, leftHanded: false, confirmSurrender: true, compact: false, timer: 0, auto: false },
  stats: { games: 0, wins: 0, losses: 0, draws: 0, rounds: 0, naturals: 0, points: 0, streak: 0, best: 0, xp: 0, playMs: 0 },
  history: [], achievements: [], current: null
});
const isObj = x => !!x && typeof x === 'object' && !Array.isArray(x);
const fit = (def, val) => {
  if (Array.isArray(def)) return Array.isArray(val) ? val : def;
  if (isObj(def)) return Object.fromEntries(Object.keys(def).map(k => [k, fit(def[k], isObj(val) ? val[k] : undefined)]));
  return typeof val === typeof def ? val : def;
};
const cards = x => Array.isArray(x) && x.every(c => Number.isInteger(c) && c >= 0 && c < 52);
const validMatch = m => isObj(m) && ['idle','player','ai','done'].includes(m.phase) && [m.deck, m.p, m.a, m.seen].every(cards) && Array.isArray(m.rounds) && isObj(m.score) && isObj(m.points) && typeof m.seed === 'string';
function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(KEY);
    if (!raw) return base();
    const d = JSON.parse(raw);
    if (!isObj(d) || d.v !== 1) throw new Error('schema');
    const out = fit({ ...base(), current: undefined }, d);
    out.current = validMatch(d.current) ? d.current : null;
    out.history = out.history.filter(h => isObj(h) && Array.isArray(h.rounds));
    return out;
  } catch {
    try { if (raw) localStorage.setItem(KEY + ':bad', raw); } catch {}
    return base();
  }
}
let state = load();
const subs = new Set();
export const getState = () => state;
export function setState(fn) {
  state = fn(state);
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
  subs.forEach(f => f());
}
const subscribe = f => { subs.add(f); return () => subs.delete(f); };
export const useStore = pick => useSyncExternalStore(subscribe, () => pick(state));
