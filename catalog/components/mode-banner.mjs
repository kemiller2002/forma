export default {
  name: "Mode banner",
  category: "feedback",
  behavior: "Application state",
  summary: "A persistent full-width strip that says the whole application is in a mode other than normal live use: a test environment, a demonstration, a practice or mock session, read-only access.",
  purpose: {
    description: "Some states are true of everything on the screen: nothing here is real, nothing here can be saved, this is not the production system. A mode banner states that once, in words, above the page, for as long as it is true. Forma renders one inverse strip with a dashed lower edge; the application decides whether the mode applies and supplies the words. It is not an alert: nothing has gone wrong and nothing needs doing.",
    useWhen: [
      "The whole application is running against test, demonstration, mock or practice data.",
      "The whole session is read-only, impersonated or otherwise not ordinary use.",
      "A person could mistake what they see for live data or real consequences."
    ],
    avoidWhen: [
      "Something has failed or is degraded: use [[fault-banner]].",
      "The message concerns one region, record or field: use [[alert]] or [[inline-message]].",
      "The message is temporary or reports an action's result: use [[toast]] or [[operation-status]].",
      "The message is promotional or an announcement: a mode banner is not a marketing surface."
    ],
    characteristics: [
      "One strip, the full width of its container, in the inverse surface colour with a dashed lower edge, so it reads as outside the page and is distinguishable without colour.",
      "The words carry the meaning. An optional `forma-mode-banner__label` names the mode in bold before the explanation.",
      "It may hold one link, for example to leave the mode. It has no dismiss control: it stays while the mode lasts."
    ]
  },
  examples: [
    {
      id: "bound-text",
      title: "One projected sentence",
      description: "The whole text supplied by the application as a single string, with no label element. This is the form a Limen `data-text` binding produces.",
      html: `<forma-mode-banner class="forma-component-tag">
  <p class="forma-mode-banner" role="status">Mock table: scenario table, not a real session</p>
</forma-mode-banner>`
    },
    {
      id: "read-only-with-exit",
      title: "Read-only session with a way out",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Stop viewing", expect: { url: "#mode-banner-exit" } }
        ]
      },
      description: "A support agent viewing a customer's account. The label names the mode, the sentence says what it means, and one link leaves it.",
      html: `<forma-mode-banner class="forma-component-tag">
  <p class="forma-mode-banner" role="status">
    <span class="forma-mode-banner__label">Viewing as Dana Okafor</span>
    <span>You can look but not change anything.</span>
    <a href="#mode-banner-exit">Stop viewing</a>
  </p>
  <p id="mode-banner-exit">Returns you to your own account.</p>
</forma-mode-banner>`
    },
    {
      id: "above-page",
      title: "Above the page header",
      description: "The banner is the first thing in the document, before the site header, so it is read first and stays outside the page's own frame.",
      html: `<forma-mode-banner class="forma-component-tag">
  <p class="forma-mode-banner" role="status">
    <span class="forma-mode-banner__label">Demonstration</span>
    <span>Sample data. Changes are discarded every night.</span>
  </p>
  <div class="forma-container forma-stack">
    <h3>Orders</h3>
    <p>Twelve sample orders are waiting.</p>
  </div>
</forma-mode-banner>`
    },
    {
      id: "mobile-long-text",
      title: "Mobile long text",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Open the live system", expect: { url: "#mode-banner-mobile-live" } }
        ]
      },
      description: "A long explanation at phone width.",
      mobile: {
        height: 220,
        notes: [
          "The text wraps inside the strip; nothing scrolls sideways.",
          "The label and the explanation wrap as ordinary inline text, so no word is split.",
          "The link keeps its underline and wraps with the text.",
          "The strip is not sticky: on a phone it would take too much of the screen."
        ]
      },
      html: `<forma-mode-banner class="forma-component-tag">
  <p class="forma-mode-banner" role="status">
    <span class="forma-mode-banner__label">Staging environment</span>
    <span>This copy is refreshed from production each Monday, so anything you enter here is replaced then.</span>
    <a href="#mode-banner-mobile-live">Open the live system</a>
  </p>
  <p id="mode-banner-mobile-live">The live system opens in this window.</p>
</forma-mode-banner>`
    }
  ],
  api: {
    attributes: [
      { name: "role", on: ".forma-mode-banner", values: "status", default: "—", description: "Polite live region, so the mode is announced when the banner appears or its words change." }
    ],
    hooks: {
      "forma-mode-banner": "Root strip. A paragraph or a div; its text may be supplied directly or in child spans.",
      "forma-mode-banner__label": "Optional. The name of the mode, in bold, before the explanation."
    },
    keyboard: [
      { keys: "Tab", action: "Moves to the banner's link, when it has one. The banner itself is not focusable." }
    ],
    events: [
      { name: "—", description: "None. The application renders the banner while the mode applies and removes it when it does not." }
    ],
    form: "Not a form control."
  },
  states: [
    { name: "Shown", how: "the element is present", description: "The mode applies to everything below it." },
    { name: "Absent", how: "the element is not rendered", description: "Normal use. Do not render an empty banner." }
  ],
  accessibility: {
    forma: [
      "Sets inverse text on the inverse surface from the same token pair, and keeps links in the text colour with an underline.",
      "Draws a dashed lower edge in the text colour, so the strip is distinguishable without colour and in forced colours.",
      "Wraps long text; no word is clipped or split."
    ],
    consumer: [
      "Say the mode and its consequence in words: \"Test environment. Payments are simulated.\"",
      "Place it first in the document so it is read before the page.",
      "Use `role=\"status\"`, not `role=\"alert\"`: a mode is not an emergency.",
      "Show one banner. If two modes apply, say both in one."
    ]
  },
  responsive: [
    "Block-level and full width of its container; text wraps.",
    "No breakpoints and no narrow variant: it is a line of text.",
    "Not sticky. An application that needs it always in view places it in its own fixed frame."
  ],
  motion: [
    "None. The banner does not animate in, pulse or blink."
  ],
  guidance: {
    do: [
      "Keep it to one or two short sentences.",
      "Give a way out of the mode when there is one."
    ],
    avoid: [
      "Using it for faults, announcements or promotions.",
      "Adding a dismiss control: a hidden banner makes the mode invisible."
    ]
  },
  related: [
    { slug: "fault-banner", note: "For degraded or critical conditions reported by Aegis." },
    { slug: "alert", note: "For a status or warning about part of a page." },
    { slug: "startup", note: "What the application shows before it has started." }
  ]
};
