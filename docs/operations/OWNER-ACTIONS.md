# Owner actions to unblock M0

Updated: 2026-12-21. This guide distinguishes owner-reported preparation from pending configuration and acceptance. M1 local database preparation in JUV-201 is independent of these gates. No account creation, invitation, message or deployment has been executed by this checklist.

## 1. Operate the verified support mailbox

The owner selected email support on 2026-11-10. The public address is configured in [SupportPage](../../apps/web/src/SupportPage.tsx). Requests can be received, handled and answered directly in that mailbox; no second address, forwarding or delegation is required. A personal mailbox was used only for the reception test and is not published or versioned. On the same date the owner confirmed receipt in both directions: a message to support and a reply from support. This is owner-reported operational evidence, not a message sent or independently inspected by Codex.

The owner also confirmed manual tracking of closure/deletion dates and deletion of correspondence and controlled copies **90 days after closure**. This commitment does not configure automatic deletion or establish Gmail's provider-managed log or backup retention.

The remaining owner actions are:

1. Monitor the public mailbox and maintain the agreed closure/deletion calendar. Include received/sent copies and any copies subsequently created under the operator's control; no forwarding is needed.
2. Keep the published hosting notice accurate if Cloudflare settings change, including Web Analytics or Logpush. The public site/hosting/support operator is confirmed in [DEC-10](../product/DECISIONS.md#dec-10-operator-update--2026-11-20). Keep private messages and personal test addresses outside the repository.

The website displays only the supplied public address, a native email link and a selectable fallback. Clicking does not send mail or prove delivery. The French notice explains purpose/data, the selected retention rule, provider-managed retention and the separation from local reading erasure. The website sends no automatic message and needs no SMTP integration for this link. The contact and reception gates are satisfied; JUV-111 is complete; see [validation](../delivery/VALIDATION-JUV-111.md).

## 2. Prepare owner-controlled hosting and the notice

The owner has registered the project domain and supplied evidence of Cloudflare dashboard access; see [the registration record](M0-RELEASE.md#domain-registration-evidence--2026-11-12). Use the owner-controlled account for M0 hosting with the confirmed operator recorded in DEC-10, and arrange authorized access through the normal account controls. The account email and TOTP checks are recorded in the [account evidence](M0-RELEASE.md#cloudflare-account-security-evidence--2026-11-20). Registrant email confirmation remains a separate unverified check. Do not send passwords, API tokens or recovery codes in chat. Account preparation is distinct from publishing the application.

Before acceptance, verify the hosting provider/service configuration, processing locations and available request-log settings/retention, together with the chosen support provider's handling. Record evidence and date instead of copying generic provider defaults. The [technical deployment](M0-RELEASE.md#technical-deployment-evidence--2026-11-21) is verified on `juvanga.pages.dev`; its plan, logs and processing locations are not. Current quotas, provider subdomain availability and the purchased domain's DNS/HTTPS attachment must be checked when the real project is configured; [the release record](M0-RELEASE.md) is authoritative for release evidence.

The owner subsequently authorized a first publicly reachable nonindexable `pages.dev` technical bootstrap before acceptance. Follow [the scoped instructions](M0-RELEASE.md#technical-bootstrap-authorized--2026-11-20) to create the project needed for actual hosting checks. This is separate from the official launch in section 4; no custom-domain attachment or indexable release is authorized yet.

## 3. Make the course available for real acceptance

Done on 2026-11-26: the owner decided to publish the approved course version 1 for acceptance ([DEC-07 publication decision](../product/DECISIONS.md#dec-07-publication-decision--2026-11-26)). Merging that change to `main` makes it readable on the nonindexable technical site. Do not use the synthetic test course as learner content.

Appoint the facilitator/reviewer and recruit five consenting real testers, including a physical mobile device and the required keyboard/accessibility/network coverage. Choose how long participant records are retained outside the repository. JUV-111 is complete. Then run the [acceptance protocol](../reviews/M0-ACCEPTANCE.md), record anonymous observations and review the result. Recruitment and device use require real people; automated tests do not replace them.

## 4. Approve and execute the release after acceptance

Once JUV-113 is done, select the accepted commit, configure the verified HTTPS origin and execute preview smoke, production promotion and the rollback/restoration drill in [M0-RELEASE](M0-RELEASE.md). Supply only nonsensitive evidence such as public URLs and deployment IDs. Building locally does not publish.

## 5. Supply the Rive learner animation (JUV-122)

**Withdrawn on 2026-12-13.** Rive was dropped, and the learner is animated with Motion instead ([DEC-26](../product/DECISIONS.md#dec-26-rive-dropped-the-learner-is-animated-with-motion--2026-12-13)). Nothing is needed from the owner. The record below is kept.

Decided on 2026-12-13 ([DEC-25](../product/DECISIONS.md#dec-25-rive-integration-waits-for-the-animation-file--2026-12-13)): the Rive runtime and its CSP change are added only once this file exists.

1. Create a Rive account, then author the animation or commission an animator. Follow the [asset brief](../design/RIVE-ASSET.md). Free-plan exports play a Rive splash screen, so the final file must come from a paid plan ([plan facts](../SOURCES.md#juv-122-rive-plan-facts--2026-12-13)).
2. Obtain a written licence or transfer that allows Juvanga to modify, publish and use the animation commercially, without time limit.
3. Give Claude the `.riv` file, the licence text, the author's name and the Rive editor version. Do not send account passwords.

Claude then integrates it as [ADR-017](../architecture/decisions/017-rive-animation.md) describes, records the licence, and asks for review before any merge.

## 6. Choose the appearance (decided)

**Decided on 2026-12-19:** light variant B, dark scheme unchanged ([DEC-37](../product/DECISIONS.md#dec-37-appearance-light-variant-b-dark-unchanged--2026-12-19)), implemented by JUV-135. The record below dates from 2026-12-17, before the choice.

A tester asked for more brightness and livelier colours in both schemes ([feedback R1](../reviews/M0-ACCEPTANCE.md#feedback-reported-outside-sessions)). Claude made three variants for comparison only. The owner planned to show them to other people before choosing.

The comparison is a [private page](https://claude.ai/artifact/BZ2wBFoUasM1kbB5x7wLXv) owned by the owner: phone screenshots of the home page, a lesson and an exercise, taken from `main` at `0e83339`. Each variant only overrides colour tokens:

| Scheme | Option | Colours changed |
| --- | --- | --- |
| Light | Current | Cream page `#FBF3E4`, night `#14213D` buttons and markers |
| Light | A · White page | Page `#FFFFFF`; cards, lesson notes and the duration pill `#F3F5F9`; active tab `#ECEFF5` |
| Light | B · White and livelier | As A for the page; home card, duration pill and active tab light gold `#FFF3D1`; numbered markers gold `#F5B82E`; buttons and eyebrows orange `#C2410C` with white text; completed progress `#E8590C` |
| Dark | Current | Page `#0E1830`, raised surfaces `#1A2847` |
| Dark | C · Lighter dark | Page `#243457`, raised surfaces `#31436A`, error text `#FFA39B` |

Claude computed the main contrast ratios; `npm run check:contrast` has not been run on any variant. The owner's choices were:

1. Light scheme: current, A or B.
2. Dark scheme: current or C.

After the choice, Claude records the decision, opens a ticket, updates [BRAND.md](../design/BRAND.md#canonical-palette), the tokens and the contrast pairs, and checks every page in both schemes.

## 7. Check the new design live

The owner adopted the JUV-136 design on 2026-12-20 ([DEC-38](../product/DECISIONS.md#dec-38-visual-design-the-juv-136-proposal-is-adopted--2026-12-20)) and asked on 2026-12-21 to merge it into `main` and push; it includes JUV-135. Still to do: open the live site on a real phone, in light and dark, and retest with a tester. The audit done after the adoption is in [the evidence](../delivery/VALIDATION-JUV-136.md#audit-after-adoption--2026-12-21).

## 8. Run the three first tests (DEC-40)

- **[JUV-140](../backlog/epics/growth.md#juv-140):** approve the three scripts, choose the platforms, record and publish the videos, then send the platform statistics after 14 days.
- **[JUV-146](../backlog/epics/public-learning.md#juv-146):** publication approved on 2026-12-25. Watch whether newcomers get past the welcome screen.
- **[JUV-145](../backlog/epics/public-learning.md#juv-145):** the corrected words and the films are approved, the readings play normally on your phone, and publication is approved (2026-12-25). [Moments worth a listen](../delivery/VALIDATION-JUV-145.md#where-to-listen-first) are listed if you want to check more.
- **[JUV-141](../backlog/epics/public-learning.md#juv-141):** no recording is needed any more: JUV-145 provides synthetic readings of every lesson. Say whether you still want your own voice; the same player can use it.
- **[JUV-142](../backlog/epics/pilot-operations.md#juv-142):** choose the WhatsApp format and number after the comparison, approve the rules, then run the live session.

## Later M1 gates

JUV-201 needs only the local runtime, Docker and fictional fixtures. A hosted Supabase account, SMTP delivery, a sender domain and acceptance of the managed-auth password deviation are later ticket gates. They are not prerequisites for this local database work and remain unconfigured. No real accounts should be accepted from local SQL test success.

A support mailbox is separate from future M1 transactional SMTP. This channel choice does not configure verification emails, password resets or account registration.
