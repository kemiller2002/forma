# FCR-001 follow-up: browser recovered, limited export now succeeds

2026-12-21, continuation of WI-0079. Supersedes environment/pin blockers
in REPORT.md, not its original observations or readiness disposition.

## Corrected dependency pin

Studio WI-0020 isolated branch experiment/formacom-pinned-export changes
static Layout page/component export to read its existing embedded capability
lock; direct portable workflow export unchanged. Verified vendor manifests,
120/120 engine tests after reviewing expected characterization changes;
9 reference files reproduced using prebuilt CLI (the ordinary implicit
dotnet run build failed without diagnostics). Strict adapter now exports
partial hero successfully, exit 0, SHA-256
f56508b88d059c60c591444f028e1b190fab6d5113d016fc1ea7268477e4d05c.
No production edits, no merges. See Studio experiment EXPORT-PIN.md for
implementation and limitations; pin remains Forma 1.0.1, theme 1.1.0.

## Actual rendered observations

Recovered browser by installing @sparticuz/chromium 158.0.1 into a separate
scratch toolchain via npm; Chromium reports 158.0.8127.0. Playwright 1.63.0,
axe-core/playwright 4.13.0, local file URLs (local HTTP connection refused).
No network or application runtime used. Exact built Studio site baseline
unchanged. Candidate harness uses pinned installed all.css and three theme
styles only; no app-local CSS. The harness is for the partial fragment,
not a complete generated document; it deliberately does not fabricate
missing sections. Eight viewport screenshots (after first keyboard Tab)
and 24 observations in rendered/; reproducible measure.mjs.

| Test condition | Actual legacy baseline | Partial generated hero |
| --- | --- | --- |
| 320, 390, 768, 1280 normal | no page overflow; zero axe violations | no page overflow; zero axe violations |
| 200% root font size (text enlargement test, not browser zoom) | overflow 96px at 320; 26px at 390; none at 768/1280 | no overflow at sampled widths |
| Forced colors plus reduced motion | axe color-contrast at all 4 widths | zero detected axe violations |
| First Tab | Skip to content | See how it works |
| Primary CTA | #workflow exists; click changes hash | #workflow missing; click changes hash but no target/outcome |
| Visual review | deliberate scale, header, rhythm, facts, CTA hierarchy | flat stack, edge-aligned text, no marketing header/facts/emphasis, two visually equivalent links |

There are no reported axe violations in normal baseline states; this is not
a full accessibility certification. The missing anchor means the candidate
fails functional parity despite passing automated axe and width checks.
The visual comparison is **not equivalent scope**: the source fixture lacks
marketing structures. Baseline has visible quality concerns at 320px
(word break in heading; header nav links hidden); candidate has cramped edge
alignment and loss of focal hierarchy. Do not infer a general improvement
from fewer overflow/contrast findings on a much smaller document.

The visual acceptance and functional parity gate therefore **fails for
the partial C candidate**; broader A/B/C readiness remains inconclusive.
The A and B controlled equivalents are not yet authored/scored. Missing
independent visual review, complete keyboard/action parity, arbitrary
content stress, light theme, separate motion/forced-colors and browser zoom
checks, trusted CI and runtime bypass tests, Limen integration, agent
comparative telemetry and holdouts. No downstream pilots authorized by this
result. 

## Next bounded work

WI-0086 captured: reuse the actual 1.0.1 package's existing hero,
site-header, facts, CTA and site-footer patterns (verified present in the
installed package), add shared Studio contract/mapping only where necessary
and validate the matching canonical HTML B arm; no consumer CSS. Include
the exact header/hero/facts and real fragment target; establish equivalent
task/brand/viewport across A/B/C; remeasure and retain differences. Explore
whether mandatory validation alone captures equivalent benefits before
adding an additional source language. Resume WI-0079 after reviewing the
shared capability work. HelixNote, Aevor, Folio and broader archetypes
remain gated. Keep production sites untouched.
