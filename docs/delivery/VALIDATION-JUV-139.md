# JUV-139 — Keep the phone's bar icons visible in the installed app

Owner: Claude · Branch: `feat/JUV-139-system-bars`, from `main` at `141e063` · Date: 2026-12-24 · Status: `in_review`; merged into `main` with JUV-137 at the owner's request, awaits a check on the owner's phone.

## Finding

The owner's screenshot of the installed Android app, phone in its light setting, shows the time, battery and navigation buttons in black on night-blue bars. The app declared one `theme_color`, `#14213D`, for every phone, and that phone drew dark icons over it.

## Change

- The manifest's `theme_color` is the light page's white.
- Every page, and the offline page, declares two `theme-color` values: white for phones set to light, `#0E1830` for phones set to dark.
- The bars follow the phone, not the "Apparence" choice made in the page: the phone picks its icon colour from its own setting. A reader who chooses "Sombre" on a phone set to light keeps white bars.

A unit test ties these values to the page colours in `tokens.css`.

## Tests

On this branch, 2026-12-24, Node 24, Playwright's bundled Chromium: `npm run verify` passed (155 unit tests); browser suite 85/85, `pwa.spec.ts` alone 6/6, reader suite 33/33.

## Not verified

No Android phone was available to Claude. Bar colours [vary by device, browser and Android version](https://meta.discourse.org/t/android-bottom-navigation-bar-color-issues-in-discourse-pwa/381137) according to a forum discussion, not an official source. The bottom bar on a phone set to dark is the main doubt: Chrome may use the manifest's white there.

An installed app does not change at once: Chrome checks the manifest at launch, then updates once the app is closed and the phone is charging on Wi-Fi, [possibly up to 30 days later](https://web.dev/articles/manifest-updates). Reinstalling the app applies it immediately.
