import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import PlayingCard from '../components/PlayingCard.jsx';
import { Button, Select, Sheet } from '../components/ui.jsx';
import { useStore, setState } from '../store/store.js';
export default function History() {
  const list = useStore(s => s.history);
  const [filter, setFilter] = useState('all'), [sort, setSort] = useState('new'), [view, setView] = useState(null), [wipe, setWipe] = useState(false);
  const shown = list.filter(x => filter === 'all' || x.won === filter);
  if (sort === 'old') shown.reverse();
  const remove = id => setState(s => ({ ...s, history: id ? s.history.filter(x => x.id !== id) : [] }));
  return (
    <div className="page"><h1>History</h1>
      <Select label="Show" value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'win', label: 'Wins' }, { value: 'loss', label: 'Losses' }]} />
      <Select label="Order" value={sort} onChange={setSort} options={[{ value: 'new', label: 'Newest' }, { value: 'old', label: 'Oldest' }]} />
      {!shown.length && <p>No matches here yet. Finish a match to record it.</p>}
      {shown.map(x => <div className="row" key={x.id}><Button className="grow" onClick={() => setView(x)}>{x.won} {x.score.p}-{x.score.a}, {x.difficulty}</Button><Button aria-label="Delete match" onClick={() => remove(x.id)}><Trash2 size={18} /></Button></div>)}
      {list.length > 0 && <Button onClick={() => setWipe(true)}>Delete all</Button>}
      <Sheet open={!!view} title="Rounds" onClose={() => setView(null)}>{view?.rounds.map(r => <div key={r.n}><p>Round {r.n}: you {r.pt}, dealer {r.at}</p><div className="hand small">{r.p.map(c => <PlayingCard key={c} id={c} />)}</div><p>Dealer</p><div className="hand small">{r.a.map(c => <PlayingCard key={c} id={c} />)}</div></div>)}</Sheet>
      <Sheet open={wipe} title="Delete all history?" onClose={() => setWipe(false)}><Button variant="gold" onClick={() => { remove(); setWipe(false); }}>Delete all</Button></Sheet>
    </div>
  );
}
