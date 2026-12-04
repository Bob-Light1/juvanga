import { useSyncExternalStore } from 'react';

const subscribeNever = () => () => {};

// False in the prerendered HTML, true once React runs in the browser. Controls that need JavaScript
// render only when this is true, so pages without JavaScript never show a dead button.
export function useHydrated() {
  return useSyncExternalStore(subscribeNever, () => true, () => false);
}
