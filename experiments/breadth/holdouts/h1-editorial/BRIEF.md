# Task: long-form article page

A publication's article page. Static: no engine, no bindings.

## Design intent

A calm reading page. The text column is the centre of the design: comfortable line
length, clear typographic hierarchy, generous rhythm between sections. On wide
screens the contents list sits beside the text and stays in view while the reader
scrolls; on narrow screens it sits above the text. The figure and the table may be
wider than the text column on wide screens. The pull quote should read as a
deliberate break in the column, not as body text.

## Content

Skip link: "Skip to article".

Header: publication name "The Measure" linking to `/`; navigation "Essays" (`/essays`),
"Notes" (`/notes`), "About" (`/about`). "Essays" is the current section.

Article header:
- Kicker: Essay
- Title (h1): Measure the layout, do not trust it
- Standfirst: A page that looks right on your screen has told you about one screen.
  Reliable interfaces come from checking geometry the way we check arithmetic.
- Byline: By Imani Okafor. Published 14 March 2026. 6 minute read.

Contents (links to the four sections): The comfortable lie; What to measure;
A worked example; What it costs.

Section "The comfortable lie" (h2):
Most layout bugs are not mistakes in the code that was written. They are facts about
a screen nobody looked at. A label that fits in English wraps in German. A card that
holds three lines holds five at 200% text. The design was reviewed once, at one size,
by one person.
The address https://example.org/reports/2026/quarterly/layout-reliability-and-reflow-measurements-appendix-b
must not widen the page.

Pull quote: "A screenshot is an anecdote. A measurement is evidence."

Section "What to measure" (h2):
Start with what a reader would notice. Does anything leave the page? Is any text cut
off? Can every control be reached and seen when it has focus?
Then a table, captioned "Checks and the width they fail at first":

| Check | What it catches | Fails first at |
| --- | --- | --- |
| Page overflow | Content wider than the viewport | 320 px |
| Clipped text | Words cut by a fixed height | 200% text |
| Hidden focus | A focused control with no visible ring | Any width |
| Small targets | Controls under 24 px | 390 px |

Section "A worked example" (h2):
The probe below runs in the page and reports how far the document is wider than the
viewport. Zero is the only passing answer.
Code sample, captioned "Listing 1. Page overflow in one expression":

```js
const overflow = document.documentElement.scrollWidth - window.innerWidth;
```

Figure: the image `assets/article/reflow.svg` (alt: "The same card at 1280, 768 and
320 pixels wide: three columns, two columns, one column"), captioned "Figure 1. One
card grid at three widths. Nothing leaves the page at any of them."

Section "What it costs" (h2):
A measurement suite for one page takes an afternoon to write and seconds to run.
The alternative is finding out from a customer.

Related reading (h2), three links, each with a one-line description:
- "Focus you can see" (`/essays/focus-you-can-see`): Why a focus ring is a contract.
- "Two hundred percent" (`/essays/two-hundred-percent`): Designing for enlarged text first.
- "The empty state is a state" (`/notes/empty-state`): What to show when there is nothing to show.

Footer: "The Measure. Words about interfaces that hold up." and links "RSS" (`/feed.xml`)
and "Colophon" (`/colophon`).
