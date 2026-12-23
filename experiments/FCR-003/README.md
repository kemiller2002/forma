# FCR-003: Forma Studio qualification pilot

The first bounded consumer pilot under the readiness decision DF-FORMA-2026-0007 (Simplify). Consumer:
`kemiller2002/forma-studio`. Nothing in Studio is changed by this baseline.

## Baseline, 2026-12-23

Studio at `main` b38a481, which pins Forma 1.0.1. Checker: the presentation tool built from Forma `main`
89c9180 (Forma 2.0.0), `check --audit`, compatibility profile. Registry: `experiments/FCR-001/registry`.

The policy used is the FCR-001 route policy, which names none of Studio's files. So every stylesheet and
script finding below (FORMA-P006, P009, P044) says only that Studio has no policy yet, not that the file
is wrong. Raw results: `results/`.

| Surface | Findings | Without the policy findings |
|---|---|---|
| Marketing site (`site-dist/index.html`) | 57 | 52 |
| Editor (`app-dist/index.html`) | 105 | 95 |
| HTML export example (`examples/html-consumer/site`, 9 pages) | 68 | 33 |

### What the findings are

**Marketing site.** 51 uses of 28 classes Forma does not define (`hero`, `card-grid`, `site-header`,
`button primary`, ...), styled by Studio's own `site/styles.css`. One page with no page frame (FORMA-P026).
FCR-001 already generated this route from compositions with no local class; the live site was never
switched to it.

**Editor.** 85 uses of 22 `studio-*` classes, styled by `studio.css` and `studio-projection.css`. Three
uses of diagram-node parts outside their component (FORMA-P003). Two buttons with no declared action
(P024), one unlabelled textarea (P021), no page frame (P026). Its Limen bindings are checked against no
view contract (P035, a warning under this profile and an error under strict).

**HTML export.** No unknown class: the exporter writes Forma's classes only. 15 inline custom properties
that no component in scope reads (P004, `--forma-diagram-h`), 9 pages with no page frame (P026), 5 buttons
with no declared action (P024), and `forma-alert` on `<aside>` where the pattern uses `<div>` (P012).

### Not measured

- Strict profile. None of Studio's surfaces is written in `.forma` source, so strict cannot be claimed
  for any of them yet; this baseline is the compatibility profile only.
- Rendered behaviour, accessibility and visual parity under Forma 2.0.0. Studio still runs on 1.0.1.
- Studio's upgrade to 2.0.0. Its vendoring check compares against the npm package, and
  `@echelon-foundry/design-system@2.0.0` is on GitHub releases but not yet on npm.
