# Notes: document review page

`./forma-check` exits 0 with 0 errors and 0 warnings. I also rendered every file in
`states/` at 1280 px and 320 px wide in headless Chrome (using a throwaway projector,
since deleted) and looked at the results. Not tested: 200% text size, a real keyboard
pass, a screen reader, and the page under the real Limen engine.

## Forma components used

| Part | Forma |
| --- | --- |
| Page frame: heading band, main area, comments beside the page from 64rem and below it under that | `app-shell` (`__header`, `__main`, `__rail`), with `skip-link` |
| Page heading and live region | `h1` and `p role="status" aria-live="polite"` in `app-shell__header` (as in the app-shell pattern) |
| Vertical rhythm inside main and the rail | `stack` |
| Page navigation, go-to form and zoom, together above the page | nested `cluster` groups; `forma-field` for "Go to page"; native buttons |
| Page loading | `spinner` |
| Page failed | `alert` with `role="alert"`, the message and "Try again" |
| Page image | `frame`, with its `--forma-frame-ratio` input set to `850 / 1100` |
| Pages thumbnails | `nav` holding a `grid` list, with its `--forma-grid-min` input set to `6rem`; each item is a native button (thumbnail and number) with the comment count under it |
| Show resolved comments | `checkbox` |
| Comment entries | `timeline` (meta row for time and status, `h3` for number and author, `q` for the quoted text, `forma-actions` for Resolve / Reopen) |
| Resolved state | `status-lozenge` with `data-state="ok"`: check mark, thicker edge and the word "Resolved", plus the action changes to "Reopen" |
| Add a comment | `form`, `forma-field` with a textarea, `validation-message`, `forma-actions` |
| Decision | its own section in the main area (not in the comments rail), `forma-actions` |

## Left out, and why

- **Numbered markers on the page image.** Not built. The contract has no position
  keys, and Forma has no component that overlays positioned markers on an image.
  The nearest thing is the `diagram` family, which takes `--forma-diagram-x/y`
  geometry, but it is a diagram canvas of nodes and connectors, not an image
  overlay. Separately, Limen refuses to bind `style`, so the engine could not feed
  per-marker positions into custom properties from this markup anyway. So: no,
  Forma 1.6.0 as shipped could not place these markers; it would need a new
  component and a way to pass positions. The comment number and the quoted text
  are the only link between a comment and the page.
- **Visible zoom.** The zoom buttons and the zoom value are present and wired, but
  nothing on this page changes the size of the page image: there is no contract key
  for a size, `style` cannot be bound, and `frame` always fills its column. The
  engine would have to swap `pageImage` for the zoom to be seen.
- **A visible cue for the current thumbnail and the selected comment.** Both are
  exposed with `aria-current` as the brief asks, but Forma styles `aria-current`
  only inside specific components (pagination, table rows, navigation links), not on
  a plain button or a timeline item. Sighted users can tell the current page only
  from the "Page 3 of 6" sentence, and cannot see which comment is selected.
- **Primary emphasis on "Approve document".** The checker rejects
  `data-forma-variant` on a plain `button` (only `.forma-button` on `a`/`label`
  defines it), so both decision buttons look the same.

## Text I added

Only for assistive technology or because the brief gave no wording:

- `<title>`: "Document review"
- Skip link: "Skip to main content"
- Group labels: "Page tools", "Page navigation", "Zoom"
- Form label: "Go to page" (reuses the field's label)
- Loading text: "The page is loading." (the brief says to say so but gives no copy)
- "!" marks in the alert and validation message (decorative, `aria-hidden`)

Landmarks and lists named by existing headings ("Pages", "Comments", "Add a
comment", "Decision") use `aria-labelledby`.

## Unsure about

- **List bullets on the thumbnails.** `ul.forma-grid` is the canonical grid markup
  but Forma does not remove list markers there, so a bullet shows beside each
  thumbnail. I found no marker-free grid that also lets thumbnails shrink to two
  columns at 320 px, so I kept the canonical markup and the bullets.
- **Pages below the page, not in a side column.** `workspace-shell` / the app-shell
  nav would put six full-size thumbnails ahead of the page on a phone, so I put
  "Pages" under the page image. On a desktop the page image is tall (about 1270 px
  at a 1280 px window), so "Pages" and "Decision" are below the fold.
- **`timeline` for comments.** It fits structurally (time, status, heading, text,
  actions) but it is described as an activity history; its marker dot is decorative
  and does not carry the comment number.
- **Comment heading** reads as number then author ("1 Dana Whitfield"), with no
  separator, because I added no copy.
- **`aria-current`** is bound from a boolean, so it renders as `"true"`/`"false"`
  rather than `"page"` for the thumbnails.
- **Approve reason.** The disabled button points at the reason with
  `aria-describedby`, but a disabled button takes no focus, so the visible sentence
  under the buttons is what users will actually get. The reason paragraph is only
  rendered while `cannotApprove` is true.
- **Go to page** has `min="1"` but no maximum (no key for the page count); how the
  engine reads the typed number on `doc:goto` is not something the markup shows.
- In the loading and failed states `commentSummary` is empty and `noComments` is
  true, so the rail shows "No comments on this page." under an empty summary line.
- The frame has no `figcaption` (the pattern shows one; the brief gives no caption).
