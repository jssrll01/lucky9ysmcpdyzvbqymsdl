let deferred = null;
export const canInstall = () => !!deferred;
export async function install() { if (!deferred) return; await deferred.prompt(); deferred = null; }
export function protect() {
  const stop = e => e.preventDefault();
  const field = e => e.target.closest?.('input,textarea');
  addEventListener('contextmenu', stop);
  addEventListener('selectstart', e => { if (!field(e)) e.preventDefault(); });
  addEventListener('dragstart', stop);
  document.addEventListener('gesturestart', stop);
  document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => {
    const k = e.key.toUpperCase(), mod = e.ctrlKey || e.metaKey;
    if (/^F\d+$/.test(k) || (mod && (e.shiftKey || e.altKey) && /^Key[IJC]$/.test(e.code)) || (mod && k === 'U')) e.preventDefault();
  }, true);
}
export function initPwa(onUpdate) {
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; });
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
  addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('/sw.js');
      const tell = () => reg.waiting && navigator.serviceWorker.controller && onUpdate(() => {
        navigator.serviceWorker.addEventListener('controllerchange', () => location.reload(), { once: true });
        reg.waiting?.postMessage('skip');
      });
      tell();
      reg.addEventListener('updatefound', () => reg.installing?.addEventListener('statechange', tell));
    } catch {}
  });
}
