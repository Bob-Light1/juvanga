# Architecture decisions

“Adopted” means a documented working choice within the preparation assignment, not completed deployment or legal approval.

| ID | Subject | Status |
| --- | --- | --- |
| [ADR-001](001-increments.md) | Public M0 before commercial pilot | Adopted |
| [ADR-002](002-stack-hosting.md) | React/Vite, modular API and incremental hosting | Adopted |
| [ADR-003](003-brand.md) | Juvanga, symbol B and canonical palette | Adopted |
| [ADR-004](004-continuity.md) | Versioned backlog and short restart; English documentation policy | Adopted; language updated by DEC-14 |
| [ADR-005](005-managed-auth.md) | Managed auth, BFF and Argon2id deviation | Adopted for M1, security review required |
| [ADR-006](006-public-content.md) | Strict versioned public courses and build validation | Adopted for M0 |
| [ADR-007](007-accessible-components.md) | Native accessible course components and workshop | Adopted for M0 |
| [ADR-008](008-public-pages.md) | Static public pages, discovery and React Router navigation | Adopted for M0 |

| [ADR-009](009-localization.md) | French catalogue, fallback and explicit Intl formats | Adopted for M0 |

| [ADR-010](010-lesson-reader.md) | Versioned static reader and requested same-origin illustrations | Adopted for M0 |

| [ADR-011](011-practice.md) | Public exercises and declaration-only self-assessment | Adopted for M0 |

| [ADR-012](012-local-progress.md) | Explicitly consented and erasable local reading position | Adopted for M0 |

| [ADR-013](013-public-offline.md) | Exact public offline snapshot and explicit updates | Adopted for M0 |

| [ADR-014](014-local-database.md) | Local database boundary and explicit privileges | Adopted for local M1 preparation |

| [ADR-015](015-light-illustrations.md) | Automatic lightweight illustrations and icon callouts | Adopted for JUV-117; amends ADR-010 image loading |

| [ADR-016](016-living-lessons.md) | Inline diagrams, quizzes and lesson rhythm (schema 3) | Adopted for JUV-117; narrows the ADR-010 SVG exclusion and replaces ADR-015 diagrams |

| [ADR-017](017-rive-animation.md) | Rive learner animation, loaded late, with the SVG learner as fallback | Rejected on 2026-12-13 (DEC-26): the Free plan's splash screen; the learner is animated with Motion |

| [ADR-018](018-appearance-choice.md) | Appearance choice applied before the first paint | Adopted for JUV-124; ADR-017 is reserved for JUV-122 |

| [ADR-019](019-lesson-media.md) | A narrated video and an audio reading for each lesson | Adopted for JUV-145; amends ADR-016 |

Create a new decision to supersede an old one; do not rewrite history. Template: `docs/templates/ADR.md`.
