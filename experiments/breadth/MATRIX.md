# Interface archetype coverage matrix

Version 0.1.0, 2026-12-21. FCR-R47 and FCR-R50 of `RQ-FORMA-2026-A005`. Source of truth: `matrix.json`.

Only **passed** counts as proven. Partly passed, passed with gaps, not tested, blocked and deferred are all not proven. A status covers the bounded test named, not the archetype in general.

| Archetype | Bounded test | Status | Scope and evidence |
| --- | --- | --- | --- |
| Marketing/landing | Branded cinematic hero, navigation, feature sections and CTA | partly passed | Full Forma Studio landing page generated with 0 errors and no local CSS (FCR-001 real route). Static; one brand; no media, layering or cinematic hero tested. `experiments/FCR-001/REPORT.md` |
| Editorial/content | Long-form article with images, code, contents and cross-links | not tested | Holdout H1 registered. `experiments/breadth/HOLDOUT-PROTOCOL.md` |
| Portfolio/gallery | Gallery with mixed aspect ratios and detail view | not tested |  |
| Commerce/catalog | Product discovery, configurable detail and cart summary | not tested |  |
| Dashboard/analytics | KPI overview, chart, table, time and filter context | not tested | Holdout H4 registered. `experiments/breadth/HOLDOUT-PROTOCOL.md` |
| Administrative/data-heavy | Searchable, sortable collection with inline detail and bulk selection | not tested | Holdout H2 registered. `experiments/breadth/HOLDOUT-PROTOCOL.md` |
| Forms/assessment | Multi-step form with conditional fields and validation | not tested | Holdout H3 registered. The FCR-001 sign-in fixture has one field and is not counted as coverage. `experiments/breadth/HOLDOUT-PROTOCOL.md` |
| Conversational/agent | HelixNote-style conversation with composer, references, review and progress | not tested | FCR-003/004 not started. |
| Operational workspace | Master-detail triage queue with inspector, actions and alerts | not tested |  |
| Scheduling/calendar | Agenda and date-range selection with dense events | not tested |  |
| Workflow/diagram/editor | Connected workflow with inspector and semantic editing controls | not tested |  |
| Media/document review | Document or image preview with annotations and navigation | not tested |  |
| Game/specialized interaction | Aevor Virtual card hand, encounter, resources and dice result | not tested | FCR-005 not started. Dry-run audit only: 580 findings in the live application. |
| Mobile-first/self-service | Phone-first task flow with menu, touch interaction and recovery | not tested |  |
| Settings/identity | Account preferences, settings rows, access status, confirmation and recovery | partly passed | HelixNote sign-in, session check and start-up states generated and rendered under Limen with a stand-in engine (FCR-002). Preferences, toggles, destructive confirmation and recovery not tested. `experiments/FCR-002/REPORT.md` |
| Print/report (independent Folio gate) | Signal report with contents, metrics, multipage table, chart and running header | deferred | FCR-006. Separate gate; a result here is not a web result. |

Proven archetypes: 0 of 16. No general readiness or ecosystem rollout recommendation is supported.
