import { useEffect, useState, useSyncExternalStore } from 'react';
import { useLocation } from 'react-router';
import { Button, More } from '../components/ui';
import { Icon } from '../components/icons';
import { messages } from '../i18n/index.ts';

const subscribeConnection = (listener: () => void) => {
  window.addEventListener('online', listener);
  window.addEventListener('offline', listener);
  return () => { window.removeEventListener('online', listener); window.removeEventListener('offline', listener); };
};

// JUV-138: on a weak connection the offline copy must not compete with the page being opened.
function afterLoad(action: () => void) {
  if (document.readyState === 'complete') { action(); return () => {}; }
  window.addEventListener('load', action, { once: true });
  return () => window.removeEventListener('load', action);
}

// Only actionable conditions are shown: a lost connection and a waiting release. A browser that cannot
// prepare offline copies stays silent: online reading works and the offline fallback explains real failures.
export function PwaStatus() {
  const { pathname } = useLocation();
  const offline = useSyncExternalStore(subscribeConnection, () => !navigator.onLine, () => false);
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);
  const [updating, setUpdating] = useState(false);
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    let disposed = false;
    let registration: ServiceWorkerRegistration | undefined;
    let worker: ServiceWorker | null = null;
    const changed = () => {
      if (!disposed && registration?.waiting && navigator.serviceWorker.controller) setWaiting(registration.waiting);
    };
    const found = () => {
      worker?.removeEventListener('statechange', changed);
      worker = registration?.installing ?? null;
      worker?.addEventListener('statechange', changed);
    };
    const cancel = afterLoad(() => navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).then(value => {
      if (disposed) return;
      registration = value;
      changed(); found();
      value.addEventListener('updatefound', found);
    }).catch(() => { /* Online reading needs no worker. */ }));
    return () => {
      disposed = true;
      cancel();
      registration?.removeEventListener('updatefound', found);
      worker?.removeEventListener('statechange', changed);
    };
  }, []);
  useEffect(() => {
    if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return;
    const keep = () => {
      void navigator.serviceWorker.ready.then(value => {
        // Course images already received; a failed load has no body and is not asked for again.
        const media = (performance.getEntriesByType('resource') as PerformanceResourceTiming[]).filter(entry => entry.decodedBodySize > 0)
          .map(entry => new URL(entry.name)).filter(url => url.origin === location.origin && url.pathname.startsWith('/media/')).map(url => url.pathname);
        value.active?.postMessage({ type: 'keep-public-pages', path: pathname, media });
      });
    };
    const cancel = afterLoad(keep);
    window.addEventListener('online', keep);
    return () => { cancel(); window.removeEventListener('online', keep); };
  }, [pathname]);
  function update() {
    if (!waiting || updating) return;
    setUpdating(true);
    // Reload only after this explicit action. Consent and reading storage are untouched.
    navigator.serviceWorker.addEventListener('controllerchange', () => window.location.reload(), { once: true });
    waiting.postMessage('activate-public-release');
  }
  const copy = messages.pwa;
  return <aside className="pwa-status" aria-label={copy.label}>
    {offline && <div className="pwa-notice"><p role="status" className="status-with-icon"><Icon name="offline" />{copy.offline}</p><More><p>{copy.offlineMore}</p></More></div>}
    {waiting && <div className="pwa-notice"><p role="status">{copy.update}</p>
      <Button variant="secondary" disabled={updating} onClick={update}>{updating ? copy.updating : copy.accept}</Button>
      <More><p>{copy.updateMore}</p></More></div>}
  </aside>;
}
