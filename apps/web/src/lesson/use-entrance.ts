import { useEffect, useState, type RefObject } from 'react';

// ADR-016 entrance motion. Content that is already on screen when the page hydrates stays at rest,
// so prerendered text never disappears; content further down plays once when it scrolls into view.
export type Entrance = 'rest' | 'ready' | 'play';

export function useEntrance(target: RefObject<Element | null>, threshold = 0.3): Entrance {
  const [state, setState] = useState<Entrance>('rest');
  useEffect(() => {
    const element = target.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    let first = true;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.some(entry => entry.isIntersecting);
      if (first) {
        first = false;
        if (visible) { observer.disconnect(); return; }
        setState('ready');
        return;
      }
      if (visible) { setState('play'); observer.disconnect(); }
    }, { threshold });
    observer.observe(element);
    return () => observer.disconnect();
  }, [target, threshold]);
  return state;
}
