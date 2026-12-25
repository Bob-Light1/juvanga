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
- Headings, notes and figures rise in through a CSS scroll timeline, and a 4 px bar shows reading progress. Browsers without scroll timelines show static content.
- Quiz feedback rises in (220 ms), the current step bar grows (600 ms), and the completion sun pops (500 ms).
- ~~On request, "Voir l’animation" spotlights one diagram part at a time.~~ Superseded on 2026-12-03 by demos: on request, a scripted conversation types, streams, highlights errors in the answer and the source, and clears on a new chat (typing ≈35 ms per chunk, streaming ≈55 ms, notes held 1.4–4.5 s by length). New messages rise in (260 ms) and the active mark flashes twice. Reduced motion skips typing, streaming and movement but keeps the order. Since 2026-12-04 a demo stays folded until the reader chooses to watch or to read it.
- Reduced motion removes all of it.

Visual polish (JUV-118, owner-approved plan, 2026-12-10):

- Page changes use React's `<ViewTransition>` around the page content (React 19.3; React Router's own `viewTransition` prop is deprecated). Only the new page body animates: it fades in and rises 8 px in 200 ms (`--duration-normal`). The frame (header, footer, background), the phone tab bar and the old page switch at once. Focus and scroll move in a layout effect, before the browser captures the new page. Browsers without view transitions swap pages instantly, and browser Back/Forward does not animate.
- Revised after the owner's phone review on 2026-12-11. The first version faded the old page out in 120 ms and let the browser morph the page snapshot. That snapshot sat wherever the reader had scrolled, so text slid across the screen, over the fixed tab bar, while both pages were half transparent. The phone tab bar now has its own `view-transition-name` (`juv-tabs`) so the incoming page is painted under it, as on the live page. Do not reintroduce an old-page or group animation on a scrolled page body.
- Buttons, demo buttons and quiz options scale to 0.97 while pressed (120 ms).
- Illustrated states (not-found, missing lesson, offline, empty catalogue, empty resume, course end) pop in once (500 ms). At the course end the learner lifts her raised arms a little higher, twice, from the shoulder (640 ms) and four sparkles twinkle once in sequence. Nothing loops.
- A short vibration (12 ms) confirms a right quiz answer; a completed quiz or a fully self-assessed exercise vibrates `[12, 70, 18]`. It only follows a learner gesture and never runs with reduced motion or without the Vibration API.
- Reduced motion removes view-transition animations, the pressed scale, scene motion and vibration.

Local reading history (JUV-119, 2026-12-11): when a lesson becomes read on this device, its ray on the course sun turns gold over 300 ms (`--duration-slow`) and a 12 ms vibration confirms it. Nothing else moves. Reduced motion makes the change instant and removes the vibration.

Home page (JUV-120, 2026-12-11; hero since JUV-137, 2026-12-24):
- The learner still greets once, now above the challenge card (inside it on phones). The four loop steps and their stagger are gone.
- Challenge answers appear at once, without movement. A found error gives the 12 ms success vibration.
- The home demo is the one exception to folded demos. Its transcript is open at rest and the film starts once, by itself, when 40% of the demo is in view. Pause, "Tout afficher" and "Revoir la démo" stay available, and the film never starts again by itself.
- With reduced motion, or without JavaScript, the home demo never starts by itself and shows the complete transcript.
- The home demo's control row has a fixed height, and, as in every demo since JUV-123, its screen and composer keep one size, so playing never moves the page.
- The hero row keeps one fixed height whether it shows the course facts or a returning learner's resume.

