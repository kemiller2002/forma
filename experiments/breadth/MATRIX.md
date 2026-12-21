# Interface archetype coverage matrix

Version 0.2.0, 2026-12-21. FCR-R47 and FCR-R50 of `RQ-FORMA-2026-A005`. Source of truth: `matrix.json`.

Only **passed** counts as proven. Partly passed, passed with gaps, failed, not tested, blocked and deferred are all not proven. A status covers the bounded test named, not the archetype in general.

| Archetype | Bounded test | Status | Scope and evidence |
| --- | --- | --- | --- |
| Marketing/landing | Branded cinematic hero, navigation, feature sections and CTA | partly passed | Full Forma Studio landing page generated with 0 errors and no local CSS (FCR-001 real route). Static; one brand; no media, layering or cinematic hero tested. `experiments/FCR-001/REPORT.md` |
| Editorial/content | Long-form article with images, code, contents and cross-links | passed | Holdout H1, round 1: one unseen article composed under the validation gate; all core requirements met, 0 axe violations, no overflow. Static page, n=1, Chromium. Prose breakout and sticky contents below 64rem declared missing. `experiments/breadth/results/round-1/REPORT.md` |
| Portfolio/gallery | Gallery with mixed aspect ratios and detail view | not tested |  |
| Commerce/catalog | Product discovery, configurable detail and cart summary | not tested |  |
| Dashboard/analytics | KPI overview, chart, table, time and filter context | failed | Holdout H4, round 1: gate and axe clean, but no chart primitive exists and two requirements were approximated without being declared. `experiments/breadth/results/round-1/REPORT.md` |
| Administrative/data-heavy | Searchable, sortable collection with inline detail and bulk selection | failed | Holdout H2, round 1: gate and axe clean, all core requirements met under Limen, but the page overflows by 24 px at 200% text at 1280 px. `experiments/breadth/results/round-1/REPORT.md` |
| Forms/assessment | Multi-step form with conditional fields and validation | failed | Holdout H3, round 1: gate and axe clean, but two requirements were approximated without being declared (reviewer judgement), and per-section change links are missing. `experiments/breadth/results/round-1/REPORT.md` |
| Conversational/agent | HelixNote-style conversation with composer, references, review and progress | not tested | FCR-003/004 not started. |
| Operational workspace | Master-detail triage queue with inspector, actions and alerts | not tested |  |
| Scheduling/calendar | Agenda and date-range selection with dense events | not tested |  |
| Workflow/diagram/editor | Connected workflow with inspector and semantic editing controls | not tested |  |
| Media/document review | Document or image preview with annotations and navigation | not tested |  |
| Game/specialized interaction | Aevor Virtual card hand, encounter, resources and dice result | not tested | FCR-005 not started. Dry-run audit only: 580 findings in the live application. |
| Mobile-first/self-service | Phone-first task flow with menu, touch interaction and recovery | not tested |  |
| Settings/identity | Account preferences, settings rows, access status, confirmation and recovery | partly passed | HelixNote sign-in, session check and start-up states generated and rendered under Limen with a stand-in engine (FCR-002). Preferences, toggles, destructive confirmation and recovery not tested. `experiments/FCR-002/REPORT.md` |
| Print/report (independent Folio gate) | Signal report with contents, metrics, multipage table, chart and running header | deferred | FCR-006. Separate gate; a result here is not a web result. |

Proven archetypes: 1 of 16 (editorial/content, one bounded test). Three tested archetypes failed. No general readiness or ecosystem rollout recommendation is supported.
