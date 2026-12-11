// JUV-124 (DEC-20, ADR-018): applies a stored appearance choice before the first paint, so a page never
// flashes in the other scheme. It is a classic same-origin script, allowed by script-src 'self'.
// It blocks parsing while it runs: keep it this small. Key and values match apps/web/src/theme/theme.ts.
(function () {
  try {
    var choice = window.localStorage.getItem('juvanga.theme');
    if (choice !== 'light' && choice !== 'dark') return;
    document.documentElement.setAttribute('data-theme', choice);
    var meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.setAttribute('content', choice);
  } catch (error) {
    // Storage refused or unavailable: the device setting applies.
  }
})();
