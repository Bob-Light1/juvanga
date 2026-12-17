# ADR-012 — Consented local reading position

- Date: 2026-11-07
- Status: adopted for JUV-110; amended on 2026-12-11 for JUV-119 ([amendment](#amendment--2026-12-11-juv-119-dec-19)).

## Context and decision

M0 may offer local resume on a personal device without accounts, synchronization or deliverable retention. Reading must continue if storage is refused, denied, full, malformed or from an incompatible format. Progress is a reading location, not completion or competency evidence.

Share the canonical content-ID rules between the editorial Zod schema and a small strict progress type guard; the latter also uses the existing UTC validator. This avoids shipping editorial validators solely to read a small local record.

Use one namespaced localStorage key, `juvanga.reading-progress`, accessed through a small validated store and React's native external-store hook. The durable envelope has schemaVersion 1, explicit `consent: true` and either no reading yet or one latest reading position. The reading contains only course ID/version, lesson ID, a bounded approximate scroll position (0–1000) and an ISO UTC update timestamp. Strict validation rejects extra fields, including attempted deliverables or self-assessment selections. Never use URLs or browser form fields to serialize a response.

Read only that key to discover previously recorded consent. No test writes, consent cookie, anonymous identifier or progress writes occur before the learner explicitly enables storage. Refusal is held only in memory. Enabling stores the known empty envelope, then the current reading view may save its position. Only reader routes track; exercises never enter this store. Save debounced scroll updates and flush the last known location on navigation/pagehide. Restore a matching current lesson's approximate location after fonts/layout are ready. Do not redirect a visitor away from an explicitly opened route.

Add a noindex `/progress` page and navigation link. It explains device/browser limits, lack of synchronization/offline guarantee, optional storage and erasure. Resume targets the exact retained published course version/lesson, never silently substitutes a newer version. Unknown content versions remain visible as unavailable and can be erased. Format timestamps with the shared Douala Intl helper.

Erase only the namespaced key and stop tracking. Do not clear unrelated application data. A failed remove operation explicitly says erasure could not be confirmed and offers retry; never claim success on a storage exception. Invalid/future envelopes are not automatically deleted, overwritten, migrated or used for consent. A user may erase them explicitly. Cross-tab storage events refresh consent, and each save rechecks the durable consent before writing so pending updates do not normally recreate an erased record.

## Alternatives and consequences

Cookies, a backend and account synchronization introduce infrastructure and data handling outside M0. IndexedDB is unnecessary for one small record. A dependency or framework adds no value over native storage/React. An initial build importing the editorial Zod schema grew the default JavaScript from about 431 kB to 532 kB; use the strict lightweight allowlist guard instead, retaining shared ID/UTC validation and negative fixtures. Persisting every visited lesson or completion percentage would collect more history and could be confused with achievement; keep a single last reading location. Storing refusal would itself require persistence before opt-in, so it resets on a fresh page load. Approximate scroll restoration may differ after viewport/media layout changes; display no completion percentage or grade.

## Migration, rollback and verification

This is the first local-progress format. Unknown schema versions fail closed and need explicit erasure; no implicit migration. Published content/rubrics stay unchanged. M1 imports require separate consent and an explicit idempotent conversion (ADR-006); do not infer competence from these records. Reverting the feature disables reads/writes; existing local records can be erased in the browser or by the restored erasure UI before rollback.

Unit tests cover allowlist serialization, refusal, denied reads/writes/removal, malformed/future envelopes, erasure and consent rechecks. Browser tests cover real opt-in/refusal, scroll/reload, exact-version resume, incompatible/missing versions, corrupt/blocked/quota storage, cross-tab erasure, unrelated key preservation and no exercise retention. Static HTML and hydration share a neutral initial state. [Validation](../../delivery/VALIDATION-JUV-110.md).

## Amendment — 2026-12-11 (JUV-119, DEC-19)

[DEC-19](../../product/DECISIONS.md#dec-19-consented-local-reading-history--2026-12-10) extends the record beyond a single reading location. This amendment supersedes three earlier statements: "keep a single last reading location", "display no completion percentage" (narrowed below) and "no implicit migration" (for version 1 only). Everything else above still applies.

**Format, `schemaVersion: 2`:** `{ schemaVersion, consent, reading, completed, study }`.
- `reading` is unchanged.
- `completed` holds up to 200 unique `{ courseId, courseVersion, lessonId }` entries, in reading order. Adding one beyond the cap drops the oldest.
- `study` is `null` or `{ days, last }`. `days` is an integer from 1 to 9,999. `last` is a real `YYYY-MM-DD` calendar date in Africa/Douala.
- Exact-key validation still rejects any extra field. The raw size limit rises from 4,000 to 50,000 characters to fit the capped list.

**Migration and rollback:**
- A valid version-1 record is read as version 2, with no lesson read and no study day. It is written as version 2 only at the next consented write.
- Any other version still fails closed and needs explicit erasure.
- Version-1 code, for example an older tab or a rollback, treats a version-2 record as incompatible and offers erasure. Nothing is converted or deleted silently.

**When a lesson counts as read:** durable consent is rechecked before every write, as for the reading position. A lesson counts as read when its pagination block enters the viewport, or when the learner follows "Leçon suivante" or "Revenir au parcours". Exercises never write. Matching is exact on course version: lessons read in another version are neither shown nor converted.

**Study days:** any consented write from a lesson counts the current Douala date once. A date earlier than `last`, for example after a clock change, does not count.

**Display:**
- The course page, the end of each lesson and the resume page show a sun with one ray per lesson. Next to it, text gives "N leçons lues sur M", the minutes left (the sum of the minutes of unread lessons) and the study-day count.
- The lesson step bars and outlines mark read lessons, with text equivalents.
- Static HTML and hydration show the unread state, and the read state then fills the same space.
- The wording is "lue" (read). It never claims validation or mastery, and shows no percentage, grade or streak.

**Verification:**
- Unit tests cover the version-2 allowlist, the caps, the migration, Douala dates and consent rechecks.
- Browser tests cover completion, display, migration and erasure.
- [Validation](../../delivery/VALIDATION-JUV-119.md).

## Amendment — 2026-12-13 (JUV-121)

**Source:** the frontend plan the owner approved on 2026-12-10 says the install invitation can be closed for good and that this choice is remembered only when progress is enabled. DEC-19 did not list it; the owner is asked to confirm it before JUV-121 is closed.

**Format:** schema 3 adds one boolean, `installDismissed`. Every other key and check is unchanged.
- A version-1 or version-2 record is read as version 3 with `installDismissed: false`. It is written as version 3 only by the next consented write.
- A record with an unknown version, including 4 and later, is `incompatible`; a version-2 record with the new key is `corrupt`. Both fail closed as before.
- Code from before this amendment reads a version-3 record as `incompatible`. The learner sees the existing message and can erase it.

**Writes:** "Non merci" on the install invitation writes `installDismissed: true` once, after the usual consent recheck. Without consent nothing is written; the invitation needs two lessons read, so it only appears with consent.

**Never stored:** the name typed for the course attestation, the share text, the reminder file and the attestation image. They exist only in the page's memory or in files the learner downloads.

**Verification:** unit tests cover the version-2 migration, the dismissal write and its consent check. Browser tests cover the invitation and the attestation's absence from storage, URLs, caches and requests ([validation](../../delivery/VALIDATION-JUV-121.md)).

**Owner confirmation, 2026-12-13:** the owner confirmed remembering the refusal ([DEC-24](../../product/DECISIONS.md#dec-24-sharing-images-postponed-install-refusal-remembered--2026-12-13)).

## Amendment — 2026-12-17 (JUV-133)

**Source:** in the M0 sessions of 2026-12-16, all four testers were blocked at the attestation ([reproduction](../../reviews/M0-ACCEPTANCE.md#attestation-block-reproduced--2026-12-17)). The owner asked for the fix on 2026-12-17.

**Consent:** where the attestation still needs consent, on the last lesson and on the course page, a button offers « Enregistrer ma progression sur cet appareil ». It calls the same explicit enable action as the lesson prompt. Lessons read before consent still never count. Before any choice, the lesson prompt says that the attestation needs consent.

**Writes:** « Créer mon attestation » at the end of the last lesson marks that lesson read, after the usual consent check, as the finish link already did. The format and every other write are unchanged.
