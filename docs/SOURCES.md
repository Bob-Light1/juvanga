# Sources and provenance

Reference session: 6 November 2026, Africa/Douala. External sources were consulted on that date; availability, pricing and limits must be rechecked at deployment. JUV-007 translates existing material without refreshing provider research.

## Supplied documents

- `first_docs/WEWIGO_Dossier_Conception_V1_3.pdf`: functional/technical basis, 5 November 2026; the historical Wewigo name no longer defines the application brand. [English translation](first_docs/en/functional-technical-design-v1.3.md).
- `first_docs/Dossier_Choix_Marque.pdf`: rationale and proposed name origins. [English translation](first_docs/en/brand-selection.md).
- `first_docs/JUVANGA.pdf`, `first_docs/FURAKILI.pdf`, `first_docs/Identités visuelles Furakili et Juvanga.pdf`: visual proposals. [English source index](first_docs/en/README.md).
- `logo_choice/LISEZ-MOI.txt` and JUVANGA assets: supplied logos/icons; visually compared before selecting B. [English asset notes](logo_choice/README.md).
- User instructions from the foundation conversation: Juvanga name, team and discontinuous sessions, token efficiency, quick free first release, brand/logo/animations and detailed backlog.
- User instruction on 2026-11-06 (JUV-007, DEC-14): translate project documentation into English and explicitly require English code comments. Original PDF and logo archives are preserved; linked English text companions provide their documentation.

## Official documentation consulted

