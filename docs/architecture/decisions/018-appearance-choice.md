# ADR-018 — Appearance choice applied before the first paint

- Date: 2026-12-11
- Status: adopted for JUV-124
- Owner: Claude (project owner request, [DEC-20](../../product/DECISIONS.md#dec-20-appearance-choice-stored-on-the-device--2026-12-11))
- Related tickets: JUV-118 (dark scheme), JUV-124. ADR-017 stays reserved for the Rive animation (JUV-122).

## Context and constraints

JUV-118 added a dark scheme driven only by `prefers-color-scheme`. DEC-20 lets the learner override it with "Clair" or "Sombre". The design must hold these constraints:
- Pages are prerendered. A stored choice must be painted from the first frame, without a flash of the device scheme.
- The content security policy stays `script-src 'self'; style-src 'self'`: no inline script, no inline style attribute.
- Without JavaScript, and if the boot script fails, pages keep following the device exactly as before.
- The offline fallback page stays script-free ([ADR-013](013-public-offline.md)). The initial JavaScript budget (250 KiB gzip) still holds.

## Decision

1. **One switch, on the root element:** `html[data-theme="light"]` or `html[data-theme="dark"]`. When the attribute is absent, the scheme is automatic.
2. **The scheme lives in the tokens only.**
   - `packages/design/tokens.css` writes the dark values twice, in identical blocks:
     - `:root[data-theme="dark"]`, for an explicit choice;
     - `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) }`, for the device.
   - `scripts/contrast.mjs` (run by `check:contrast` and the unit tests) refuses to run if the two blocks differ, or if the second leaves its media query. It then checks every contrast pair in both schemes.
   - Components no longer query the scheme. These scheme-dependent roles are tokens:
     - night-panel background, text and edge;
     - image dimming and card hover shadow;
     - which header lockup is displayed.
3. **Two lockups:** the header holds both `juvanga-lockup.svg` and `juvanga-lockup-dark.svg`, and the tokens display one of them. The previous `<picture>` source used a media query, which cannot see a choice made in the page.
4. **Boot script:** `/theme.js` is a classic, synchronous, same-origin script placed in `<head>` before the stylesheets.
   - It reads `juvanga.theme`. If the value is exactly `light` or `dark`, it sets `data-theme` and the `color-scheme` meta. It ignores every other value and every storage error.
   - It is under 1 KB, it is precached by the service worker, and it is counted in the JavaScript budget.
   - The offline fallback page stays script-free, as [ADR-013](013-public-offline.md) requires, so it always follows the device.
5. **Application:** `apps/web/src/theme/theme.ts` applies, stores and reads the choice.
   - A `useSyncExternalStore` store reads the applied attribute. Its server snapshot is "auto", so the prerendered HTML and hydration match.
   - A `storage` event updates other open tabs.
   - `ThemeSwitch` is a native radio group at the end of the footer. It keeps its place but stays `visibility: hidden` until hydration, so nothing moves after load and no dead control is shown without JavaScript.

## Alternatives considered

- **Inline boot script allowed by a CSP hash:** saves one request on a first visit, but changes the security policy and needs a build step to keep the hash in step. Rejected for M0.
- **Apply the choice in React after hydration:** shows the device scheme first on every load, then flips. Rejected.
- **Cookie and server rendering:** M0 serves static files with no server code. Rejected.
- **The CSS `light-dark()` function:** one declaration per token. It is missing before Chrome 123 and Safari 17.5, and in a custom property an unsupported value breaks every colour, not just the dark ones. Revisit when the browser floor allows it.
- **Let the script also set the attribute for the automatic case, and drop the media query:** the dark scheme would then need JavaScript. Rejected.
- **Animate the change with a view transition:** the page's root transition is deliberately instant (JUV-118), and an instant change is the common convention. Not done.

## Consequences, costs and limitations

- A first visit makes one more small, render-blocking request. Later visits get it from the service worker cache.
- The JavaScript total grows by under 1 KB gzip, script and switch included.
- The second lockup (8.5 KB) is downloaded on a first visit. It was already precached.
- The dark values appear twice in the source; the contrast check prevents drift.
- The choice is per browser. Clearing site data removes it together with the reading history and the offline copies.

## Deviations from the V1.3 dossier

None. The dossier does not cover appearance.

## Migration or rollback

No data migration. To roll back:
- remove the switch and `theme.js`, then the token blocks for the explicit choice;
- restore the privacy notice and help text in the same change.

A stored `juvanga.theme` is then ignored, and clearing site data removes it.

## Validation

- `tests/theme.test.mjs` covers the store, the boot script in isolation (including refused storage and invalid values) and the token drift check.
- `tests/browser/theme.spec.ts` applies the production policy to every page, and checks:
  - the choice and its reload in both device schemes, including with the application script blocked;
  - the script-free offline page, which follows the device;
  - keyboard use and tab synchronisation;
  - refused storage;
  - the page without JavaScript.
- [Validation](../../delivery/VALIDATION-JUV-124.md).