Demo phones (JUV-123, owner request of 2026-12-11; [ADR-016 point 12](../architecture/decisions/016-living-lessons.md#decision)):
- The phone keeps one height when shown, while playing and after the film; text scrolls inside it.
- The screen follows new lines until the reader scrolls up; "Voir la suite" returns to the end.
- A film pauses when its demo leaves the screen or the tab is hidden. "Masquer la démo" stops it.
- Nothing here animates: reduced motion changes nothing in this behavior.

Tap feedback and image viewer (JUV-123, owner phone review of 2026-12-11):
- Mobile browsers painted a sky-blue box behind every tapped control. That highlight is off site-wide. Instead, buttons, the "Voir la suite" pill, the appearance switch and viewer buttons scale to 0.97 while pressed, the phone tab bar fills like the current tab, and text links, disclosures and checklist rows dim to 70%. Control labels are not selectable, so a quick double click or long press does not paint them blue either.
- A shown course image opens in a full-screen viewer. It fades in over 200 ms, and button, key and double-tap zooms glide over 200 ms. Pinch, drag and wheel follow the pointer with no easing.
- Reduced motion keeps the dimming and removes the scale, the fade and the zoom glide.

Tests: normal and reduced modes; keyboard and focus changes; 360 px width; throttled CPU; interruption/resume; no unexpected content shift. Reference: https://motion.dev/docs/react-accessibility (consulted on 2026-11-06).

## Depth and light (JUV-136, 2026-12-19, DEC-38)

Still the "lively" level. Nothing plays without a page opening, a scroll or a gesture, and nothing loops except the typing caret and the thinking dots while a demo plays (JUV-117).

- **Home page, once when it opens:** the learner fades in. ~~The gold line under the title draws from left to right (700 ms).~~ Replaced by JUV-143 below.
- **On scroll,** where the browser supports scroll timelines: cards slide up by 40 px as they enter the screen. Cards move without fading, so their text is readable at every moment. Other browsers show everything in place.
- **Header (from 701 px wide and 560 px tall):** it stays at the top, and its white background appears with the first 72 px scrolled. In a lower window, such as a phone held sideways, it scrolls away with the page. It has its own view-transition layer (`juv-header`), like the phone tab bar, so incoming pages are painted under it.
- **Mouse only:** buttons and course cards rise by 2–3 px, and arrows move by 4 px.
- **Reduced motion** removes all of it: everything is in place from the first frame.

## Living learner (JUV-122, 2026-12-13)

The learner is animated with Motion's small WAAPI animator (`useAnimateMini`), not Rive ([DEC-26](../product/DECISIONS.md#dec-26-rive-dropped-the-learner-is-animated-with-motion--2026-12-13)). A Rive plan from earlier that day ([ADR-017](../architecture/decisions/017-rive-animation.md)) was rejected.

- **Home loop:** she waves 0.7 s after 60% of the loop is in view with the tab visible. Her right hand leaves the notebook and opens on its way up (420 ms), then the forearm waves twice (1 s), the wrist following 50 ms late. She blinks once (200 ms), then the arm comes back to the notebook; the whole greeting lasts 1.9 s. Since JUV-145 (2026-12-25) it is one jointed arm that moves: a joint and the part before it must share the same moments, or the hand leaves its sleeve.
- **When she greets by herself:** once per page load, not on each return to the home page during the visit. A page opened in a background tab greets when it is shown. Leaving the loop before the greeting starts postpones it.
- **Replays:** a click or a tap replays the wave; a mouse hover does so at most once every 5 s after the last wave. Nothing restarts while a wave plays. A scroll gesture that starts on her does not count as a tap. The movement is decorative, so the learner is not a focusable control.
- **Lesson recap:** a small learner sits beside "Ce que vous venez d’apprendre", or above it where the title would otherwise wrap to three lines (phones). When she is fully in view, above the bottom fifth of the screen, she takes the celebrate pose: arms and sparkles as at the course end, and the scene bounces once (600 ms). The last lesson leaves this to the course-end scene.
- Nothing repeats by itself, and nothing moves for more than about 2 s.
- **Reduced motion:** nothing moves; the recap learner takes the celebrate pose without movement. The preference is read when each movement starts, so switching it on during a visit takes effect at once.
- **No JavaScript and prerendered HTML:** she is at rest. The open hand is hidden by a class, not an inline style.
- **Cost:** about 2 KB gzip of initial JavaScript.

## Home steps and demo phones (JUV-143, 2026-12-24, DEC-41)

- **Title:** four office papers (mail, document, calendar, chat) fly in around the home title, settle, and get a green tick one after the other. It takes about two seconds, plays each time the first step is shown, and never moves the title.
- **Welcome screen, phones only (JUV-146, DEC-43):** a ring closes around the arrow of « Suivant » in five seconds, then the challenge opens. Once per visit. A touch, a key, a scroll or a focus stops it for good; hiding the tab starts it again from zero. No count with reduced motion, on a computer or for a returning learner. Nothing else on the site changes page by itself.
- **Steps:** a new step slides 8 px from the side it sits on (220 ms), without fading. The page returns to its top and the step's title takes focus.
- **Demo keyboard:** it slides in (200 ms) while a request is typed and leaves when it is sent. Only the dock moves; the phone and the conversation keep their size. Windows under 600 px tall have no keyboard.
- **Reduced motion:** the papers and their ticks are in place, steps change at once and the keyboard stays down.

Lesson films (JUV-145, [ADR-019](../architecture/decisions/019-lesson-media.md), 2026-12-24): the only place where motion is continuous, because the learner starts it, can pause it and can read its text instead.

- Nothing moves before a press. The film never starts by itself, and it stops when the reading starts.
- Inside a film, one idea per scene; pictures follow the words. No repeated flashes: the only one is the camera shutter of lesson 6.
- In the page, the audio bar rises 16 px in 200 ms and the passage being read gets a soft tint. Following the voice scrolls smoothly, or at once with reduced motion, and stops as soon as the learner scrolls.
