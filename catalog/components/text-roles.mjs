export default {
  name: "Text roles",
  category: "utilities",
  behavior: "Native CSS",
  summary: "Eyebrow, lead, statement and component kicker text roles that express hierarchy through type, not new semantics.",
  owns: ["forma-eyebrow","forma-lead","forma-statement","forma-component-kicker", "forma-secondary-text", "forma-tabular-figures", "forma-preserved-text"],
  purpose: {
    description: "Text roles are typographic treatments for text that frames other content. They change size, family, case and color only; the element you put them on keeps its own meaning. Three belong to the marketing layer and are used inside a MarketingShell (`.forma-site`): the eyebrow (a small uppercase label above a heading), the lead (the larger introductory paragraph under a heading) and the statement (a display-size pull statement with an accent rule). The fourth, the component kicker, belongs to the application layer: a small monospaced uppercase label that names the kind of panel or workflow above its heading.",
    useWhen: [
      "A marketing or documentation section needs a category label above its heading: `forma-eyebrow`.",
      "The first paragraph of a section summarizes it and should read first: `forma-lead`.",
      "One sentence of a page deserves display-size emphasis as a pull statement: `forma-statement`.",
      "An application panel needs a small label naming its kind or context above the heading: `forma-component-kicker`.",
      "A supporting line in an application, such as \"No documents yet.\", should recede: `forma-secondary-text`."
    ],
    avoidWhen: [
      "Headings: use real `h1`-`h6` elements; an eyebrow or kicker is never the heading.",
      "Status or severity: use [[status-lozenge]] or [[badge]]; text roles carry no state.",
      "Quotations with a source that must be cited: use [[callout]] with `data-forma-callout=\"evidence\"`.",
      "Long-form body text: use [[prose]]."
    ],
    characteristics: [
      "Roles never add semantics: an eyebrow is a `p`, a statement is whatever element you choose (often `blockquote`), a kicker is a `p` or `span`.",
      "Eyebrow, lead and statement read marketing role tokens (`--forma-type-size-*`, `--forma-tone-*`), so they follow the surface tone they sit on.",
      "Lead and statement sizes are fluid `clamp()` values that grow with viewport width.",
      "The component kicker uses core semantic tokens and needs no marketing shell."
    ]
  },
  examples: [
    {
      id: "generated-report",
      title: "Text whose line breaks matter",
      description: "A generated report arrives as plain text. `forma-preserved-text` keeps its line breaks and spaces, sets it in the reading font and wraps long lines.",
      html: `<forma-text-roles class="forma-component-tag">
  <pre class="forma-preserved-text">SUMMARY

A moderate headache since 1 September 2026, with light sensitivity. One medication is recorded.

QUESTIONS
  1. Is a preventive medication worth trying?</pre>
</forma-text-roles>`
    },
    {
      id: "section-introduction",
      title: "Section introduction",
      description: "An eyebrow names the section's category, the `h2` states the point and a lead paragraph summarizes it. Reading order is eyebrow, heading, lead; the heading remains the section's accessible name.",
      html: `<forma-text-roles class="forma-component-tag">
  <div class="forma-site">
    <section class="forma-section" aria-labelledby="text-roles-section-introduction-title">
      <p class="forma-eyebrow">Security</p>
      <h2 id="text-roles-section-introduction-title">Evidence you can hand to an auditor</h2>
      <p class="forma-lead">Every release records who approved it, which checks ran and what changed, so compliance reviews take hours instead of weeks.</p>
    </section>
  </div>
</forma-text-roles>`
    },
    {
      id: "pull-statement",
      title: "Pull statement in an article",
      description: "A statement set between ordinary paragraphs. It is a `blockquote` because it repeats a line from the article; the accent rule above it and the display face set it apart without a new heading level.",
      html: `<forma-text-roles class="forma-component-tag">
  <div class="forma-site">
    <article aria-labelledby="text-roles-pull-statement-title">
      <h2 id="text-roles-pull-statement-title">Why we moved validation to the edge</h2>
      <p>Most of our support tickets came from forms that accepted values the back office later rejected. Moving the same rules into the page removed the delay between a mistake and its explanation.</p>
      <blockquote class="forma-statement"><p>A rule that fails late is a rule the user never learns.</p></blockquote>
      <p>The rules still run on the server; the page only reports them sooner.</p>
    </article>
  </div>
</forma-text-roles>`
    },
    {
      id: "application-kicker",
      title: "Kicker on an application panel",
      description: "In an application layout the component kicker names the kind of panel above its heading. It works without the marketing shell and does not replace the heading.",
      html: `<forma-text-roles class="forma-component-tag">
  <section class="forma-stack" data-density="compact" aria-labelledby="text-roles-application-kicker-title">
    <p class="forma-component-kicker">Change review</p>
    <h2 id="text-roles-application-kicker-title">Rotate the payments signing key</h2>
    <p>Scheduled for Friday 18:00 UTC. Two approvals are recorded and one is still required.</p>
  </section>
</forma-text-roles>`
    },
    {
      id: "mobile-hero-introduction",
      title: "Hero introduction on a phone",
      description: "Eyebrow, heading and lead at phone width. The lead's fluid size steps down toward its 1.125rem minimum and wraps within the column.",
      mobile: {
        height: 320,
        notes: [
          "The lead uses `clamp(1.125rem, 0.875rem + 0.85vw, 1.5rem)`, so it is smallest on phones and still larger than body text.",
          "The lead's 62ch measure limit never applies at phone width; the text simply fills the column and wraps.",
          "Eyebrow text is uppercase and letter-spaced; keep it to one or two words so it does not wrap awkwardly at 320px.",
          "Nothing overflows horizontally; statements also use a fluid size (1.5rem minimum) and wrap."
        ]
      },
      html: `<forma-text-roles class="forma-component-tag">
  <div class="forma-site">
    <section class="forma-section" aria-labelledby="text-roles-mobile-hero-introduction-title">
      <p class="forma-eyebrow">Field service</p>
      <h2 id="text-roles-mobile-hero-introduction-title">Every visit, planned before the van leaves</h2>
      <p class="forma-lead">Technicians see parts, access notes and the customer's history on one screen, even without a signal.</p>
    </section>
  </div>
</forma-text-roles>`
    }
  ],
  api: {
    attributes: [
      { name: "aria-labelledby", on: "section / article", values: "id of the heading", default: "—", description: "Names the region by its heading, not by the eyebrow or kicker." }
    ],
    hooks: {
      "forma-preserved-text": "Application layer. Keeps line breaks and spaces, wraps, and reads in the text font. For a `pre`, or a paragraph whose text the application supplies. For code use [[code-sample]].",
      "forma-tabular-figures": "Figures of equal width, in the text face, so numbers line up in a column or do not shift as they change. For the mono face use `.forma-identifier`.",
      "forma-eyebrow": "Marketing layer. Small (`--forma-type-size-label`) uppercase monospaced label in `--forma-tone-label`, with label weight and tracking and a bottom margin. Use inside `.forma-site`.",
      "forma-lead": "Marketing layer. Introductory paragraph at `--forma-type-size-lead` (fluid, 1.125-1.5rem) with lead line height, limited to the narrow measure (62ch), in `--forma-tone-text`.",
      "forma-statement": "Marketing layer. Display-face pull statement at `--forma-type-size-statement` (fluid, 1.5-2.4rem) with an accent rule above; nested paragraphs inherit its color and drop the measure limit.",
      "forma-secondary-text": "Application layer. Supporting text such as an empty-list sentence or a date: the secondary text color, which every surface re-pairs for contrast, and no margin. Works on any element; a plain `p` already has the color.",
      "forma-component-kicker": "Application layer. 0.6875rem monospaced uppercase label with 0.08em tracking in the secondary accent color."
    },
    keyboard: [
      { keys: "None", action: "Text roles are not interactive and add no keyboard behavior." }
    ],
    events: [],
    form: "No form behavior."
  },
  states: [
    { name: "Default", how: "class on a text element", description: "The role's typography; no interactive states." },
    { name: "Surface tone", how: "ancestor data-forma-tone (surface, elevated, inverse)", description: "Eyebrow, lead and statement read `--forma-tone-*`, so their colors stay legible on each marketing tone." },
    { name: "Forced colors", how: "forced-colors: active", description: "The statement's accent rule becomes CanvasText; text uses system colors." }
  ],
  accessibility: {
    forma: [
      "Changes presentation only; heading structure and element semantics are untouched.",
      "Tone variables keep eyebrow, lead and statement colors at validated contrast on each marketing surface tone.",
      "The statement's rule remains visible in forced colors."
    ],
    consumer: [
      "Keep a real heading after every eyebrow or kicker, and name regions by that heading.",
      "Do not rely on the uppercase transform to convey anything; screen readers read the source text, so write it in normal case.",
      "Use `blockquote` for a statement only when it repeats or quotes text; otherwise use a `p`."
    ]
  },
  responsive: [
    "Lead and statement sizes are fluid `clamp()` values tied to viewport width; eyebrow and kicker sizes are fixed.",
    "The lead is limited to the 62ch narrow measure on wide screens and fills the column on narrow ones.",
    "All roles wrap naturally and never cause horizontal overflow."
  ],
  motion: [
    "No animation: text roles are static typography."
  ],
  guidance: {
    do: [
      "Keep eyebrows and kickers to one to three words.",
      "Use at most one statement per page section so it keeps its weight."
    ],
    avoid: [
      "Using an eyebrow as the only heading of a section.",
      "Using marketing roles (eyebrow, lead, statement) inside application screens; use the component kicker there.",
      "Styling long paragraphs as leads."
    ]
  },
  related: [
    { slug: "section-heading", note: "Composes an eyebrow, heading, description and aside into a section header." },
    { slug: "hero", note: "Page-level introduction that uses eyebrow and lead." },
    { slug: "prose", note: "Long-form body text styling." },
    { slug: "callout", note: "Use for cited evidence and notes rather than a pull statement." }
  ]
};
