import { useState } from 'react';
import { Button, Select, Sheet, Slider, Toggle, toast } from '../components/ui.jsx';
import { useStore, setState, getState } from '../store/store.js';
import { canInstall, install } from '../lib/system.js';
import { copy } from '../lib/game.js';
import { set, LEVELS, LENGTHS } from './Play.jsx';
const opts = list => list.map(v => ({ value: v, label: String(v) }));
const TOGGLES = { sound: 'Sound', haptics: 'Vibration', handValue: 'Show hand value', deckCounter: 'Show deck counter', hints: 'Odds hints', auto: 'Auto stand on 7 or more', leftHanded: 'Left handed', confirmSurrender: 'Confirm surrender', compact: 'Compact layout' };
export default function Settings() {
  const o = useStore(s => s.settings);
  const [text, setText] = useState(''), [ask, setAsk] = useState(null);
  const load = () => {
    try { if (JSON.parse(text).v !== 1) throw new Error(); localStorage.setItem('lucky9', text); location.reload(); }
    catch { toast('That is not a Lucky 9 backup'); }
  };
  const reset = () => {
    if (ask === 'all') { try { localStorage.removeItem('lucky9'); } catch {} location.reload(); return; }
    setState(s => ({ ...s, history: [], stats: Object.fromEntries(Object.keys(s.stats).map(k => [k, 0])) })); setAsk(null);
  };
  return (
    <div className="page"><h1>Settings</h1>
      <Select label="Default difficulty" value={o.difficulty} options={LEVELS} onChange={difficulty => set({ difficulty })} />
      <Select label="Default length" value={o.length} options={LENGTHS} onChange={length => set({ length })} />
      <Select label="Turn timer (seconds)" value={o.timer} options={opts([0, 10, 20])} onChange={timer => set({ timer })} />
      <Select label="Animation" value={o.motion} options={opts(['normal', 'reduced', 'off'])} onChange={motion => set({ motion })} />
      <Select label="Card back" value={o.cardBack} options={opts(['classic', 'gold', 'noir'])} onChange={cardBack => set({ cardBack })} />
      <Select label="Table felt" value={o.felt} options={opts(['emerald', 'forest', 'charcoal'])} onChange={felt => set({ felt })} />
      <Slider label="Card size" min={56} max={96} step={4} value={o.cardSize} onChange={cardSize => set({ cardSize })} />
      <Slider label="Corner radius" min={4} max={16} value={o.radius} onChange={radius => set({ radius })} />
      <Slider label="Volume" step={10} value={o.volume} onChange={volume => set({ volume })} />
      {Object.entries(TOGGLES).map(([k, label]) => <Toggle key={k} label={label} checked={o[k]} onChange={v => set({ [k]: v })} />)}
      <h2>Data</h2>
      <p>Using {(JSON.stringify(getState()).length / 1024).toFixed(1)} KB on this device.</p>
      <textarea className="input" rows={3} aria-label="Backup data" placeholder="Backup JSON" value={text} onChange={e => setText(e.target.value)} />
      <div className="actions"><Button onClick={() => { const j = JSON.stringify(getState()); setText(j); copy(j); }}>Export</Button><Button onClick={load}>Import</Button></div>
      <div className="actions"><Button onClick={() => setAsk('stats')}>Reset stats</Button><Button onClick={() => setAsk('all')}>Reset all</Button></div>
      <Button variant="gold" onClick={() => (canInstall() ? install() : toast('Use your browser menu: Install app or Add to Home Screen'))}>Install app</Button>
      <Sheet open={!!ask} title="This cannot be undone" onClose={() => setAsk(null)}><Button variant="gold" onClick={reset}>Reset {ask}</Button></Sheet>
    </div>
  );
}
