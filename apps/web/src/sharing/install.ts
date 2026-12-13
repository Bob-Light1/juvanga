import { useSyncExternalStore } from 'react';

// JUV-121: browsers fire beforeinstallprompt once, early, so the listener starts with the first script run.
// The deferred prompt is only shown when the learner presses the invitation's button.
type InstallPromptEvent = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
export type InstallOption = 'prompt' | 'apple' | 'none';

let deferred: InstallPromptEvent | undefined;
let installed = false;
const listeners = new Set<() => void>();
const publish = () => listeners.forEach(listener => listener());

export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); deferred = event as InstallPromptEvent; publish(); });
  window.addEventListener('appinstalled', () => { deferred = undefined; installed = true; publish(); });
}

/** iPhone, iPod and iPad. Since iPadOS 13, Safari on iPad presents itself as a Mac; only a touch screen tells them apart. */
export function isAppleTouch(userAgent: string, maxTouchPoints: number) {
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1);
}

function current(): InstallOption {
  const standalone = window.matchMedia?.('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
  if (installed || standalone) return 'none';
  if (deferred) return 'prompt';
  // iPhone and iPad have no install prompt: the invitation explains the Share menu instead.
  return isAppleTouch(navigator.userAgent, navigator.maxTouchPoints ?? 0) ? 'apple' : 'none';
}

export function useInstallOption(): InstallOption {
  return useSyncExternalStore(listener => { listeners.add(listener); return () => listeners.delete(listener); }, current, () => 'none');
}

/** Shows the browser's own install dialog; returns whether the learner accepted. */
export async function promptInstall() {
  const event = deferred;
  if (!event) return false;
  deferred = undefined;
  publish();
  await event.prompt();
  return (await event.userChoice).outcome === 'accepted';
}
