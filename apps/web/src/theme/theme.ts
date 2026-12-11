import { useSyncExternalStore } from 'react';

// JUV-124 (DEC-20, ADR-018): the learner may override the device appearance. "auto" is the default and is never
// stored; "light" or "dark" is kept under one key so public/theme.js can apply it before the first paint.
// Keep the key and values in step with apps/web/public/theme.js.
export const themeChoices = ['auto', 'light', 'dark'] as const;
export type ThemeChoice = typeof themeChoices[number];
export const themeKey = 'juvanga.theme';

type ThemeStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem'>;
type ThemeRoot = { dataset: DOMStringMap; ownerDocument: Pick<Document, 'querySelector'> };

export const isExplicit = (value: unknown): value is 'light' | 'dark' => value === 'light' || value === 'dark';

// Anything other than an exact stored value means "follow the device".
export function readStoredTheme(storage: Pick<Storage, 'getItem'> | null): ThemeChoice {
  try {
    const value = storage?.getItem(themeKey);
    return isExplicit(value) ? value : 'auto';
  } catch {
    return 'auto';
  }
}

// Returns false when the browser refuses storage: the choice still applies to the open pages, but is not remembered.
export function storeTheme(storage: ThemeStorage | null, choice: ThemeChoice): boolean {
  try {
    if (!storage) return false;
    if (isExplicit(choice)) storage.setItem(themeKey, choice);
    else storage.removeItem(themeKey);
    return true;
  } catch {
    return false;
  }
}

// The tokens react to html[data-theme]; the color-scheme meta also tells the browser which canvas to paint
// before the stylesheet arrives on the next page load.
export function applyTheme(root: ThemeRoot, choice: ThemeChoice) {
  if (isExplicit(choice)) root.dataset.theme = choice;
  else delete root.dataset.theme;
  root.ownerDocument.querySelector('meta[name="color-scheme"]')?.setAttribute('content', isExplicit(choice) ? choice : 'light dark');
}

export const appliedTheme = (root: Pick<HTMLElement, 'dataset'>): ThemeChoice => isExplicit(root.dataset.theme) ? root.dataset.theme : 'auto';

const changed = 'juvanga:theme';
const browserStorage = () => { try { return window.localStorage; } catch { return null; } };

function subscribe(notify: () => void) {
  // Another tab changed the choice: follow it here too, so two open pages never disagree.
  const fromOtherTab = (event: StorageEvent) => {
    if (event.key !== themeKey && event.key !== null) return;
    applyTheme(document.documentElement, readStoredTheme(browserStorage()));
    notify();
  };
  window.addEventListener(changed, notify);
  window.addEventListener('storage', fromOtherTab);
  return () => { window.removeEventListener(changed, notify); window.removeEventListener('storage', fromOtherTab); };
}

export function chooseTheme(choice: ThemeChoice) {
  applyTheme(document.documentElement, choice);
  storeTheme(browserStorage(), choice);
  window.dispatchEvent(new Event(changed));
}

// The prerendered HTML and hydration both show "auto"; the applied choice fills in right after.
export function useTheme(): ThemeChoice {
  return useSyncExternalStore(subscribe, () => appliedTheme(document.documentElement), () => 'auto');
}
