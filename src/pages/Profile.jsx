import { Crown, Shield, Star, User } from 'lucide-react';
import { Button } from '../components/ui.jsx';
import { useStore, setState } from '../store/store.js';
import { ACH } from '../lib/game.js';
const AVATARS = { user: User, crown: Crown, star: Star, shield: Shield };
const RANK = ['Novice', 'Player', 'Skilled', 'Expert', 'Master', 'Legend'];
export default function Profile() {
  const p = useStore(s => s.profile), st = useStore(s => s.stats);
  const set = patch => setState(s => ({ ...s, profile: { ...s.profile, ...patch } }));
  const level = Math.floor(Math.sqrt(st.xp / 100)) + 1, Icon = AVATARS[p.avatar] || User;
  return (
    <div className="page"><h1>Profile</h1>
      <div className="panel"><Icon size={40} /><h2>{p.name}</h2><p>Level {level}, {RANK[Math.min(RANK.length - 1, Math.floor((level - 1) / 3))]}, {st.xp} XP</p></div>
      <label>Your name<input className="input" maxLength={16} value={p.name} onChange={e => set({ name: e.target.value })} /></label>
      <label>Opponent name<input className="input" maxLength={16} value={p.opponent} onChange={e => set({ opponent: e.target.value })} /></label>
      <div className="actions">{Object.entries(AVATARS).map(([k, A]) => <Button key={k} variant={p.avatar === k ? 'gold' : ''} aria-label={k} onClick={() => set({ avatar: k })}><A size={20} /></Button>)}</div>
      <h2>Achievements</h2>
      {ACH.map(a => <div key={a.key + a.goal}><div className="row"><span>{a.name} {a.goal}</span><span>{Math.min(st[a.key], a.goal)}/{a.goal}</span></div><progress max={a.goal} value={st[a.key]} /></div>)}
    </div>
  );
}
