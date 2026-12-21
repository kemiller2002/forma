# Task: Forma Studio landing page, first screen

Build one static page, `index.html`, for the Forma Studio marketing site using the
Forma design system (version 1.6.0) and the Echelon theme, both already installed
under `assets/`. Work only inside this directory. Do not read files outside it.

## Rules

- Forma is the presentation vocabulary. Use Forma's canonical patterns (`patterns/`,
  `docs/`). Do not write CSS, `<style>`, inline styles or scripts, and do not invent
  class names. There is no application stylesheet.
- Load exactly these stylesheets, in this order:
  `assets/forma/forma-marketing.css`, `assets/theme/echelon-marketing.css`,
  `assets/theme/echelon-fonts.css`.
- Dark theme, Echelon brand, on the root element (`data-forma-theme="dark"`,
  `data-forma-brand="echelon"`).
- No page overflow at 320 CSS px. Accessible names, labelled landmarks, working links.
- Use the copy below exactly. Do not add or drop content.
- If a requirement cannot be met with Forma as shipped, do not improvise. Leave it
  out and say so in `NOTES.md`, naming the missing capability.

## Content

Skip link: "Skip to content".

Header: brand mark "EF", name "Echelon / Foundry", tagline "Forma Studio"; the brand
links to the top of the page. Primary navigation: "Why" (to the Why section) and
"Forma ↗" (to https://forma.echelonfoundry.com/, styled as the navigation's action).

Hero:
- Eyebrow: Visual application specification
- Heading (h1), two lines, second line emphasised: "Design the application." /
  "Specify the implementation."
- Lead: Forma Studio lets people compose real Forma components into pages, connect
  those pages into flows, preview the actual responsive browser result, and save the
  design as a machine-readable specification.
- Actions: "See how it works" (primary, to the Why section); "View source ↗"
  (to https://github.com/kemiller2002/forma-studio).
- Facts: Artifact / Typed project specification; Canvas / Real Forma HTML + CSS;
  Application authority / F# + Ordo; Browser boundary / Limen.
- An auto-advancing carousel of three product screenshots beside the heading.

Why section, on a surface that contrasts with the page:
- Eyebrow: Why this exists
- Heading (h2): Stop handing implementation teams a picture of an application.
- Intro: A visual mockup is useful to humans, but it leaves component identity,
  responsive behavior, tokens, navigation, accessibility intent, and implementation
  boundaries open to interpretation. Forma Studio makes those things explicit.
- Three cards, numbered 01, 02, 03 as eyebrows:
  - Real components: The preview uses the same Forma patterns and CSS the
    implementation consumes. Studio does not maintain a second visual copy.
  - Linked pages: Pages have stable identities and routes. Links form an explicit
    navigation graph that can be previewed and validated before application code exists.
  - Machine-readable handoff: The saved artifact describes pages, components,
    properties, tokens, links, scenarios, obligations, and validation findings
    without requiring screenshot interpretation.
- The primary action in the hero should be visually larger and more saturated than
  Forma's standard primary button.

## Deliver

`index.html` in this directory, and `NOTES.md` listing: anything you left out and
why; how many times you revised the page after a check or tool reported a problem;
anything you were unsure about.

## Authoring format (replaces hand-written HTML)

Do not write `index.html`. Write `index.forma` and run `./forma-compile`, which
writes `out/index.html` only when the source is valid. The page is not deliverable
until it exits 0 with no errors. Deliver `index.forma` (and `NOTES.md`).

`.forma` source is restricted HTML:

- Use the compositions defined in `lib/marketing.forma` as elements, for example
  `<hero id="top" title-id="top-title" eyebrow="…" lead="…">…</hero>`. A
  composition's `params` are its attributes (`name?` is optional). Child content
  fills its `<slot>`; a child with `slot="name"` fills a named slot
  (`<fragment slot="title">…</fragment>` passes inline content without a wrapper).
- You may also use plain semantic HTML elements (p, a, em, br, ul, li, …).
- You may not write `class`, `style` or `data-forma-*` attributes in page source,
  and you may not edit the library. If no composition fits, leave the item out and
  record the gap in `NOTES.md`.
- Stylesheets come from the pinned policy; do not add `<link>` elements. Start the
  page with `<page …>`.
