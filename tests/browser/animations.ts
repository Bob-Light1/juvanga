import type { Page } from '@playwright/test';

// Contrast is judged at rest. JUV-136 fades the learning-loop steps in over about 600 ms; CI's fast runner ran axe
// in the middle of that fade (2026-12-24) and measured a half-transparent step. Wait until no CSS animation that ends
// on the clock is still running. Looping ones (typing caret, thinking dots), scroll-driven ones and the learner's
// script-driven animations, which restart themselves, are left alone.
export async function entranceAnimationsDone(page: Page) {
  await page.waitForFunction(() => !document.getAnimations().some(animation => animation instanceof CSSAnimation
    && animation.timeline === document.timeline && animation.playState === 'running'
    && Number.isFinite(Number(animation.effect?.getComputedTiming().endTime))), undefined, { timeout: 10_000 });
}
