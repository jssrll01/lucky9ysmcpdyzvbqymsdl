import { Link } from 'react-router-dom';
import PlayingCard from '../components/PlayingCard.jsx';
import { useStore } from '../store/store.js';
export default function Home() {
  const live = useStore(s => !!s.current), name = useStore(s => s.profile.name);
  return (
    <div className="page"><header><h1>Lucky 9</h1><p>Welcome, {name}. No chips, no wagers.</p></header>
      <div className="felt"><PlayingCard id={3} /><PlayingCard id={17} delay={150} /></div>
      <Link className="btn gold" to="/play">{live ? 'Resume match' : 'Play'}</Link>
      <Link className="btn" to="/profile">Profile and achievements</Link>
      <Link className="btn ghost" to="/about">About</Link>
    </div>
  );
}
