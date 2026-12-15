import { getState, setState } from '../store/store.js';
import { newMatch, isNatural } from './engine.js';
import { toast } from '../components/ui.jsx';
export const ACH = Object.entries({ wins: ['Matches won', [1,5,10,25,50]], games: ['Matches played', [1,10,25,50,100]], rounds: ['Rounds played', [10,50,100,500]], naturals: ['Naturals dealt', [1,10,25,50]], best: ['Win streak', [3,5,7,10]], points: ['Points earned', [100,500,1000,5000]] })
  .flatMap(([key, [name, goals]]) => goals.map(goal => ({ key, name, goal })));
export function start(opts = {}) {
  const { difficulty, length, practice, specials } = getState().settings;
  setState(s => ({ ...s, current: { ...newMatch({ difficulty, length, practice, specials, ...opts }), startedAt: Date.now() } }));
}
function finish(s, m) {
  const won = m.score.p > m.score.a ? 'win' : m.score.p < m.score.a ? 'loss' : 'draw';
  const ms = Date.now() - (m.startedAt || Date.now());
  const st = { ...s.stats, games: s.stats.games + 1, wins: s.stats.wins + (won === 'win'), losses: s.stats.losses + (won === 'loss'), xp: s.stats.xp + (won === 'win' ? 50 : 20), playMs: s.stats.playMs + ms };
  const item = { id: Date.now(), difficulty: m.difficulty, seed: m.seed, won, score: m.score, points: m.points, rounds: m.rounds, ms };
  return { ...s, stats: st, history: [item, ...s.history].slice(0, 50) };
}
let audio;
function feedback(w, o) {
  try {
    if (o.haptics) navigator.vibrate?.(w === 'player' ? [30, 40, 30] : 20);
    if (!o.sound) return;
    audio = audio || new AudioContext(); audio.resume();
    const osc = audio.createOscillator(), g = audio.createGain();
    osc.frequency.value = w === 'player' ? 660 : w === 'ai' ? 220 : 440;
    g.gain.value = o.volume / 500; osc.connect(g); g.connect(audio.destination);
    osc.start(); osc.stop(audio.currentTime + 0.15);
  } catch {}
}
export function step(fn) {
  const before = getState(), m0 = before.current;
  if (!m0) return;
  const m = fn(m0);
  if (m === m0) return;
  let s = { ...before, current: m };
  const done = m.round > m0.round;
  if (done && !m.practice) {
    const r = m.result, win = r.w === 'player', o = s.stats;
    const streak = win ? o.streak + 1 : 0;
    s.stats = { ...o, rounds: o.rounds + 1, draws: o.draws + (r.w === 'draw'), naturals: o.naturals + isNatural(r.p), points: o.points + (win ? r.pts : 0), streak, best: Math.max(o.best, streak), xp: o.xp + (win ? 10 : 2) };
    if (m.over) s = finish(s, m);
  }
  setState(() => s);
  if (done) {
    feedback(m.result.w, s.settings);
    const got = ACH.find(a => before.stats[a.key] < a.goal && s.stats[a.key] >= a.goal);
    if (got) toast(`Achievement: ${got.name} ${got.goal}`);
  }
}
export function end() {
  const s = getState(), m = s.current;
  if (!m) return;
  const n = m.length === 0 && !m.over && m.round && !m.practice ? finish(s, m) : s;
  setState(() => ({ ...n, current: null }));
}
export async function copy(text) {
  try { await navigator.clipboard.writeText(text); toast('Copied'); } catch { toast('Copy is not available here'); }
}
