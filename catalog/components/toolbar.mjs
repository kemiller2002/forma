const still = { kind: "static", reasons: ["application-behavior"] };

const buttons = (name, labels, pressed) => `<div class="forma-toolbar__group" role="group" aria-label="${name}">
${labels.map(label => `      <button type="button" aria-pressed="${label === pressed}">${label}</button>`).join("\n")}
    </div>`;

const separator = `<div class="forma-separator" role="separator" aria-orientation="vertical"></div>`;

export default {
  name: "Toolbar",
  category: "actions",
  behavior: "Application content",
  summary: "A wrapping row of commands with an optional leading title, named groups of related buttons and separators.",
  purpose: {
    description: "A toolbar lays out the commands that act on one thing: a document, a canvas, a page. A title at the start (`forma-toolbar__title`) takes the free space, so the commands sit at the end of the row and wrap under the title when the column is narrow. Related buttons go in a named `forma-toolbar__group`, and a vertical [[separator]] can divide groups. A toggle that is on (`aria-pressed=\"true\"`) and the current view or document (`aria-current`) get a thick border and a tint. Forma provides layout and states only: Tab moves through the controls in source order. There is no arrow-key roving focus and no collapse into an overflow menu.",
    useWhen: [
      "Several commands act on the same document, canvas or page and should stay in sight.",
      "Some of the commands belong together and need a name of their own, such as Alignment or Zoom.",
      "A page or panel heading should share its row with the commands for it."
    ],
    avoidWhen: [
      "There are one to three actions with no title or groups: use `forma-actions` (see [[button]]).",
      "The controls search, filter or sort a list: use [[collection-toolbar]].",
      "Each family of commands needs a visible heading of its own: use [[command-group]].",
      "One of a few fixed options is chosen, as in a form: use [[segmented-control]]."
    ],
    characteristics: [
      "Wraps in source order at any width; no control shrinks or scrolls out of sight.",
      "A title pushes the commands to the end of its line; with no title they start at the start.",
      "Groups wrap inside themselves, so a long group never widens the page.",
      "Selected buttons keep their size: the padding gives up what the thicker border takes."
    ]
  },
  basicInteraction: still,
  examples: [
    {
      id: "search-records",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Search in a toolbar",
      description: "`data-forma-grow` on the input takes the space the command leaves.",
      html: `<forma-toolbar class="forma-component-tag">
  <div class="forma-toolbar" role="group" aria-label="Search records">
    <input data-forma-grow type="search" aria-label="Search records">
    <button type="button">Search</button>
  </div>
</forma-toolbar>`
    },
    {
      id: "canvas-tools",
      interaction: still,
      title: "Canvas tools with three groups",
      description: "Tools, alignment and history in named groups, divided by separators. The Select tool is pressed. Undo is unavailable because nothing has changed yet.",
      html: `<forma-toolbar class="forma-component-tag">
  <div class="forma-toolbar" role="group" aria-label="Canvas commands">
    ${buttons("Tool", ["Select", "Connect", "Pan"], "Select")}
    ${separator}
    <div class="forma-toolbar__group" role="group" aria-label="Align the selection">
      <button type="button">Left</button><button type="button">Center</button><button type="button">Right</button>
    </div>
    ${separator}
    <div class="forma-toolbar__group" role="group" aria-label="History">
      <button type="button" disabled>Undo</button><button type="button" disabled>Redo</button>
    </div>
  </div>
</forma-toolbar>`
    },
    {
      id: "page-header",
      interaction: still,
      title: "Page title and its actions",
      description: "The toolbar is the page's `header`. The title takes the free space, so the actions sit at the end of the row.",
      html: `<forma-toolbar class="forma-component-tag">
  <header class="forma-toolbar">
    <h3 class="forma-toolbar__title">Grant application 2027-114</h3>
    <div class="forma-actions">
      <button type="button" data-forma-variant="primary">Submit</button>
      <button type="button">Save draft</button>
      <button type="button">Print</button>
    </div>
  </header>
</forma-toolbar>`
    },
    {
      id: "open-documents",
      interaction: still,
      title: "Switching between open documents",
      description: "A `nav` of button-styled links. `aria-current=\"page\"` marks the open document with a thick border and a tint, and a screen reader announces it as current.",
      html: `<forma-toolbar class="forma-component-tag">
  <nav class="forma-toolbar" aria-label="Open documents">
    <a class="forma-button" href="#toolbar-open-documents" id="toolbar-open-documents" aria-current="page">Intake</a>
    <a class="forma-button" href="#toolbar-open-documents">Eligibility review</a>
    <a class="forma-button" href="#toolbar-open-documents">Decision letter</a>
  </nav>
</forma-toolbar>`
    },
    {
      id: "narrow-panel",
      interaction: still,
      title: "Tools on a phone",
      description: "A title, a view switch and two commands at phone width.",
      mobile: {
        height: 320,
        notes: [
          "The title keeps the first line; commands that do not fit beside it start the next line.",
          "Every control keeps its 44px height and its label. Nothing collapses into a menu.",
          "The same wrapping happens in a narrow pane of a wide page, because it depends on the row and not on the screen."
        ]
      },
      html: `<forma-toolbar class="forma-component-tag">
  <section class="forma-toolbar" aria-labelledby="toolbar-narrow-panel-title">
    <h3 class="forma-toolbar__title" id="toolbar-narrow-panel-title">Site survey</h3>
    ${buttons("View", ["Map", "List", "Photos"], "List")}
    <button type="button">Share</button>
    <button type="button">Download</button>
  </section>
</forma-toolbar>`
    }
  ],
  api: {
    attributes: [
      { name: "role", on: ".forma-toolbar, .forma-toolbar__group", values: "group", default: "—", description: "Names a set of controls. Do not write `role=\"toolbar\"` unless the application implements the arrow-key focus that role promises." },
      { name: "aria-label", on: "[role=group], nav", values: "text", default: "—", description: "The name of the toolbar or group. Use `aria-labelledby` instead when a visible title names it." },
      { name: "aria-pressed", on: "button", values: "true | false", default: "absent", description: "Makes the button a toggle; `true` draws the selected state. The application updates it." },
      { name: "aria-current", on: "a.forma-button or button", values: "page | true | step | location", default: "absent", description: "Marks the current document or view and draws the same selected state. `false` is the same as leaving it out." },
      { name: "aria-orientation", on: ".forma-separator", values: "vertical", default: "horizontal", description: "Turns the separator into an upright rule as tall as its line." },
      { name: "disabled", on: "button", values: "boolean", default: "absent", description: "The command is unavailable and leaves the tab order." }
    ],
    hooks: {
      "data-forma-grow": "On one child, such as a search input: it takes the free space of its line.",
      "forma-toolbar": "The wrapping row. Use it on a `header`, `nav`, `section` or a `div` with `role=\"group\"`.",
      "forma-toolbar__title": "A heading or a line of text at the start. It takes the free space of its line, so what follows sits at the end. A heading keeps the size of its level; other text is 1.25rem.",
      "forma-toolbar__group": "Related controls held closer together. Give it `role=\"group\"` and a name.",
      "aria-pressed": "`true` on a button in the toolbar draws the selected state: a 3px border and a tint.",
      "aria-current": "Any value but `false` on a button or `a.forma-button` in the toolbar draws the same selected state.",
      "--forma-toolbar-gap": "Space between items and between lines. Default 0.5rem.",
      "--forma-toolbar-group-gap": "Space inside a group. Default 0.25rem."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves through every enabled control in source order. There is no arrow-key navigation between them." },
      { keys: "Enter / Space", action: "Activates the focused button (native behavior). A link takes Enter only." }
    ],
    events: [
      { name: "click", description: "Native click on each control. The toolbar emits nothing." }
    ]
  },
  states: [
    { name: "Default", how: "markup as shown", description: "Ordinary buttons in a wrapping row." },
    { name: "Pressed", how: "aria-pressed=\"true\"", description: "3px border and a tint; the button keeps its size." },
    { name: "Current", how: "aria-current (any value but false)", description: "The same border and tint, for the open document or view." },
    { name: "Unavailable", how: "disabled", description: "Dashed border; skipped by Tab." },
    { name: "Wrapped", how: "a row too narrow for its controls", description: "Controls continue on the next line in source order." }
  ],
  accessibility: {
    forma: [
      "Keeps controls native, with their own role, focus and activation.",
      "Shows pressed and current by border thickness as well as tint, and with the system highlight colour in forced colors.",
      "Leaves the focus ring free: a selected button with focus shows both.",
      "Keeps 44px targets by wrapping rather than shrinking."
    ],
    consumer: [
      "Name the toolbar and every group.",
      "Leave out `role=\"toolbar\"` unless the application moves focus with the arrow keys. A long toolbar is a long run of Tab stops: put work that is used most first, or offer a [[skip-link]] past it.",
      "Change `aria-pressed` when the state changes; do not also change the label.",
      "Do not use `aria-pressed` and `aria-current` on the same control."
    ]
  },
  responsive: [
    "No breakpoints: the row wraps by the width it has, so it works in a narrow pane as well as on a phone.",
    "A title and its commands share a line when they fit; otherwise the commands start the next line.",
    "A control wider than the row takes the full row and wraps its label.",
    "A separator stays where it is in source order, so it can end a line after wrapping."
  ],
  motion: [
    "Nothing moves. Buttons keep the hover and press color feedback described on [[button]]; the selected state changes at once."
  ],
  guidance: {
    do: [
      "Keep the order of commands the same from one document to the next.",
      "Give each group a name that says what its buttons share."
    ],
    avoid: [
      "Putting one of two toggles that do the same thing in the pressed state by color in application CSS; write the attribute.",
      "Relying on Forma for arrow-key focus or an overflow menu: neither is provided. For secondary commands use [[overflow-command-disclosure]]."
    ]
  },
  related: [
    { slug: "command-group", note: "One family of commands under a visible heading." },
    { slug: "collection-toolbar", note: "Search, filter, sort and view controls above a list." },
    { slug: "button", note: "`forma-actions` for a short row of actions without a title or groups." },
    { slug: "overflow-command-disclosure", note: "Puts secondary commands behind a More disclosure." },
    { slug: "separator", note: "The rule between groups." }
  ]
};