| Source | Decision informed |
| --- | --- |
| [Cloudflare Pages — limits](https://developers.cloudflare.com/pages/platform/limits/) | M0 hosting and build/file limits |
| [Workers — pricing](https://developers.cloudflare.com/workers/platform/pricing/) | M1 API quotas and static/dynamic distinction |
| [Workers — Static Assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | Same-origin API/frontend migration |
| [Supabase — pricing](https://supabase.com/pricing) | Free DB/storage/egress sizing |
| [Supabase — pausing](https://supabase.com/docs/guides/platform/free-project-pausing) | Free availability limitation |
| [Supabase — SMTP](https://supabase.com/docs/guides/auth/auth-smtp) | External email and pilot with accounts |
| [Supabase — password security](https://supabase.com/docs/guides/auth/password-security) | Explicit bcrypt/Argon2id deviation |
| [Hono — Workers](https://hono.dev/docs/getting-started/cloudflare-workers) | Web APIs target |
| [Vite — guide](https://vite.dev/guide/) | Build and runtime compatibility |
| [Motion — installation](https://motion.dev/docs/react-installation) | React animation package |
| [Motion — accessibility](https://motion.dev/docs/react-accessibility) | Reduced motion |
| [Node — releases](https://nodejs.org/en/about/previous-releases) | Supported Node LTS |

Package versions: npm registry via npm view and lockfile. The project does not claim that name/domain availability or tax/legal compliance has been established; these remain assignable tasks in DECISIONS.

## JUV-102 implementation reference

JUV-102 implementation reference, consulted on 2026-11-07: [Zod schema API](https://zod.dev/api) and [basic parsing and inferred types](https://zod.dev/basics). Used for strict objects, discriminated unions, validation paths and shared TypeScript types. Zod 4.6.7 was resolved through npm and pinned in the workspace manifest/lockfile; no provider research was repeated.

## JUV-103 editorial provenance

JUV-103 editorial provenance, 2026-11-07: the [course editorial record](../content/drafts/meeting-notes-action-plan/README.md) records the approved fictional source notes, original drafting, third-party media/excerpt status and the project owner's explicit complete-lesson approval and three-exercise walkthrough report. No new external provider research was needed.

## JUV-104 browser verification reference

Consulted on 2026-11-07: Chromium's [zoom preference implementation](https://github.com/chromium/chromium/blob/main/chrome/browser/ui/zoom/chrome_zoom_level_prefs.cc). Used only to configure a temporary browser profile for actual 200% zoom: default zoom is a dictionary keyed by storage partition, and the default partition key is `x`. Tests additionally assert the measured viewport and device pixel ratio rather than trusting preference setup. No provider research or package change was required.

## JUV-105 font provenance

Retrieved on 2026-11-07: Google Fonts official [Inter metadata](https://github.com/google/fonts/blob/main/ofl/inter/METADATA.pb), [Fraunces metadata](https://github.com/google/fonts/blob/main/ofl/fraunces/METADATA.pb) and browser WOFF2 stylesheet. Only the Latin subsets are bundled; source URLs/hashes and original SIL OFL 1.1 licenses are in `apps/web/public/fonts/`. The application makes no Google Fonts requests. Fallback x-height and vertical metrics were measured from the bundled fonts and local Arial/Georgia using temporary fontkit tooling outside the repository. No project dependency was added.

## JUV-106 routing and static rendering references

Consulted on 2026-11-07: official [React Router declarative installation](https://reactrouter.com/start/declarative/installation), [StaticRouter](https://reactrouter.com/api/declarative-routers/StaticRouter), [Vite server-side rendering](https://vite.dev/guide/ssr) and [Cloudflare Pages static/404 routing](https://developers.cloudflare.com/pages/configuration/serving-pages/). React Router 8.5.1 was resolved through the npm registry, pinned and recorded in the lockfile. No hosting account or domain was configured.

## JUV-201 local database references

Consulted on 2026-11-09: official Supabase [local CLI workflow](https://supabase.com/docs/guides/local-development/cli-workflows), [configuration reference](https://supabase.com/docs/guides/local-development/cli/config), [API security and default privileges](https://supabase.com/docs/guides/api/securing-your-api), [row-level security](https://supabase.com/docs/guides/database/postgres/row-level-security) and [CLI reference](https://supabase.com/docs/reference/cli/introduction). Used to select the local migration/seed lifecycle, dedicated exposed schema, explicit grants, global function default revocation and pgTAP role tests. This refresh concerns the new local database work, not hosted pricing/quotas or M0 publication. Package versions are pinned from the npm registry and lockfile.

## M0 external form setup guidance

Consulted on 2026-11-09 after the owner selected an external form and 90-day retention after closure: Google Forms official [publishing and sharing](https://support.google.com/docs/answer/2839588?hl=en), [response notifications and email collection](https://support.google.com/docs/answer/139706?hl=en-GB), and [separate form/spreadsheet storage and deletion](https://support.google.com/docs/answer/2917686?hl=en). Used for the proposed setup in [owner actions](operations/OWNER-ACTIONS.md). No Google account, form, public link, notification or provider retention setting has been configured or tested.

## JUV-111 email privacy references

Consulted on 2026-11-10 after the owner supplied the Gmail contact: Google's official [privacy policy](https://policies.google.com/privacy?hl=fr) and [data-retention explanation](https://policies.google.com/technologies/retention?hl=fr). Used to identify Gmail as the email provider and distinguish the owner's selected support deletion period from provider-managed logs, backups and deletion processes. No account-specific region, routing, delivery, retention setting or legal compliance is verified by these references.

## JUV-114 CI browser zoom reference

Consulted on 2026-11-20: Playwright's official [browser distributions and new headless mode](https://playwright.dev/docs/browsers#chromium-new-headless-mode). The `chromium` channel selects full Chromium instead of the default headless shell. The initial remote zoom test measured device pixel ratio 1 with the shell despite the profile's 200% preference; the dedicated persistent-context test now selects full Chromium by default and retains its measured 200% assertions. Explicit `PLAYWRIGHT_CHANNEL` overrides remain available. No application behavior, package or hosting architecture changed.

## M0 owner account preparation — 2026-11-20

Consulted Cloudflare's official [email verification](https://developers.cloudflare.com/fundamentals/user-profiles/verify-email-address/) and [two-factor authentication](https://developers.cloudflare.com/fundamentals/user-profiles/2fa/) instructions to guide the newly confirmed hosting/support operator through the account checks already listed in owner actions. Email verification status is displayed in My Profile; authentication methods are in Authentication. Email verification precedes 2FA enrollment. This is setup guidance only: no account, verification status, recovery code or authentication setting was inspected or changed. Hosting processing/log facts are still unverified.

## M0 hosting privacy research scope — 2026-11-20

Consulted the official [Pages data-localization guidance](https://developers.cloudflare.com/data-localization/how-to/pages/), [Pages Functions debugging/logging](https://developers.cloudflare.com/pages/functions/debugging-and-logging/) and [2026-10-02 analytics retention change](https://developers.cloudflare.com/changelog/post/2026-10-02-30-days-analytics-on-every-plan/) for the next JUV-111 hosting check. These distinguish Pages regional controls, Functions logs and analytics datasets; none establishes a specific retention period or region for Juvanga's not-yet-verified static Pages project. Do not apply Functions or domain-analytics defaults to static hosting, or infer account settings from general documentation. Actual project/plan/settings evidence remains pending.

## M0 hosting notice research — 2026-11-21

Consulted the official [Pages data-localization guidance](https://developers.cloudflare.com/data-localization/how-to/pages/), [Logs FAQ](https://developers.cloudflare.com/logs/faq/general-faq/) and search excerpts of the [Privacy Policy](https://www.cloudflare.com/privacypolicy/) and [DPA v6.3](https://cf-assets.www.cloudflare.com/slt3lc6tev37/3LmXORq5FW5EuJ0OT1B871/f466268011407efbc07f4fadbd1af466/Cloudflare_Customer_DPA_v6.3_June_20__2025.pdf). Cloudflare acts as processor for Customer Logs, which can include IP addresses; the DPA covers self-serve agreements; Regional Services do not apply to `*.pages.dev`. No precise retention period for static Pages request logs was found. The full policy and DPA could not be opened from the Camtel connection, so their current text was not read end to end. This is not legal advice.

## N0 course provider research — 2026-11-27

For JUV-117, read the official Anthropic [Supported Regions Policy](https://www.anthropic.com/supported-countries) and the OpenAI [supported countries article](https://help.openai.com/en/articles/7947663-chatgpt-supported-countries).
- **Anthropic:** the policy was effective on 12 November 2026. It has one list for all products, including Claude.ai, and Cameroon is on it.
- **OpenAI:** the article showed "Updated: 4 days ago", about 23 November 2026. Its list covers ChatGPT (web and mobile) and the API, and Cameroon is on it.

Search excerpts of Anthropic's [consumer terms update](https://www.anthropic.com/news/updates-to-our-consumer-terms) (28 August 2025) and [privacy settings help](https://privacy.claude.com/en/articles/12109829-how-do-i-change-my-privacy-settings) describe the following. They were not read end to end.
- A "Help improve Claude" toggle controls model training on consumer chats.
- Retention is 30 days when training is off and five years when it is on.
- The terms exclude commercial plans.

Interface labels, free-plan limits and subscription prices were not researched. Verify them against owner-captured screenshots before authoring. Availability can change: recheck before publication.

## N0 review research — 2026-12-03

For JUV-117 (owner feedback). These are search-engine summaries only, read on 2026-12-03. No page was read end to end.

- **Free-plan attachments.**
  - Excerpts of OpenAI's [file uploads FAQ](https://help.openai.com/en/articles/8555545-file-uploads-faq) say free users have a lower daily file-upload limit (a figure of 3 per day appears) and that limits may drop at peak hours.
  - Anthropic's [upload help](https://support.claude.com/en/articles/8241126-upload-files-to-claude) lists PDF, DOCX, CSV, TXT and JPEG/PNG/GIF/WebP images. The excerpts gave no free-plan count.
  - Lesson 6 therefore says only that free plans limit attachments, and its exercise works by pasting text. Exact limits are unverified.
- **Fake urgency.**
  - The Dutch [ACM](https://acm.nl/en/node/23838) and the Finnish [KKV](https://www.kkv.fi/en/consumer-affairs/scams/dark-patterns/) treat countdowns that restart, or whose expiry changes nothing, as prohibited.
  - Singapore's [CCS](https://www.ccs.gov.sg/consumer-protection/fair-trading-practices/know-more-about-dark-patterns/) requires a reasonable basis for scarcity claims.
  - The EU's [unfair commercial practices page](https://europa.eu/youreurope/citizens/consumers/unfair-treatment/unfair-commercial-practices/index_ga.htm) covers misleading practices.
  - Cameroonian law was not researched.
- **Engagement.**
  - Practitioner sources ([SHRM](https://shrm.org/hr-today/news/hr-magazine/0516/Pages/0516-microlearning.aspx), [ALA](https://www.journals.ala.org/index.php/ltr/article/download/7821/10895)) recommend short lessons, retrieval practice and immediate feedback.
  - Vendor completion-rate figures (80% versus 20%) could not be traced to primary studies and are not used.

## JUV-118 view transition references — 2026-12-10

- React Router's guide `node_modules/react-router/docs/how-to/view-transitions.md`, in the installed version 8.5.1, recommends React's `<ViewTransition>` (React 19.3 or later) and deprecates the router's `viewTransition` prop. It notes that Back/Forward may not animate, and that browsers without support navigate normally.
- The `ViewTransition` export was checked in the installed `react` 19.3.1 and `@types/react` 19.3.0.

## JUV-122 Rive runtime facts — 2026-12-13

- `npm view @rive-app/canvas-lite` on 2026-12-13: version 2.59.0, published 2026-12-09, MIT licence, 3,450,048 bytes unpacked.
- The package README, read through `npm view … readme` on the same day: the lite runtime uses `CanvasRenderingContext2D`, requests its WebAssembly dependency itself, does not render Rive Text and does not play Rive Audio. The README does not describe self-hosting the WebAssembly file; ADR-017 leaves that to be checked at integration.

## JUV-122 Rive plan facts — 2026-12-13

Official pages read on 2026-12-13: [pricing](https://rive.app/pricing), [account pricing docs](https://rive.app/docs/account-admin/pricing), [exporting for runtime](https://rive.app/docs/editor/exporting/exporting-for-runtime).

- Every plan can export `.riv` files for runtime, and the pricing FAQ says Free users can ship what they make. Free exports play a Rive splash screen; any paid plan exports without it. The pages do not describe the splash screen's content or duration, or say whether it can be skipped at runtime.
- None of these pages forbids commercial use on Free; the docs label Free "Best for: Learning Rive, personal projects". The Student plan alone excludes commercial use.
- Cheapest plan without the splash screen: Cadet, priced per seat, 3 seats at most. The pricing page shows $9/seat/mo; the docs show $17/seat/mo monthly or $108/seat/year. The two pages disagree on the monthly price.
- Cancelling moves the Workspace to Free at the end of the billing period. No page says whether a file exported on a paid plan stays free of the splash screen after cancellation.
- Runtimes: MIT, with no royalties, revenue share or runtime fees. No page read here states who owns animations made in the editor; Rive's terms were not read.

## JUV-122 free animation alternatives — 2026-12-13

Checked for the owner's question about a free option without third-party branding.

- `npm view` on 2026-12-13:
  - `motion` 15.0.2, MIT; the site pins 14.10.0.
  - `lottie-web` 5.13.0, MIT, last modified 2025-05-21.
  - `@lottiefiles/dotlottie-web` 0.83.2, MIT, last modified 2026-12-09.
- A [lottie-web issue](https://github.com/airbnb/lottie-web/issues/2927) reports `eval` in the full player build. Whether the light build is free of it was not checked.
- dotlottie-web's [CSP and WebAssembly guide](https://github.com/LottieFiles/dotlottie-web/wiki/CSP-and-WASM-Self%E2%80%90Hosting-Guide) covers its WebAssembly renderer and a `blob:` worker. This was seen only in a search summary, not read in full.
- [Glaxnimate](https://apps.kde.org/glaxnimate) is a free GPL-3.0 vector animation editor that exports Lottie and animated SVG.

## JUV-130 calendar facts — 2026-12-13

Read on 2026-12-13 for [DEC-27](product/DECISIONS.md#dec-27-google-calendar-option-for-the-lesson-reminder--2026-12-13).

- Google Calendar Help, [Import events to Google Calendar – Computer](https://support.google.com/calendar/answer/37118): "You can import with ICS and CSV files on a computer." Its steps are for a computer only. The page's Android tab was not read.
- A [Jetstream blog post](https://jetstream.blog/en/android-google-calendar-icalendar-import/) dated 2025/10/22 says Google Calendar for Android v2025.41.1-820176971-release shows an "Add events?" dialog when an `.ics` file is opened from a file manager. The claim rests on the author's reading of the app's code, not on a Google announcement. The post does not say how widely the update was rolled out, and it does not mention files downloaded by a browser.
- A web search summary on the same day said the Google Calendar mobile apps have no import option. It was not checked against Google's Android help.
- The prefilled event link (`calendar.google.com/calendar/render?action=TEMPLATE` with `text`, `dates` and `details`) is widely used. No official Google page describing it was read, and it was not opened on a phone.
- MDN's [browser-compat-data](https://github.com/mdn/browser-compat-data), `main` branch: `CanvasRenderingContext2D.roundRect` from Safari 16, Chrome 99 and Firefox 112; `Crypto.randomUUID` from Safari 15.4, Chrome 92 and Firefox 95. Safari on iOS mirrors Safari. These drove two attestation fixes in JUV-130.

## JUV-131 app icon facts — 2026-12-13

Read on 2026-12-13 for [DEC-28](product/DECISIONS.md#dec-28-rounded-and-maskable-app-icons--2026-12-13).

- [web.dev, Maskable icons](https://web.dev/articles/maskable-icon): the important part of a maskable icon "must be within a circular area in the center of the icon with a radius equal to 40% of the icon width". Icons default to the purpose `"any"`, and "In Android, these icons are resized on a white background". The page advises against declaring one icon with both purposes.
- [Apple, Configuring Web Applications](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html), an archived guide updated 2016-12-12: `<link rel="apple-touch-icon" href="…">` names the icon; without a link, Safari looks for `apple-touch-icon…` files at the site root. The page lists 180 × 180 among its sizes.
- The W3C manifest draft of 4 December 2026 was fetched, but its section on the safe zone was only seen in a summary, not read word for word.

## JUV-330 N1 vendor facts — 2026-12-14

Official pages read on 2026-12-14 for the [N1 plan](product/N1-COURSE.md), logged out unless stated. "Limited" means the page gives no figure.

**Microsoft 365 Copilot.** [Copilot with and without a licence](https://support.microsoft.com/en-us/microsoft-365-copilot/how-copilot-chat-works-with-and-without-a-microsoft-365-copilot-license); [Microsoft 365 Copilot overview](https://learn.microsoft.com/copilot/microsoft-365/microsoft-365-copilot-overview) (updated 2026-12-10); [fair-use limits](https://support.microsoft.com/microsoft-365-copilot/limits-for-features-copilot-chat); [supported languages](https://support.microsoft.com/en-us/office/supported-languages-for-microsoft-copilot-94518d61-644b-4118-9492-617eea4801d8) (last updated September 2026); [pricing](https://www.microsoft.com/en-us/microsoft-365-copilot/pricing).

- The overview names three tiers: "Copilot Chat (Basic)", "Microsoft 365 Copilot (Basic)" and "Microsoft 365 Copilot (Premium)".
- Copilot Chat (Basic) is "included with eligible Microsoft 365 licenses". It covers Outlook and Teams, but its users "don't have access to Copilot in Word, Excel, PowerPoint, and OneNote". Work data is limited to uploaded files.
- Microsoft 365 Copilot (Basic) works in Word, Excel, PowerPoint and OneNote, with fair-use limits. The pages do not say which subscriptions include it. Premium adds grounding in "emails, files, meetings, calendars".
- Fair-use limits apply to users without a licence add-on; "Microsoft does not publish or share specific numeric limits." Image generation is limited.
- French (France) and French (Canada) are supported. Copilot is "available globally in over 170 markets", except China and embargoed markets; Cameroon is not named. The international availability page timed out and was not read.
- The pricing page shows "Microsoft 365 Copilot Business" at $21.00, now $18.00, per user per month paid yearly, or $25.20 monthly, with "Microsoft 365 apps not included". No price for the add-on was found. The consumer page on Copilot in Microsoft 365 Personal and Family timed out and was not read.

**ChatGPT.** [Pricing](https://chatgpt.com/pricing); [file uploads](https://help.openai.com/en/articles/8555545-file-uploads-faq) (updated 2026-12-14); [memory](https://help.openai.com/en/articles/8590148-memory-faq) and [data analysis](https://help.openai.com/en/articles/8437071) (updated about 2026-12-01); [Free](https://chatgpt.com/plans/free/) and [Go](https://chatgpt.com/plans/go/) plan pages.

- Free accepts DOCX, PDF, XLSX and PPTX. Documents up to 512 MB, spreadsheets about 50 MB. "Free users are limited to 3 file uploads per day", and limits may drop at peak hours. Projects hold 5 files on Free.
- On Free, search is "Yes"; data analysis, image generation and memory are "Limited". The pages read do not say whether search answers cite sources.
- Memory controls sit under Settings, Personalization, Memory. "Turning off Memory does not delete your past chats", and deleting a chat "does not necessarily delete a separate saved memory".
- Prices: the pricing page text gave no figures. OpenAI's [ChatGPT Go announcement](https://openai.com/index/introducing-chatgpt-go), seen in a search summary only, gives Go at $8, Plus at $20 and Pro at $200 per month in the US, localized in some markets; Go may show ads. Go adds more uploads, data analysis, image creation and memory.

**Claude.** [Pricing](https://claude.com/pricing); support articles on [file uploads](https://support.claude.com/en/articles/8241126-upload-files-to-claude), [file creation](https://support.claude.com/en/articles/12111783-create-and-edit-files-with-claude) (both updated this week), [web search](https://support.claude.com/en/articles/10684626-enable-and-use-web-search), [images](https://support.claude.com/en/articles/9002504-can-claude-produce-images) (dated 2026-03-16), [memory and chat search](https://support.claude.com/en/articles/11817273-use-claude-s-chat-search-and-memory-to-build-on-previous-context) (updated this week) and [incognito chats](https://support.claude.com/en/articles/12260368-use-incognito-chats).

- Uploads: PDF, DOCX, CSV, TXT, XLSX and others; XLSX needs code execution and file creation. PPTX is not an upload type. Up to 20 files per chat, 500 MB each; the article gives no plan split.
- File creation is "available to all Claude users", Free included, and on by default: .xlsx, .pptx, .docx and PDF, up to 30 MB.
- Web search is "Yes" on Free, enabled from the "+" button. Claude "doesn't generate photos or illustrations"; it builds diagrams and charts from HTML and SVG.
- "Memory is on by default for Free, Pro, Max, and Ultra plans." It is turned off under Settings, Your Claude, "Generate memory from chats", and managed under "Your memory". Deleting a chat does not remove memory made from it. Chat search is for paid plans only. Incognito chats exist on every plan and are "not saved to your chat history or to Claude's memory".
- Free has "Limited usage every 5 hours and every week". Pro costs $20 per month, or $17 per month billed yearly ($200).

**Not verified:** Copilot availability in Cameroon; which Microsoft 365 subscriptions include Microsoft 365 Copilot (Basic); Copilot in Microsoft 365 Personal and Family; ChatGPT prices on an official page we read in full; whether ChatGPT Free has temporary chats; payment methods from Cameroon; whether search answers cite their sources on either free plan.

## JUV-330 N1 voice facts — 2026-12-17

Official pages read on 2026-12-17 for the N1 rehearsal in session 7, through a web-fetch agent. Neither page gives an absolute update date. Sources: [ChatGPT Voice](https://help.openai.com/en/articles/20001274-chatgpt-voice); [Claude voice mode](https://support.claude.com/en/articles/11101966-use-voice-mode); [Claude voice changelog, 2026-07-23](https://claude.com/changelog/voice-mode-models-tools-languages).

- **ChatGPT.** Free has "Limited access to GPT-Live-1.1 Quip. Limits may change", with no figure. Live, which "can listen and speak at the same time", runs "on the web, iOS and Android". French voices are listed ("Aube and Rivage"); the page gives no list of supported languages. Features "may depend on your plan, workspace settings, region, app version". Live is "not yet optimized for conversations with multiple speakers".
- **Claude.** Voice mode, "a full two-way conversation", is "available to all plans (Free, Pro, Max, Ultra, Team, and Enterprise)" on "Claude Mobile (iOS and Android), Claude Desktop, and the web". The changelog names French, and Free includes "every available language", but "Support for languages other than English is in beta". Voice "count[s] toward your regular usage limits", with no figure.
- Neither page names a regional restriction; availability in Cameroon was not tested.

## JUV-145 studio tools and licences

Consulted on 2026-12-24, before making the films and readings of the free course with the [studio](../studio/README.md):

- [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), voice model, and its [licence](https://huggingface.co/Supertone/supertonic-3/blob/main/LICENSE) (OpenRAIL-M): commercial use allowed, no right claimed on the output, and a duty to say that the content is machine-made. Voices F3 (guide and learner) and M1 (assistant).
- [Whisper small](https://huggingface.co/openai/whisper-small), in its [8-bit conversion](https://huggingface.co/rhasspy/faster-whisper-small-int8): checks and times the sentences.
- [GeneralUser GS 2.0.3](https://github.com/mrbumpy409/GeneralUser-GS), instrument bank, and its [licence](https://github.com/mrbumpy409/GeneralUser-GS/blob/main/documentation/LICENSE.txt): free for private or commercial music. Its author cannot trace every sample; the project publishes only music played with it, not the bank.
- Live host, tested on `juvanga.pages.dev`: a request for a byte range gets status 200 and the whole file ([ADR-019](architecture/decisions/019-lesson-media.md)).

Music and effects are original. The drawings reuse the project's own characters, fonts and palette.

## Order of authority

Current user instruction → explicit project decisions → source requirements not superseded → documented assumptions. Resolve and trace significant contradictions; ADRs do not cancel financial requirements for technical convenience.
