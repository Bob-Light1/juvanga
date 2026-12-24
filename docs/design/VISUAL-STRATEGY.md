# Showing instead of telling — proposed strategy

Ticket: JUV-143. Date: 2026-12-24. Status: **stage 1 chosen by the owner on 2026-12-24** ([DEC-41](../product/DECISIONS.md#dec-41-home-page-in-steps-no-line-under-the-title-realistic-demo-phones--2026-12-24)); the later stages are proposals. Owner request of 2026-12-24: propose a strategy to replace most of the text with images, icons, demos, charts and similar.

## Where the text is

Words counted on 2026-12-24 in published course version 2, by block type. Quiz and diagram words are already part of a visual or an activity.

| Block | Words | Share |
| --- | ---: | ---: |
| Exercises (prompt, instructions, criteria, solution) | 2,045 | 38% |
| Paragraphs, notes and lists | 1,420 | 26% |
| Demos | 883 | 16% |
| Quizzes | 460 | 8% |
| Diagrams | 436 | 8% |
| Image descriptions, captions and headings | 197 | 4% |
| **Total** | **5,441** | |

Exercises are the largest block of text and have almost no visual. They come first.

## Rules

1. **One idea, one visual, one sentence.** The visual carries the idea; the sentence names it.
2. **Each text gets the form that suits it** (next table). An icon alone never replaces an instruction.
3. **Some text stays:** facts to copy into the assistant, assessment criteria, the privacy page, links and buttons, and text alternatives. Screen readers and the no-JavaScript page need the same information.
4. **Charts only for real quantities.** The course holds few: lesson times and progress. No decorative or invented figures.
5. **Light on data.** Icons, phone screens and diagrams are drawn by the app and cost almost nothing. Photos and captures keep the ADR-015 limits: 40 KiB each, 120 KiB per page.
6. **Real or labelled.** Vendor screens are dated owner captures. Rebuilt screens say « écran reconstitué ».

## What replaces what

| Text today | Replacement |
| --- | --- |
| Exercise instructions (numbered paragraphs) | Task cards, one per screen, with "Suivant" and "Précédent" as on the home page; an icon per action: open, copy, paste, compare |
| Facts to use in an exercise | The document itself: a letter, a message, a calendar entry, with a "Copier" button |
| Worked solution | Before and after on two phone screens, differences marked |
| Paragraph explaining a method | Existing diagram, played one part at a time |
| Paragraph describing an interface | Phone screen with numbered markers |
| "Do / do not" lists | Two illustrated columns, green and red |
| Notes | One icon and one sentence; the rest behind « En savoir plus » |
| Objectives and prerequisites | Icon tiles, as in the third home step |
| Progress and time | Course sun and a small bar chart of minutes per lesson |

## Stages

| Stage | Content | New course version? | Estimate |
| --- | --- | --- | --- |
| 0. Done in JUV-143 | Home in steps, lesson tiles, realistic phone for all seven demos and the lesson 1 diagram | No | — |
| 1. Exercises as cards ([JUV-144](../delivery/VALIDATION-JUV-144.md), in review) | Exercise page in steps, document visuals, copy button; same words, one task at a time | No | 3–5 days |
| 2. Pilot lesson | Lesson 4, « Vérifier et améliorer la réponse », rewritten with these rules, shown to three newcomers | Yes, draft only | 2–3 days |
| 3. Whole course | The other seven lessons, if the pilot works | Yes, version 3 | 6–10 days |
| 4. Other pages | Help, course page and N1 offer; the privacy page gets an icon summary above its full text | No | 2–3 days |

Estimates are planning hypotheses in person-days, without the owner's reviews or captures.

## Targets to verify

- At most 60 words to read before the first action of a screen.
- Paragraphs, notes and lists: from 1,420 words to about 600.
- Three newcomers, alone on their phone, say what to do next on each exercise screen; every failure is recorded.
- No page gets heavier than the ADR-015 limits, and the JavaScript budget holds.

## Decisions for the owner

1. Start with stage 1 (recommended: it holds the most text and changes no published content), or with the pilot lesson.
2. Agree to prepare a version 3 of the course after the pilot. Version 2 stays unchanged.
3. Provide real captures from an Android phone with a neutral test account, when a lesson needs a vendor's screen.
