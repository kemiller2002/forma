export default {
  name: "Inline message",
  category: "feedback",
  behavior: "Native HTML",
  summary: "A short status sentence next to the content it concerns, with a glyph and a bold lead word for info, success, warning or error.",
  purpose: {
    description: "An inline message is one or two sentences placed beside the control, section or value it is about: a hint about a billing change, a success note under a saved setting, a warning above a risky action. A `p` carries `forma-inline-message` and `data-forma-status` (`info`, `success`, `warning` or `danger`). A glyph in the status colour comes first, and the author starts the text with a bold lead word (\"Warning:\", \"Saved:\") in `forma-inline-message__label`, so the status is stated in words and the colour and glyph only repeat it. It is static text: it does not interrupt. Add `role=\"status\"` when the application inserts or changes it and readers should hear it. For a message that needs an action or a close button, use an [[alert]]; for field validation use the [[form]] validation message.",
    useWhen: [
      "Adding context or a caution right beside the thing it concerns.",
      "Confirming a result in place, such as \"Saved\" beside a setting.",
      "Explaining why a control is unavailable or what will happen next."
    ],
    avoidWhen: [
      "The message needs a close button, a link as its main action or has a title: use an [[alert]] or a [[callout]].",
      "The message explains why a field value is invalid: use the validation message of the [[form]].",
      "A transient confirmation that should disappear by itself: use a toast.",
      "A page-level fault with recovery steps: use a [[fault-banner]]."
    ],
    characteristics: [
      "The status is written in the lead word; the glyph (i, check, !, ×) and colour repeat it.",
      "Text is the primary text colour; only the glyph takes the status colour, which meets 3:1 against the surface and 4.5:1 for status text elsewhere.",
      "The message wraps beside its glyph and is limited to a readable line length."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["application-behavior"] },
  examples: [
    {
      id: "all-statuses",
      title: "All four statuses",
      description: "Info, success, warning and danger. Each begins with a lead word that states the status.",
      html: `<forma-inline-message class="forma-component-tag">
  <div class="forma-stack">
    <p class="forma-inline-message" data-forma-status="info"><span class="forma-inline-message__label">Note:</span> Reports are generated every night at 02:00 UTC.</p>
    <p class="forma-inline-message" data-forma-status="success"><span class="forma-inline-message__label">Saved:</span> Your notification settings were updated.</p>
    <p class="forma-inline-message" data-forma-status="warning"><span class="forma-inline-message__label">Warning:</span> Changing the billing period affects invoices issued after today.</p>
    <p class="forma-inline-message" data-forma-status="danger"><span class="forma-inline-message__label">Error:</span> The export could not be created. Try again in a few minutes.</p>
  </div>
</forma-inline-message>`
    },
    {
      id: "live-result",
      title: "Result announced in place",
      description: "A message the application inserts after an action. `role=\"status\"` makes it a polite live region, so assistive technology announces it without moving focus.",
      html: `<forma-inline-message class="forma-component-tag">
  <div class="forma-stack">
    <label for="inline-message-live-result-name">Workspace name</label>
    <input id="inline-message-live-result-name" type="text" value="Alpine Launch" aria-describedby="inline-message-live-result-note">
    <p id="inline-message-live-result-note" class="forma-inline-message" data-forma-status="success" role="status"><span class="forma-inline-message__label">Saved:</span> The name is available to everyone in the workspace.</p>
  </div>
</forma-inline-message>`
    },
    {
      id: "long-unbroken-text",
      title: "Long unbroken text",
      description: "A long identifier wraps inside the message instead of widening it.",
      html: `<forma-inline-message class="forma-component-tag">
  <p class="forma-inline-message" data-forma-status="danger"><span class="forma-inline-message__label">Error:</span> The import of regulatory_submission_package_international_annual_filing_2026_final_v12_signed.zip failed because the archive is larger than the 2 GB limit.</p>
</forma-inline-message>`
    },
    {
      id: "phone-message",
      title: "Phone message",
      description: "A warning under a control at phone width.",
      mobile: {
        height: 180,
        notes: [
          "The message wraps beside its glyph; the glyph stays at the start of the first line.",
          "The glyph is not a target, so it has no minimum size; any link inside the message keeps its own 44px target.",
          "At 200% text the message grows in height and keeps its line length within the screen."
        ]
      },
      html: `<forma-inline-message class="forma-component-tag">
  <p class="forma-inline-message" data-forma-status="warning"><span class="forma-inline-message__label">Warning:</span> Turning this off stops all email notifications for every project you own, including approval requests.</p>
</forma-inline-message>`
    }
  ],
  api: {
    attributes: [
      { name: "role", on: "p.forma-inline-message", values: "status", default: "absent", description: "Add `status` when the application inserts or updates the message and readers should hear it politely." },
      { name: "aria-describedby", on: "input", values: "id of the message", default: "—", description: "Associates a message with the control it explains." }
    ],
    hooks: {
      "forma-inline-message": "The message: a `p` with a start padding for a glyph that is generated by CSS and hidden from assistive technology.",
      "forma-inline-message__label": "The bold lead word that states the status in text.",
      "data-state": "The same tones in the status lozenge's words: `ok`, `attention` or `blocked`, in any letter case; `unknown` or no value is the info glyph. Use one of the two attributes.",
      "data-forma-status": "`info` (default), `success`, `warning` or `danger`. Chooses the glyph (i, check, !, ×) and its colour; the text must state the same status."
    },
    keyboard: [],
    events: []
  },
  states: [
    { name: "Info", how: "data-forma-status=\"info\" or none", description: "An `i` glyph in the info colour." },
    { name: "Success", how: "data-forma-status=\"success\"", description: "A check glyph in the success colour." },
    { name: "Warning", how: "data-forma-status=\"warning\"", description: "An exclamation glyph in the warning colour." },
    { name: "Danger", how: "data-forma-status=\"danger\"", description: "A cross glyph in the danger colour." }
  ],
  accessibility: {
    forma: [
      "States the status in the lead word, with the glyph and colour only repeating it.",
      "Generates the glyph with an empty text alternative, so it is not announced twice.",
      "Draws the glyph's ring and colour in system colours in forced-colors mode.",
      "Wraps long words inside the message so nothing overflows at 320px or 200% text."
    ],
    consumer: [
      "Begin the text with a word that states the status, such as \"Warning:\" or \"Saved:\".",
      "Use `role=\"status\"` only on messages the application inserts or updates; do not use `role=\"alert\"` for a hint.",
      "Link a message to the control it explains with `aria-describedby`."
    ]
  },
  responsive: [
    "Limited to 72 characters; the text wraps and breaks long words inside the message.",
    "No breakpoints."
  ],
  motion: [
    "No animation: the message appears and disappears when the application adds or removes it."
  ],
  guidance: {
    do: [
      "Say what happened or what will happen, in one or two sentences.",
      "Place it next to the thing it concerns."
    ],
    avoid: [
      "Using colour or the glyph as the only statement of status.",
      "Stacking several messages in one place; consolidate them."
    ]
  },
  related: [
    { slug: "alert", note: "A boxed message with a title and optional dismiss action." },
    { slug: "callout", note: "A longer note inside prose." },
    { slug: "form", note: "Field validation messages and the error summary belong to the form." }
  ]
};
