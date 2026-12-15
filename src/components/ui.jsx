import { useEffect, useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
export function Button({ variant = '', className = '', children, ...p }) {
  const ripple = e => {
    const b = e.currentTarget, r = b.getBoundingClientRect(), s = document.createElement('span');
    s.className = 'rip'; s.style.left = e.clientX - r.left + 'px'; s.style.top = e.clientY - r.top + 'px';
    s.onanimationend = () => s.remove(); b.appendChild(s);
  };
  return <button type="button" className={`btn ${variant} ${className}`} onPointerDown={ripple} {...p}>{children}</button>;
}
export function Sheet({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return;
    const k = e => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    return () => removeEventListener('keydown', k);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="veil" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={title}>
        <div className="row"><h2>{title}</h2><Button variant="ghost" aria-label="Close" onClick={onClose}><X size={20} /></Button></div>
        {children}
      </div>
    </div>
  );
}
export const Toggle = ({ label, checked, onChange }) => (
  <div className="field"><span>{label}</span><button type="button" role="switch" aria-label={label} aria-checked={checked} className="toggle" onClick={() => onChange(!checked)}><i /></button></div>
);
export function Select({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="field"><span>{label}</span>
      <Button variant="ghost" aria-haspopup="listbox" onClick={() => setOpen(true)}>{options.find(o => o.value === value)?.label}<ChevronDown size={18} /></Button>
      <Sheet open={open} title={label} onClose={() => setOpen(false)}>
        {options.map(o => <Button key={o.value} onClick={() => { onChange(o.value); setOpen(false); }}>{o.label}{o.value === value && <Check size={18} />}</Button>)}
      </Sheet>
    </div>
  );
}
export function Slider({ label, value, min = 0, max = 100, step = 1, onChange }) {
  const set = v => onChange(Math.min(max, Math.max(min, Math.round(v / step) * step)));
  const drag = e => { const r = e.currentTarget.getBoundingClientRect(); set(min + ((e.clientX - r.left) / r.width) * (max - min)); };
  return (
    <div className="field"><span>{label}</span>
      <div className="slider" role="slider" tabIndex={0} aria-label={label} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value}
        onPointerDown={e => { e.currentTarget.setPointerCapture(e.pointerId); drag(e); }}
        onPointerMove={e => e.buttons && drag(e)}
        onKeyDown={e => { if (e.key === 'ArrowRight') set(value + step); if (e.key === 'ArrowLeft') set(value - step); }}>
        <i style={{ left: ((value - min) / (max - min)) * 100 + '%' }} />
      </div>
    </div>
  );
}
export const toast = (text, action) => dispatchEvent(new CustomEvent('toast', { detail: { text, action } }));
export function ToastHost() {
  const [t, setT] = useState(null);
  useEffect(() => {
    let id;
    const on = e => { clearTimeout(id); setT(e.detail); if (!e.detail.action) id = setTimeout(() => setT(null), 2600); };
    addEventListener('toast', on);
    return () => { clearTimeout(id); removeEventListener('toast', on); };
  }, []);
  return t && <div className="toast row" role="status"><span>{t.text}</span>{t.action && <Button variant="gold" onClick={t.action.run}>{t.action.label}</Button>}</div>;
}
export const Skeleton = () => <div className="page" aria-hidden="true"><div className="skel" /><div className="skel" /><div className="skel" /></div>;
