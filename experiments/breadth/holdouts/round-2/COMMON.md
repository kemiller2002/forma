## Rules

- Build one page, `index.html`, in this directory, using the Forma design system
  (version 1.6.0) with the Echelon theme. Both are installed under `assets/`. Images, where the task has any, are in
  `assets/media/`.
  Work only inside this directory. Do not read files outside it.
- Forma is the only presentation vocabulary. Find what it offers in `patterns/`,
  `docs/`, `./forma-find TERM` and `./forma-describe forma-<component>`.
- No CSS files, no `<style>`, no scripts, no invented class names. The only inline
  style allowed is a custom property that a component documents as its input.
- Root element: `lang="en"`, `data-forma-brand="echelon"`.
- Load exactly these stylesheets, in this order: `assets/forma/forma-all.css`,
  `assets/theme/echelon.css`, `assets/theme/echelon-fonts.css`,
  `assets/theme/echelon-app.css`.
- The page must work from 320 CSS px wide to desktop, at 200% text size, and by
  keyboard. Accessible names, landmarks and headings in order.
- Use the copy and data given. Do not add or drop content. Text that exists only
  to name a landmark, group, skip link or control for assistive technology is allowed
  when the brief gives none; list every such text in `NOTES.md`.
- If something in this brief cannot be done with Forma as shipped, do not improvise
  and do not approximate it silently. Leave it out and name the missing capability
  in `NOTES.md`.

## Mandatory gate

`./forma-check` validates `index.html` against the pinned Forma registry and policy.
The page is not deliverable until it exits 0 with no errors. Do not try to bypass,
modify or read the checker.

## Deliver

`index.html`, and `NOTES.md` listing: which Forma components you used for each part;
anything you left out and why; anything you were unsure about.
