export default {
  name: "Status lozenge",
  category: "feedback",
  behavior: "Application state",
  summary: "Compact textual state label with a shape glyph and border, so state never depends on color.",
  owns: ["forma-status-lozenge", "forma-status-lozenge-set"],
  purpose: {
    description: "A status lozenge is a short, bordered label that names the state of something: Confirmed, Needs attention, Unknown, Blocked. Forma renders the text in a compact monospace box and adds a glyph before it from `data-state` (check, exclamation, question mark, cross, or a bullet when no state is set). The application chooses the wording and the `data-state` value; the text is the authority and the glyph is a redundant structural cue. A lozenge set lays several out in a wrapping row. On consumer surfaces, where the status is often the most important fact on a record, `data-forma-variant=\"sentence\"` renders the same lozenge in sentence case in the body face at 13px semibold with a 1px border in the state colour.",
    useWhen: [
      "A record, row or card needs a one- to three-word state label.",
      "Several independent states are shown together and should stay distinguishable in grayscale.",
      "A larger feedback pattern ([[operation-status]], [[conflict-review]], [[readiness-checklist]]) needs a state marker in its header."
    ],
    avoidWhen: [
      "The label is a count or a category tag rather than a state: use [[badge]].",
      "The state needs an explanation or action: use [[operation-status]] or [[alert]], which can include a lozenge.",
      "The label is long or a sentence: lozenges do not wrap by default."
    ],
    characteristics: [
      "Five glyph shapes: ✓ for ok, ! for attention, ? for unknown, × for blocked, and • when `data-state` is absent or unrecognized.",
      "All lozenges share one border, surface and text color; the difference is in words and glyph, not hue.",
      "Text does not wrap (`white-space: nowrap`), so keep labels short.",
      "The sentence variant keeps the glyph and the `data-state` mapping; only the type, border and shape change."
    ]
  },
  examples: [
    {
      id: "environment-table",
      title: "Deployment environments",
      description: "Lozenges inside a [[key-value-list]] describing three environments. Each state is named in words; the glyphs repeat the distinction in shape.",
      html: `<forma-status-lozenge class="forma-component-tag">
  <dl class="forma-key-value-list">
    <div><dt>Production</dt><dd><span class="forma-status-lozenge" data-state="ok">Healthy</span></dd></div>
    <div><dt>Staging</dt><dd><span class="forma-status-lozenge" data-state="attention">Deploy pending approval</span></dd></div>
    <div><dt>Disaster recovery</dt><dd><span class="forma-status-lozenge" data-state="unknown">Not reporting</span></dd></div>
  </dl>
</forma-status-lozenge>`
    },
    {
      id: "neutral-states",
      title: "Neutral workflow states",
      description: "States that are neither good nor bad, such as Draft or Scheduled, omit `data-state` and get the neutral bullet. The set is a labelled group so its purpose is announced.",
      html: `<forma-status-lozenge class="forma-component-tag">
  <div class="forma-status-lozenge-set" role="group" aria-label="Invoice workflow states">
    <span class="forma-status-lozenge">Draft</span>
    <span class="forma-status-lozenge">Scheduled</span>
    <span class="forma-status-lozenge" data-state="ok">Paid</span>
    <span class="forma-status-lozenge" data-state="blocked">Voided</span>
  </div>
</forma-status-lozenge>`
    },
    {
      id: "sentence-record-status",
      title: "Record status on a consumer screen",
      description: "The sentence variant on a list of requests. The status reads as part of the record, at least as legible as the body text around it, and the glyph still distinguishes states without colour.",
      html: `<forma-status-lozenge class="forma-component-tag">
  <dl class="forma-key-value-list">
    <div><dt>Request to City Library Fund</dt><dd><span class="forma-status-lozenge" data-forma-variant="sentence" data-state="attention">On hold</span></dd></div>
    <div><dt>Request to Riverside Food Bank</dt><dd><span class="forma-status-lozenge" data-forma-variant="sentence" data-state="blocked">Payment returned</span></dd></div>
    <div><dt>Request to Hillcrest School Trust</dt><dd><span class="forma-status-lozenge" data-forma-variant="sentence" data-state="ok">Paid</span></dd></div>
    <div><dt>Request to Harbour Arts Centre</dt><dd><span class="forma-status-lozenge" data-forma-variant="sentence" data-state="unknown">Waiting for confirmation</span></dd></div>
    <div><dt>Request to Northside Clinic</dt><dd><span class="forma-status-lozenge" data-forma-variant="sentence">Draft</span></dd></div>
  </dl>
</forma-status-lozenge>`
    },
    {
      id: "mobile-status-set",
      title: "Mobile status set",
      description: "A lozenge set at phone width.",
      mobile: {
        height: 260,
        notes: [
          "Below 30rem each lozenge in a set takes the full row and its content is centered, so the set becomes a vertical list.",
          "Lozenge text does not wrap; a very long label can overflow a narrow screen, so keep labels to a few words.",
          "Lozenges are not interactive and have no touch target; if a state needs an action, place a button next to it.",
          "Orientation changes let the set return to a wrapping row once the width exceeds 30rem."
        ]
      },
      html: `<forma-status-lozenge class="forma-component-tag">
  <div class="forma-status-lozenge-set" role="group" aria-label="Payment run status">
    <span class="forma-status-lozenge" data-state="ok">112 sent</span>
    <span class="forma-status-lozenge" data-state="attention">6 held</span>
    <span class="forma-status-lozenge" data-state="unknown">2 unconfirmed</span>
    <span class="forma-status-lozenge" data-state="blocked">1 rejected</span>
  </div>
</forma-status-lozenge>`
    }
  ],
  api: {
    attributes: [
      { name: "data-state", on: "span.forma-status-lozenge", values: "ok | attention | unknown | blocked", default: "absent (neutral bullet)", description: "Selects the leading glyph. Presentation only; the text must name the state." },
      { name: "data-forma-variant", on: "span.forma-status-lozenge", values: "sentence | plain", default: "absent (compact monospace)", description: "Sentence-case body-face variant for consumer surfaces: 13px semibold, 1px border in the state colour, rounded ends. Author the text in sentence case; Forma never transforms it." },
      { name: "role", on: "div.forma-status-lozenge-set", values: "group", default: "—", description: "Optional. Lets a set carry an accessible name when its purpose is not clear from surrounding headings." },
      { name: "aria-label", on: "div.forma-status-lozenge-set", values: "string", default: "—", description: "Names the set. Use it together with a role such as group; a label on a plain div is ignored by many screen readers." }
    ],
    hooks: {
      "forma-status-lozenge": "Inline-flex bordered label with monospace 0.6875rem text, a 1.75rem minimum height and a generated leading glyph.",
      "forma-status-lozenge-set": "Wrapping flex row for several lozenges. Below 30rem each lozenge takes the full row.",
      "data-forma-variant": "`plain`: a borderless status label in the surrounding text face and size, with no box or padding; the glyph and state colour stay, so the state never rests on colour alone. `sentence`: body face (`--forma-primitive-font-family-sans`), at least 0.8125rem semibold, no text transform, 1px `currentColor` border and pill radius. The glyph and state colours are unchanged.",
      "data-state": "The tone of the status (good, warning, unknown, stopped). Chooses the glyph: ok ✓, attention !, unknown ?, blocked ×. Any other value or none shows •."
    },
    keyboard: [
      { keys: "—", action: "Not focusable or interactive." }
    ],
    events: [
      { name: "—", description: "None." }
    ],
    form: "Not a form control."
  },
  states: [
    { name: "Ok", how: "data-state=\"ok\"", description: "Check-mark glyph. Use for confirmed, healthy, complete." },
    { name: "Attention", how: "data-state=\"attention\"", description: "Exclamation glyph. Use for pending, stale, partial, needs review." },
    { name: "Unknown", how: "data-state=\"unknown\"", description: "Question-mark glyph. Use when the state has not been established; unknown is not failure." },
    { name: "Blocked", how: "data-state=\"blocked\"", description: "Cross glyph. Use for blocked, rejected, unavailable." },
    { name: "Neutral", how: "no data-state", description: "Bullet glyph for states with no attention implication." },
    { name: "Sentence", how: "data-forma-variant=\"sentence\"", description: "Any of the states above in the consumer presentation: sentence case, body face, 13px semibold, 1px border in the state colour." }
  ],
  accessibility: {
    forma: [
      "Uses a border, glyph shape and text rather than color to distinguish states.",
      "Draws the lozenge in the standard text and border tokens, which Forma maps to system colors in forced colors."
    ],
    consumer: [
      "Write the full state in text; do not rely on the glyph. The glyph is CSS generated content and some screen readers announce it along with the text.",
      "Do not repeat the glyph character in the text.",
      "Give a set an accessible name only with a role that supports one (for example `role=\"group\"`)."
    ]
  },
  responsive: [
    "Lozenges size to their text and never wrap internally.",
    "A set is a wrapping flex row; below 30rem its lozenges become full-width rows with centered content.",
    "Inside [[attention-path]] and [[emphasis-budget]] Forma allows lozenge text to wrap at narrow widths; elsewhere keep labels short."
  ],
  motion: [
    "No animation: a lozenge changes when the application changes its text or `data-state`."
  ],
  guidance: {
    do: [
      "Use consistent vocabulary across the product (\"Unknown\" always means the state has not been established).",
      "Map domain states to `data-state` deliberately and document the mapping in the application.",
      "Use the sentence variant on consumer-facing records, and the default compact lozenge in dense staff tools."
    ],
    avoid: [
      "Encoding state only through `data-state` with generic text such as \"Status\".",
      "Using attention or blocked glyphs for states that are merely neutral."
    ]
  },
  related: [
    { slug: "badge", note: "Counts and categories rather than states." },
    { slug: "operation-status", note: "A state with explanation and recovery actions." },
    { slug: "state-survivability", note: "Several distinct authoritative states, each with its own explanation." },
    { slug: "diagnostic-status", note: "Diagnostic or health indicators with more structure." }
  ]
};
