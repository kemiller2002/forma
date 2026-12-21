# FCR-001 hypotheses and decision rules (pre-registered 2026-12-21)

| ID | Hypothesis | Falsified when |
|---|---|---|
| H1 | Mandatory validation (B) rejects every prohibited construction in the negative matrix that it can see statically. | Any statically visible negative case passes B. |
| H2 | Compilation (C) rejects everything B rejects, and nothing C accepts fails B. | A case passes C and fails B on the compiled output. |
| H3 | C adds enforcement B cannot provide. | The set of negative cases refused by C and not by B is empty. |
| H4 | C reduces authoring cost: source tokens for equal content are at least 25% lower than canonical HTML, and agents using C need no more corrections than agents using B. | Token reduction under 25%, or C agents need more corrections. |
| H5 | B reduces architectural violations in agent output relative to A. | Final A outputs have no more violations than final B outputs. |
| H6 | A, B and C reach the same rendered result: same accessible tree and no added overflow, clipping or small-target defects at 320/390/768/1280. | Any arm differs on those measures for equal content. |
| H7 | The bounded Studio composition (header, hero, actions, card grid) can be expressed in Forma 1.6.0 patterns with no application CSS. | A region needs local CSS or an unregistered class. |
| H8 | The compiler's added surface is small: under 400 lines of F# beyond the validator, no dependency, and no per-component code. | Any bound exceeded. |

## Decision rules

- **Proceed (C):** H1, H2, H6, H7 hold, and H3 or H4 holds, and H8 holds.
- **Simplify (B):** H1, H6, H7 hold, and neither H3 nor H4 shows a material benefit
  for C, or H8 fails.
- **Stop:** H6 or H7 fails in a way a shared Forma change cannot fix, or the
  restrictions need exceptions on most regions.
- **Inconclusive:** agent samples disagree or required measurements are unavailable.
  Name the follow-up.

Agent results are small samples. They can contradict a hypothesis; they cannot
prove one. A gate is not relaxed after results are seen.
