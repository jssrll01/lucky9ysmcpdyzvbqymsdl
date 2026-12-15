import { useState } from 'react';
import PlayingCard from '../components/PlayingCard.jsx';
import { Button, Toggle, toast } from '../components/ui.jsx';
import { shuffle, total, newSeed } from '../lib/engine.js';
import { useStore } from '../store/store.js';
import { set } from './Play.jsx';
const pair = () => shuffle(newSeed()).slice(0, 2);
export default function Rules() {
  const [h, setH] = useState(pair);
  const specials = useStore(s => s.settings.specials);
  const guess = n => { if (n !== total(h)) return toast('Try again. Keep only the last digit.'); toast('Correct'); setH(pair()); };
  return (
    <div className="page"><h1>How to play</h1>
      <p>Aces count 1, 2 to 9 count their number, 10 and face cards count 0. Only the last digit of the sum counts. Higher hand wins, equal hands draw.</p>
      <p>You and the dealer get two cards. An 8 or 9 ends the round at once. Otherwise you draw one card or stand, then the dealer does.</p>
      <p>A win is 10 points. Naturals add 5. Your points are multiplied by difficulty: 1, 1.5, 2 or 3.</p>
      <Toggle label="Special hand bonuses (new matches)" checked={specials} onChange={v => set({ specials: v })} />
      <h2>Practice: what is this hand worth?</h2>
      <div className="felt">{h.map(c => <PlayingCard key={c} id={c} />)}</div>
      <div className="grid">{[0,1,2,3,4,5,6,7,8,9].map(n => <Button key={n} onClick={() => guess(n)}>{n}</Button>)}</div>
    </div>
  );
}
