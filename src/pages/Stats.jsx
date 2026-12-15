import { useStore } from '../store/store.js';
export default function Stats() {
  const s = useStore(x => x.stats), h = useStore(x => x.history);
  const rounds = h.flatMap(x => x.rounds);
  const dist = [0,1,2,3,4,5,6,7,8,9].map(n => rounds.filter(r => r.pt === n).length);
  const max = Math.max(1, ...dist);
  const drawn = rounds.filter(r => r.p.length === 3);
  const pct = (a, b) => (b ? Math.round((100 * a) / b) + '%' : 'None yet');
  const tiles = [['Matches', s.games], ['Wins', s.wins], ['Losses', s.losses], ['Drawn rounds', s.draws], ['Win rate', pct(s.wins, s.games)], ['Streak', s.streak], ['Best streak', s.best], ['Naturals', s.naturals], ['Points', s.points.toLocaleString()], ['Average hand', rounds.length ? (rounds.reduce((a, r) => a + r.pt, 0) / rounds.length).toFixed(1) : 'None yet'], ['Third card wins', pct(drawn.filter(r => r.w === 'player').length, drawn.length)], ['Minutes played', Math.round(s.playMs / 60000)]];
  return (
    <div className="page"><h1>Statistics</h1>
      <div className="grid two">{tiles.map(([k, v]) => <div className="panel" key={k}><small>{k}</small><h2>{v}</h2></div>)}</div>
      <h2>By difficulty</h2>
      {['easy','normal','hard','expert'].map(d => { const g = h.filter(x => x.difficulty === d); return <div className="row" key={d}><span>{d}</span><span>{pct(g.filter(x => x.won === 'win').length, g.length)}</span></div>; })}
      <h2>Hand values</h2>
      <svg viewBox="0 0 200 90" role="img" aria-label="Hand value distribution">{dist.map((n, i) => <g key={i}><rect x={i * 20 + 3} y={75 - (n / max) * 70} width="14" height={(n / max) * 70} fill="#d4af5a" /><text x={i * 20 + 10} y="87" fontSize="9" textAnchor="middle" fill="#a5a89f">{i}</text></g>)}</svg>
      <p>Charts and averages use your last 50 matches.</p>
    </div>
  );
}
