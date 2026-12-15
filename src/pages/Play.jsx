import { useCallback, useEffect, useState } from 'react';
import { Flag, Pause, Share2 } from 'lucide-react';
import PlayingCard from '../components/PlayingCard.jsx';
import { Button, Select, Sheet, Toggle } from '../components/ui.jsx';
import { useStore, setState } from '../store/store.js';
import { deal, playerAct, surrender, total, value } from '../lib/engine.js';
import { aiAct } from '../lib/ai.js';
import { start, step, end, copy } from '../lib/game.js';
export const LEVELS = ['easy','normal','hard','expert'].map(v => ({ value: v, label: v[0].toUpperCase() + v.slice(1) }));
export const LENGTHS = [3,5,7,10,0].map(v => ({ value: v, label: v ? `Best of ${v}` : 'Endless' }));
export const set = patch => setState(s => ({ ...s, settings: { ...s.settings, ...patch } }));
const stand = () => step(m => playerAct(m, false));
const draw = () => step(m => playerAct(m, true));
function Countdown({ seconds, paused }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => !document.hidden && setLeft(x => x - 1), 1000);
    return () => clearInterval(id);
  }, [paused]);
  useEffect(() => { if (left <= 0) stand(); }, [left]);
  return <p>Auto stand in {Math.max(left, 0)}s</p>;
}
export default function Play() {
  const m = useStore(s => s.current), o = useStore(s => s.settings), who = useStore(s => s.profile);
  const [sheet, setSheet] = useState(null);
  const [seed, setSeed] = useState('');
  const close = useCallback(() => setSheet(null), []);
  useEffect(() => {
    if (m?.phase !== 'ai' || sheet) return;
    const id = setTimeout(() => step(aiAct), { normal: 700, reduced: 350, off: 50 }[o.motion] ?? 700);
    return () => clearTimeout(id);
  }, [m, sheet, o.motion]);
  useEffect(() => {
    if (o.auto && m?.phase === 'player' && !sheet && total(m.p) >= 7) { const id = setTimeout(stand, 600); return () => clearTimeout(id); }
  }, [m, o.auto, sheet]);
  useEffect(() => {
    const key = e => {
      if (sheet || e.repeat || e.ctrlKey || e.metaKey || e.target.closest?.('input')) return;
      const k = e.key.toLowerCase();
      if (k === 'd') draw(); if (k === 's') stand(); if (k === 'n') step(deal);
    };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [sheet]);
  if (!m) return (
    <div className="page"><h1>New match</h1>
      <Select label="Difficulty" value={o.difficulty} options={LEVELS} onChange={difficulty => set({ difficulty })} />
      <Select label="Length" value={o.length} options={LENGTHS} onChange={length => set({ length })} />
      <Toggle label="Practice (no stats)" checked={o.practice} onChange={practice => set({ practice })} />
      <input className="input" placeholder="Seed code (optional)" aria-label="Seed code" maxLength={12} value={seed} onChange={e => setSeed(e.target.value.toUpperCase())} />
      <Button variant="gold" onClick={() => start(seed.trim() ? { seed: seed.trim() } : {})}>Start match</Button>
    </div>
  );
  const open = m.phase === 'done';
  const hand = (cards, hide) => <div className="hand">{cards.length ? cards.map((c, i) => <PlayingCard key={`${m.shuffles}-${c}`} id={c} hidden={hide} delay={i * 100} />) : <div className="card" />}</div>;
  const better = () => { const pool = [...m.deck, ...m.a], cur = total(m.p); return Math.round(100 * pool.filter(c => (cur + value(c)) % 10 > cur).length / pool.length); };
  const share = () => copy(`Lucky 9: ${m.score.p}-${m.score.a} vs ${m.difficulty} AI, ${m.points.p} points. Seed ${m.seed}`);
  return (
    <div className="page">
      <div className="row"><h2>{m.score.p} : {m.score.a}</h2><span>Round {m.round + (open ? 0 : 1)}{m.practice && ', practice'}</span><Button variant="ghost" aria-label="Pause" onClick={() => setSheet('pause')}><Pause size={20} /></Button></div>
      <div className="felt table">
        <span>{who.opponent}{open && `: ${total(m.a)}`}</span>{hand(m.a, !open)}
        <b className="banner" role="status">{open ? (m.result.w === 'draw' ? 'Draw' : m.result.w === 'player' ? `You win, +${m.result.pts}` : `${who.opponent} wins`) : m.phase === 'ai' ? 'Dealer is deciding' : m.phase === 'player' ? 'Your move' : 'Ready to deal'}</b>
        {open && <span>{m.result.labels.join(', ')}</span>}
        {hand(m.p, false)}<span>{who.name}{o.handValue && m.p.length > 0 && `: ${total(m.p)}`}</span>
      </div>
      {o.deckCounter && <p>{m.deck.length} cards left, {m.seen.length} seen</p>}
      {m.phase === 'player' && o.hints && <p>A draw raises your hand {better()}% of the time.</p>}
      {m.phase === 'player' && o.timer > 0 && <Countdown key={m.round} seconds={o.timer} paused={!!sheet} />}
      {m.phase === 'player' && <div className="actions"><Button variant="gold" onClick={draw}>Draw</Button><Button onClick={stand}>Stand</Button><Button aria-label="Surrender" onClick={() => (o.confirmSurrender ? setSheet('flag') : step(surrender))}><Flag size={20} /></Button></div>}
      {(m.phase === 'idle' || (open && !m.over)) && <Button variant="gold" onClick={() => step(deal)}>{open ? 'Next round' : 'Deal'}</Button>}
      {m.over && <div className="panel"><h2>{m.score.p > m.score.a ? 'Match won' : 'Match lost'}</h2><p>{m.points.p} points over {m.round} rounds. Seed {m.seed}</p>
        <div className="actions"><Button variant="gold" onClick={() => start()}>Rematch</Button><Button onClick={() => start({ seed: m.seed })}>Replay seed</Button><Button aria-label="Share result" onClick={share}><Share2 size={20} /></Button></div>
        <Button onClick={end}>New match</Button></div>}
      <Sheet open={sheet === 'pause'} title="Paused" onClose={close}><p>Seed {m.seed}. Your match saves automatically.</p><Button variant="gold" onClick={close}>Resume</Button><Button onClick={() => { close(); end(); }}>End match</Button></Sheet>
      <Sheet open={sheet === 'flag'} title="Surrender round?" onClose={close}><Button variant="gold" onClick={() => { step(surrender); close(); }}>Surrender</Button></Sheet>
    </div>
  );
}
