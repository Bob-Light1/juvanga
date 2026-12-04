# Useful animation

Selected tool: **Motion for React**, package `motion`, import `motion/react`. CSS for hover/focus and simple transitions. No Motion+ subscription required. GSAP, Lottie, Rive and 3D are not added to the foundation; a justified request may receive an ADR.

| Situation | Behavior | Target duration |
| --- | --- | --- |
| Button | Color/subtle shadow; immediate focus | 120 ms |
| Card or panel opening | Opacity and movement ≤8 px | 180–220 ms |
| Step change | Preserve context, focus heading | 200–240 ms |
| Exercise result | Short confirmation after actual response | ≤300 ms |
| Loading | Stable skeleton; text for long waits | No artificial delay |

Wrap the app in `MotionConfig reducedMotion="user"`. Use `useReducedMotion` to disable custom behaviors. Reduced preference: remove translation/zoom/parallax and progress animations; render immediately or use a very short fade. Respect the preference in CSS too. Completed animation does not mean completed server operation.

Animate mainly transform and opacity; no height transitions on long lists. No animation essential to understanding, forced scrolling, hijacked horizontal scrolling or autoplay video. Use LazyMotion/code splitting when measurements justify it; route budget in QUALITY.

Orientation motion (JUV-115, owner-selected "lively" level, 2026-11-26): the home loop steps rise 10 px and fade in with a 90 ms stagger (220 ms each), course cards lift 2 px on hover/focus (120 ms) and the worked-solution check draws in 300 ms when opened. These are CSS keyframes, not Motion components, so prerendered and no-JavaScript pages show complete content at rest; the public CSP forbids inline style attributes, so delays live in the stylesheet. Reduced motion keeps an immediate fade only.

Living lessons ([ADR-016](../architecture/decisions/016-living-lessons.md), owner review 2026-12-03):

- Diagram parts rise in sequence (320 ms, 120 ms stagger, markers pop, check marks draw) when they first scroll into view. Diagrams already on screen at hydration stay at rest.
- Headings, notes and figures rise in through a CSS scroll timeline, and a 4 px gold bar shows reading progress. Browsers without scroll timelines show static content.
- Quiz feedback rises in (220 ms), the current step bar grows (600 ms), and the completion sun pops (500 ms).
- ~~On request, "Voir l’animation" spotlights one diagram part at a time.~~ Superseded on 2026-12-03 by demos: on request, a scripted conversation types, streams, highlights errors in the answer and the source, and clears on a new chat (typing ≈35 ms per chunk, streaming ≈55 ms, notes held 1.4–4.5 s by length). New messages rise in (260 ms) and the active mark flashes twice. Reduced motion skips typing, streaming and movement but keeps the order. Since 2026-12-04 a demo stays folded until the reader chooses to watch or to read it.
- Reduced motion removes all of it.

Tests: normal and reduced modes; keyboard and focus changes; 360 px width; throttled CPU; interruption/resume; no unexpected content shift. Reference: https://motion.dev/docs/react-accessibility (consulted on 2026-11-06).
