# Presentation extensions

FCR-R110 of `RQ-FORMA-2026-A005` (source intake, not yet canonical). Checker rules FORMA-P093 to P096. Status: implemented in the checker and tested. One extension is approved, for a pilot and for two weeks (see First use).

## The problem

Forma's checker accepts only Forma's classes. Some presentation is legitimately not Forma's: a brand's wordmark and emblem, a game's cards and dice. Until now the only way to use such a class was a per-class exception, which says nothing about what the class looks like or what its stylesheet does. The first Aevor Virtual pilot showed the cost of that gap: Aevor's own stylesheet contained `a { color: … }`, which made a Forma button's label invisible, and no check noticed.

An extension is the governed way to add presentation Forma does not own. It is deliberately narrow.

## What an extension is

A manifest, a stylesheet, and an approval.

```json
{
  "schema": "forma.presentation-extension/1",
  "name": "aevor-identity",
  "version": "0.1.0",
  "owner": "Aevor Virtual",
  "purpose": "Aevor's wordmark, emblem and rules.",
  "prefix": "aevor-",
  "forma": "2.0.0",
  "stylesheet": { "href": "assets/extension/aevor-identity.css", "source": "aevor-identity.css", "sha256": "…" },
  "classes": {
    "aevor-wordmark": { "kind": "root", "elements": ["div"], "description": "…" },
    "aevor-wordmark__name": { "kind": "part", "of": "aevor-wordmark", "elements": ["h1", "p"], "description": "…" }
  },
  "approval": { "approvedBy": "…", "approvedOn": "…", "expires": "…", "evidence": "…" }
}
```

A consumer's policy names the extensions its pages may use, each pinned by the digest of its manifest:

```json
"extensions": [{ "href": "aevor-identity.extension.json", "sha256": "…" }]
```

## The rules

| Rule | What it enforces |
| --- | --- |
| Declared classes only | Every class is listed with the elements it may sit on. A `part` must be on or inside its `root`. A class with the prefix that is not listed is still an unknown class (FORMA-P002). Misuse is FORMA-P096. |
| Own prefix | The prefix is the extension's own and never `forma-`. Every class starts with it. |
| The stylesheet styles only those classes | Every selector must name a declared class, and may not name any other class or a `data-forma-*` attribute. So an extension cannot style a bare element, `:root`, the page, or a Forma component. No `!important`. It may set only custom properties that start with its prefix, so it cannot redefine a Forma token; it may read any Forma token. `@media`, `@container`, `@supports` and `@layer` may group rules; `@keyframes` must be named with the prefix; other at-rules are refused. Violations are FORMA-P095. |
| Approved by someone else | `approvedBy` must be set and must not be the owner. The approval must have an expiry date that has not passed. |
| Pinned twice | The policy pins the manifest's digest and the manifest pins the stylesheet's digest, so neither can change after approval without failing. |
| Tied to a Forma version | `forma` must equal the registry's version. A Forma upgrade puts every extension out of force until it is reviewed again. |
| Fails closed | An extension that is not in force fails every page whose policy names it (FORMA-P094), whether or not the page uses it. One in force is reported once per page as information (FORMA-P093). |

## What an extension is not

- Not a way to restyle Forma. That is a Forma change or a brand.
- Not a way to load script, or to hold state. Behaviour stays with the application engine through Limen.
- Not a certification. An approved extension is allowed; whether it is accessible, responsive and correct is evidence its approver must ask for. The rendered gate and the squeeze measures apply to a page that uses it like any other page.
- Not a substitute for a Forma component that should exist. A need that several consumers share belongs in Forma.

## What the checker does not check

Stated so that an approver knows what remains theirs to judge.

- **Contrast and visual quality** of the extension's presentation.
- **Layout properties.** An extension rule may set `position: fixed` or a large `z-index` on its own class and so cover other content.
- **The selector check is lexical.** It reads class names and `data-forma-*` attributes in selectors; it does not evaluate `:has()`, `:is()` or nesting, which could reach other elements through an extension class.
- **Who the approver is.** The checker compares two strings. That the named approver really reviewed this version is a matter for the repository's own review and branch protection.

## First use

`experiments/breadth/aevor/pilot/extension/` holds `aevor-identity`: the nine identity classes the Aevor pilot could not express. The owner approved version 0.1.0 on 2026-12-22 until 2027-01-05, for the pilot. With it the pilot page has 0 errors in place of 23 unknown-class errors; after the expiry it fails with FORMA-P094 until reviewed again.
