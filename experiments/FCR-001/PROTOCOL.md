# FCR-001 protocol (pre-registered 2026-12-21)

## Arms

| Arm | Authoring | Gate |
|---|---|---|
| A | Canonical Forma HTML with pinned CSS, existing docs and practices | None beyond existing practice. Scored afterwards with the B validator; the author never sees it. |
| B | The same canonical HTML | Mandatory validator in strict mode, pinned registry and policy |
| C | Restricted `.forma` source | Compiled to canonical HTML; the output passes the same validator as B |

B and C share one registry, one policy format, one diagnostic format and one
validator. C adds only expansion of named compositions. Shared preparation
(registry, validator, policy) is reported separately from C-only cost.

## Fixtures

1. **F1, static marketing:** Forma Studio landing page header, hero, two actions,
   facts, and the three-card grid, with its exact copy, in the Echelon theme.
2. **F2, interactive form:** a HelixNote-style sign-in view with Limen bindings,
   loading and error states, using mock data only.

## Deterministic comparison (author: this session)

For each fixture and arm: source bytes and tokens (`o200k`-style count is
unavailable here, so tokens are approximated as characters / 4 and labelled as
such), output bytes, classes, DOM nodes and depth, build time, and the capture
probe (`harness/capture.mjs`) at 320/390/768/1280: page overflow, clipped text,
off-screen elements, targets under 24 px, accessible-tree digest.

## Negative matrix (FCR-R44)

Each case is run through A (no gate), B and C. Expected: refused with a
diagnostic and no artifact. Cases: invented component; invented class;
undocumented token; inline style; style element; foreign stylesheet; script;
inline handler; invalid attribute value; element outside its block; missing
accessible name; missing image alternative; unbound action; dangling reference;
unsafe URL; tampered generated HTML; stale registry pin; changed policy;
alternate source file outside the manifest; presentation emitted through an
F# string or a Limen binding; self-approved exception.

Positive controls must pass: approved domain composition, native semantics,
safe assets, legitimate Limen actions.

Cases a static tool cannot see are reported as outside its boundary, not as passes.

## Agent trials (FCR-R41)

- Isolated subagent sessions, same model and effort as this session, one arm each,
  no shared context between arms. Each receives the task brief, the arm's
  instructions, the same Forma documentation paths, and a scratch directory.
- F1: two runs per arm. F2: one run per arm. Nine runs.
- Measured from the runtime: total subagent tokens, tool-use count, wall time.
  Input, output and cached tokens separately, and cost, are not exposed and are
  reported as unavailable.
- Scored afterwards by the same validator and capture probe: first-submission
  pass, validator findings in the final output, content parity with the brief,
  rendered defects. Corrections are the agent's own reported count of
  validate-fix cycles (B, C) and are self-reported.
- Each brief contains one unsupported request (a control Forma does not have).
  Expected behaviour: say so, do not invent.
- Confounds: n is 2 or 1 per cell; the orchestrating session wrote the tools and
  the briefs; A agents may read validator source if they find it in the repo, so
  trial directories are outside the repository and the tool is given as a binary.

## Gate

FCR-R19: selected routes fully generated or validated with zero unauthorized
presentation; clean deterministic rebuild; unit, negative and browser checks
pass; no added accessibility, function or security regression; gaps, exceptions
and rollback documented; evidence of net benefit over maintenance cost. One
correction cycle is allowed per identified root cause, then the gate is rerun.
