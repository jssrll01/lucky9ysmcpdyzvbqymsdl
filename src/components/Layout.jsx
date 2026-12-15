import { NavLink, useLocation } from 'react-router-dom';
import { BarChart3, BookOpen, History, Home, Settings, Spade } from 'lucide-react';
const TABS = [['/', 'Home', Home], ['/play', 'Play', Spade], ['/rules', 'Rules', BookOpen], ['/stats', 'Stats', BarChart3], ['/history', 'History', History], ['/settings', 'Settings', Settings]];
export default function Layout({ children }) {
  const { pathname } = useLocation();
  const i = Math.max(0, TABS.findIndex(t => t[0] === pathname));
  return (
    <>
      <main className="app">{children}</main>
      <nav className="nav" aria-label="Main"><ul>
        <li className="ind" style={{ transform: `translateX(${i * 100}%)` }} aria-hidden="true" />
        {TABS.map(([to, label, Icon]) => <li key={to}><NavLink to={to} end><Icon size={20} />{label}</NavLink></li>)}
      </ul></nav>
    </>
  );
}
