import { lazy, Suspense, useEffect } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import { Skeleton, ToastHost } from './components/ui.jsx';
import { useStore } from './store/store.js';
import './styles/extra.css';
const PAGES = Object.entries({ '/play': () => import('./pages/Play.jsx'), '/rules': () => import('./pages/Rules.jsx'), '/stats': () => import('./pages/Stats.jsx'), '/history': () => import('./pages/History.jsx'), '/profile': () => import('./pages/Profile.jsx'), '/settings': () => import('./pages/Settings.jsx'), '/about': () => import('./pages/About.jsx'), '*': () => import('./pages/Home.jsx') }).map(([path, load]) => [path, lazy(load)]);
export default function App() {
  const o = useStore(s => s.settings);
  useEffect(() => {
    const r = document.documentElement;
    r.style.setProperty('--cw', o.cardSize + 'px');
    r.style.setProperty('--cr', o.radius + 'px');
    r.style.setProperty('--felt', { emerald: '#0f4a35', forest: '#17402a', charcoal: '#222523' }[o.felt] || '#0f4a35');
    Object.assign(r.dataset, { back: o.cardBack, motion: o.motion, compact: o.compact, left: o.leftHanded });
  }, [o]);
  return (
    <HashRouter>
      <Layout><Suspense fallback={<Skeleton />}><Routes>{PAGES.map(([path, Page]) => <Route key={path} path={path} element={<Page />} />)}</Routes></Suspense></Layout>
      <ToastHost />
    </HashRouter>
  );
}
