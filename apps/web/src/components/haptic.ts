// JUV-118: a short vibration that confirms a real learner action, such as a correct quiz answer.
// It only runs inside a user gesture, never repeats on its own, and stays silent with reduced motion
// or on devices without the Vibration API (most desktops and iOS Safari).
export const haptics = { success: 12, complete: [12, 70, 18] } as const;

export function haptic(pattern: number | readonly number[]) {
  if (typeof navigator === 'undefined' || typeof navigator.vibrate !== 'function') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  try { navigator.vibrate(typeof pattern === 'number' ? pattern : [...pattern]); } catch { /* Vibration is a courtesy; failure changes nothing. */ }
}
