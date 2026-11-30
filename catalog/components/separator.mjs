export default {
  name: "Separator",
  category: "layout",
  behavior: "Native HTML",
  summary: "A thin rule between groups of content: a native hr, or a vertical separator between inline items.",
  owns: ["forma-separator"],
  purpose: {
    description: "A separator marks a change of topic or groups items. A horizontal separator is the native `hr` element, which is already a separator for assistive technology; `forma-separator` gives it a hairline in the functional border colour and a vertical margin. A vertical separator is a `div` with `role=\"separator\"` and `aria-orientation=\"vertical\"`, used between inline items in a row or toolbar; it stretches to the height of the row. A rule that only decorates and carries no meaning should be hidden from assistive technology with `role=\"presentation\"`. Separators have no behavior.",
    useWhen: [
      "Dividing a long page or panel into groups that readers should perceive as separate.",
      "Dividing groups of commands in a row.",
      "A change of subject inside text where a heading would be too heavy."
    ],
    avoidWhen: [
      "Spacing alone communicates the grouping: use [[stack]] or [[cluster]] gaps.",
      "The groups need a title: use a [[section]] or [[section-heading]].",
      "A row separator inside a table or list: those components draw their own."
    ],
    characteristics: [
      "The rule is 1px in the functional border colour and becomes CanvasText in forced-colors mode.",
      "A horizontal separator is `hr`; a vertical one needs `role=\"separator\"` and `aria-orientation=\"vertical\"`.",
      "Meaningless rules take `role=\"presentation\"` so they are not announced."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["application-behavior"] },
  examples: [
    {
      id: "settings-groups",
      title: "Between settings groups",
      description: "A separator between two groups of settings in one panel. The native `hr` is announced as a separator.",
      html: `<forma-separator class="forma-component-tag">
  <section aria-label="Account">
    <p>Display name and email address.</p>
    <hr class="forma-separator">
    <p>Password and two-step verification.</p>
  </section>
</forma-separator>`
    },
    {
      id: "vertical-in-row",
      title: "Vertical separator in a row",
      description: "Vertical separators between groups of items in a row. They stretch to the row's height and are marked with `aria-orientation`.",
      html: `<forma-separator class="forma-component-tag">
  <div class="forma-cluster">
    <span>Draft</span>
    <div class="forma-separator" role="separator" aria-orientation="vertical"></div>
    <span>Edited 3 minutes ago</span>
    <div class="forma-separator" role="separator" aria-orientation="vertical"></div>
    <span>4 collaborators</span>
  </div>
</forma-separator>`
    },
    {
      id: "decorative-rule",
      title: "Decorative rule",
      description: "A rule that only adds rhythm to a long article is hidden from assistive technology with `role=\"presentation\"`.",
      mobile: {
        height: 200,
        notes: [
          "A horizontal separator spans the available width and never overflows; it has no minimum width.",
          "A vertical separator stays one pixel wide and takes its height from the row. When the row wraps onto several lines, the separator stays with its item.",
          "Separators are not targets and have no minimum size."
        ]
      },
      html: `<forma-separator class="forma-component-tag">
  <article>
    <p>The first part of a long article ends here.</p>
    <hr class="forma-separator" role="presentation">
    <p>The second part begins after a visual pause that carries no extra meaning.</p>
  </article>
</forma-separator>`
    }
  ],
  api: {
    attributes: [
      { name: "role", on: "div.forma-separator, hr.forma-separator", values: "separator | presentation", default: "separator (hr)", description: "A `div` needs `separator`; a purely decorative `hr` takes `presentation`." },
      { name: "aria-orientation", on: "div.forma-separator", values: "vertical", default: "horizontal", description: "Makes the separator vertical: 1px wide and as tall as its row." }
    ],
    hooks: {
      "forma-separator": "A 1px rule in the functional border colour with a vertical margin.",
      "aria-orientation": "`vertical` on `.forma-separator` makes it an inline block that is 1px wide and stretches to the row's height."
    },
    keyboard: [],
    events: []
  },
  states: [
    { name: "Horizontal", how: "hr.forma-separator", description: "A full-width hairline." },
    { name: "Vertical", how: "aria-orientation=\"vertical\"", description: "A hairline between inline items." }
  ],
  accessibility: {
    forma: [
      "Builds on the native `hr`, which is exposed as a separator.",
      "Keeps the rule visible in forced-colors mode with a system colour.",
      "Never uses colour or motion to signal anything; the rule has no interaction."
    ],
    consumer: [
      "Do not use a separator as a substitute for a heading.",
      "Use `role=\"presentation\"` on rules that carry no meaning so they are not announced.",
      "A vertical separator in a toolbar must not hide focus order; keep it out of the tab sequence."
    ]
  },
  responsive: [
    "A horizontal separator is as wide as its container; a vertical one is as tall as its row.",
    "No breakpoints."
  ],
  motion: [
    "No animation: separators are static."
  ],
  guidance: {
    do: [
      "Use few separators; whitespace often separates better.",
      "Match vertical separators to the height of the items they divide."
    ],
    avoid: [
      "Stacking separators and headings so that each group is boxed in rules.",
      "Using a separator to mark focus or selection."
    ]
  },
  related: [
    { slug: "stack", note: "Spacing-only grouping, with no rule." },
    { slug: "section", note: "A titled group, when the group needs a name." },
    { slug: "cluster", note: "The row that usually holds vertical separators." }
  ]
};
