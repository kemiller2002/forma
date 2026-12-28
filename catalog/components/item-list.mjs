const still = { kind: "static", reasons: ["application-behavior"] };

const svg = geometry => `<svg xmlns="http://www.w3.org/2000/svg" class="forma-icon__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${geometry}</svg>`;
const icons = [
  ["Bell", "bell", `<path d="M6 17H18L16.5 14V10A4.5 4.5 0 0 0 7.5 10V14ZM10 20Q12 22 14 20"/>`],
  ["Search", "search", `<circle cx="10.3" cy="10.3" r="6.2"/><path d="M15 15L20.5 20.5"/>`],
  ["Star", "star", `<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9-4.3-4.1 5.9-.8z"/>`],
  ["Add", "add", `<path d="M12 5V19M5 12H19"/>`]
];
const iconChoice = chosen => ([label, name, geometry]) =>
  `    <li><button type="button" class="forma-item-list__action" aria-pressed="${label === chosen}"><span class="forma-icon forma-item-list__icon" data-forma-icon="${name}">${svg(geometry)}</span><span>${label}</span></button></li>`;

const outlineRow = ([label, current, added]) => `    <li class="forma-item-list__row">
      <button type="button" class="forma-item-list__action"${current ? ` aria-current="true"` : ""}>${label}</button>
      <span class="forma-item-list__trailing"><button type="button" aria-pressed="${added}" aria-label="Add ${label} to the selection">±</button></span>
    </li>`;

export default {
  name: "Item list",
  category: "selection",
  behavior: "Application content",
  summary: "A list whose rows are full-width buttons, with a selected state, optional compact controls beside each item, and a grid form for icon pickers.",
  purpose: {
    description: "An item list shows things a person selects or opens: the pages of a document, the steps of a workflow, a set of icons. Each row is one full-width, start-aligned `button` (or button-styled link), so the whole row is the target. `aria-current` marks the item that is open, `aria-pressed` one that is switched on; both draw a thick border and a tint. A row can hold compact controls for the same item at its end, and a row can be text that is read rather than pressed: a title with a secondary line, or one plain line. With `data-forma-arrange=\"grid\"` the same rows form equal columns, for many short choices with an icon. The application owns what selecting does and updates the attribute.",
    useWhen: [
      "Choosing an item changes what another part of the page shows, as in an editor's outline.",
      "Each item needs a small control beside it, such as add to selection, move or remove.",
      "A person picks one of many short items with an icon and a name."
    ],
    avoidWhen: [
      "The choice is a form answer that is submitted: use [[choice-group]] or [[multi-choice]].",
      "The list sits beside the details of the selected item as a page layout: use [[master-detail]].",
      "Rows have columns to compare: use [[data-table]].",
      "Each item is a task with a reason and one action: use [[task-list]].",
      "Items nest: use [[hierarchy-tree]]."
    ],
    characteristics: [
      "The whole row is the target and labels wrap inside it.",
      "Trailing controls stay beside the item while it has a readable width, then move under it.",
      "Selecting an item does not change its size, so the list does not jump.",
      "The list has no headings, columns or counts."
    ]
  },
  basicInteraction: still,
  examples: [
    {
      id: "separated-records",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Records with a rule between them",
      description: "A longer list of records to read. `data-forma-rows` draws a rule between rows. The body line is the main text of the record; the date stays secondary.",
      html: `<forma-item-list class="forma-component-tag">
  <ul class="forma-item-list" data-forma-rows="separated" role="list" aria-label="Symptoms">
    <li class="forma-item-list__row"><div class="forma-item-list__text"><h3 class="forma-item-list__title">Headache</h3><p class="forma-item-list__body">Worse in the morning, better after coffee.</p><p class="forma-item-list__meta">Since 1 March 2027</p></div><div class="forma-item-list__trailing"><span class="forma-badge">Approved</span><button type="button" aria-label="Correct Headache">Correct</button></div></li>
    <li class="forma-item-list__row"><div class="forma-item-list__text"><h3 class="forma-item-list__title">Light sensitivity</h3><p class="forma-item-list__meta">Since 4 March 2027</p></div><div class="forma-item-list__trailing"><button type="button" aria-label="Correct Light sensitivity">Correct</button></div></li>
  </ul>
</forma-item-list>`
    },
    {
      id: "outline",
      interaction: still,
      title: "Workflow outline with a selection control",
      description: "The step shown in the inspector is current. The ± button beside each step adds it to a multiple selection; one is added.",
      html: `<forma-item-list class="forma-component-tag">
  <ol class="forma-item-list" role="list" aria-label="Steps">
${[["Receive application", false, false], ["Check eligibility", true, true], ["Ask for the missing documents and wait for the applicant's reply", false, false]].map(outlineRow).join("\n")}
  </ol>
</forma-item-list>`
    },
    {
      id: "icon-picker",
      interaction: still,
      title: "Icon picker",
      description: "The grid form. Columns are at least 10rem wide and as many as fit; every choice has the same height as its neighbours. The chosen icon is pressed.",
      html: `<forma-item-list class="forma-component-tag">
  <ul class="forma-item-list" data-forma-arrange="grid" role="list" aria-label="Icons">
${icons.map(iconChoice("Star")).join("\n")}
  </ul>
</forma-item-list>`
    },
    {
      id: "links-and-text",
      interaction: still,
      title: "Links and rows of plain text",
      description: "Navigation uses button-styled links with `aria-current=\"page\"`. A part that cannot be opened is a text row in the same list.",
      html: `<forma-item-list class="forma-component-tag">
  <nav aria-label="Handbook">
    <ul class="forma-item-list" role="list">
      <li><a class="forma-button forma-item-list__action" id="item-list-links-and-text" href="#item-list-links-and-text" aria-current="page">Working hours</a></li>
      <li><a class="forma-button forma-item-list__action" href="#item-list-links-and-text">Leave and absence</a></li>
      <li><span class="forma-item-list__text">Expenses, being rewritten</span></li>
    </ul>
  </nav>
</forma-item-list>`
    },
    {
      id: "choices-with-detail",
      interaction: still,
      title: "Items to choose, each with a second line",
      description: "The second line says where the item sits. It is part of the button, so it is part of its name; keep it short.",
      html: `<forma-item-list class="forma-component-tag">
  <ol class="forma-item-list" role="list" aria-label="Page structure">
    <li><button type="button" class="forma-item-list__action" aria-current="true"><span class="forma-item-list__text"><strong class="forma-item-list__title">Heading: Your details</strong> <span class="forma-item-list__meta">On the page</span></span></button></li>
    <li><button type="button" class="forma-item-list__action"><span class="forma-item-list__text"><strong class="forma-item-list__title">Text field: Email</strong> <span class="forma-item-list__meta">Inside Contact details</span></span></button></li>
  </ol>
</forma-item-list>`
    },
    {
      id: "records",
      interaction: still,
      title: "Records to read, with one command each",
      description: "The row is not a control: a title, a status and a secondary line are read, and the View button at the end opens the record. The button's name includes the title.",
      html: `<forma-item-list class="forma-component-tag">
  <ul class="forma-item-list" role="list" aria-label="Recent documents">
    <li class="forma-item-list__row">
      <div class="forma-item-list__text"><h3 class="forma-item-list__title">Blood test results</h3><span class="forma-status-lozenge" data-state="unknown">Not reviewed</span><p class="forma-item-list__meta">Added 4 March 2027, 2 pages</p></div>
      <div class="forma-item-list__trailing"><button type="button" aria-label="View Blood test results">View</button></div>
    </li>
    <li class="forma-item-list__row">
      <div class="forma-item-list__text"><h3 class="forma-item-list__title">Letter from the cardiology clinic about the follow-up appointment</h3><p class="forma-item-list__meta">Added 27 February 2027, 1 page</p></div>
      <div class="forma-item-list__trailing"><button type="button" aria-label="View Letter from the cardiology clinic">View</button></div>
    </li>
  </ul>
</forma-item-list>`
    },
    {
      id: "phone-rows",
      interaction: still,
      title: "Reordering sections on a phone",
      description: "Two labelled controls for each section at phone width.",
      mobile: {
        height: 420,
        notes: [
          "Two word-length controls leave too little room for the item, so they take the line under it, at the end.",
          "One symbol-sized control stays beside the item at 320px.",
          "Every target is at least 44px tall."
        ]
      },
      html: `<forma-item-list class="forma-component-tag">
  <ol class="forma-item-list" role="list" aria-label="Sections">
${["Summary", "Findings and evidence", "Recommendations"].map((label, index) => `    <li class="forma-item-list__row">
      <button type="button" class="forma-item-list__action"${index === 1 ? ` aria-current="true"` : ""}>${label}</button>
      <span class="forma-item-list__trailing"><button type="button" aria-label="Move ${label} earlier"${index === 0 ? " disabled" : ""}>Move earlier</button><button type="button" aria-label="Move ${label} later"${index === 2 ? " disabled" : ""}>Move later</button></span>
    </li>`).join("\n")}
  </ol>
</forma-item-list>`
    }
  ],
  api: {
    attributes: [
      { name: "data-forma-rows", on: ".forma-item-list", values: "separated", default: "absent", description: "A rule between rows." },
      { name: "aria-current", on: ".forma-item-list__action", values: "true | page | step", default: "absent", description: "Marks the one item that is open or shown elsewhere. `page` for a link to the current page." },
      { name: "aria-pressed", on: ".forma-item-list__action or a trailing button", values: "true | false", default: "absent", description: "Marks an item or control that is switched on. More than one may be pressed." },
      { name: "aria-label", on: ".forma-item-list, trailing buttons", values: "text", default: "—", description: "Names the list. On a trailing button, names the action and its item." },
      { name: "role", on: ".forma-item-list", values: "list", default: "—", description: "Keeps the list announced as a list in Safari, which drops the role when markers are removed." },
      { name: "data-forma-arrange", on: ".forma-item-list", values: "grid", default: "absent (one column)", description: "Lays the items out in equal columns, as many as fit." },
      { name: "disabled", on: "button", values: "boolean", default: "absent", description: "The item or control is unavailable and leaves the tab order." }
    ],
    hooks: {
      "data-forma-rows": "`separated` draws a rule between rows, for records that are read.",
      "forma-item-list__body": "Inside the text part: the main text of the record, on its own line under the title.",
      "forma-item-list": "The `ul` or `ol`. Removes markers and spacing and stacks the rows.",
      "forma-item-list__row": "On an `li` that holds an item and trailing controls. Not needed for an item on its own.",
      "forma-item-list__action": "The full-width, start-aligned `button`, or an `a.forma-button`.",
      "forma-item-list__text": "An item that is not a control: plain text, or a title with a status and a secondary line.",
      "forma-item-list__title": "Inside the text part: the name of the item, on a heading or a paragraph. A [[status-lozenge]] after it shares its line.",
      "forma-item-list__meta": "Inside the text part: a smaller secondary line under the title, such as a date. Its colour is validated on the page and on every [[surface]].",
      "forma-item-list__icon": "A 1.5rem picture before the label: a [[icon]] span, or an `img` with an empty `alt`.",
      "forma-item-list__trailing": "Compact controls for the item, at the end of its row.",
      "data-forma-arrange": "`grid` lays the items out in equal columns.",
      "aria-pressed": "`true` on an item or a trailing button draws the selected state: a 3px border and a tint.",
      "aria-current": "Any value but `false` on an item draws the same selected state.",
      "--forma-item-list-gap": "Space between items. Default 2px, or 0.25rem in the grid.",
      "--forma-item-list-min": "Smallest column width in the grid. Default 10rem."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves through items and their trailing controls in source order. There is no arrow-key navigation." },
      { keys: "Enter / Space", action: "Activates the focused button (native behavior). A link takes Enter only." }
    ],
    events: [
      { name: "click", description: "Native click on an item or a trailing control. The list emits nothing." }
    ]
  },
  states: [
    { name: "Default", how: "markup as shown", description: "An outlined full-width button." },
    { name: "Current", how: "aria-current (any value but false)", description: "3px border and a tint; the row keeps its size." },
    { name: "Pressed", how: "aria-pressed=\"true\"", description: "The same border and tint, on an item or on a trailing control." },
    { name: "Unavailable", how: "disabled", description: "Dashed border; skipped by Tab." },
    { name: "Text row", how: ".forma-item-list__text", description: "No border and no action." }
  ],
  accessibility: {
    forma: [
      "Uses native buttons and links in a native list, so the number of items and each item's state are announced.",
      "Shows the selected state by border thickness as well as tint, and with the system highlight colour in forced colors.",
      "Leaves the focus ring free: a selected item with focus shows both.",
      "Keeps every target at least 44 by 44px."
    ],
    consumer: [
      "Name the list, and name the item in every trailing control.",
      "Use `aria-current` for the one open item and `aria-pressed` for items that are switched on; not both on one control.",
      "Keep focus on the item when it is chosen; do not move it to the part that changed unless the user asked to go there.",
      "A long list is a long run of Tab stops. Offer a [[search]] field above it to shorten it."
    ]
  },
  responsive: [
    "No breakpoints: rows and columns follow the width the list has.",
    "An item keeps at least 9rem beside its trailing controls; with less, the controls move under it.",
    "The grid goes from one column to as many as fit at `--forma-item-list-min`.",
    "Long labels wrap inside the item."
  ],
  motion: [
    "Nothing moves. Buttons keep the hover and press color feedback described on [[button]]; the selected state changes at once."
  ],
  guidance: {
    do: [
      "Keep one or two trailing controls; put more in a [[menu]].",
      "Use an inline [[icon]] in the grid, so the picture follows the theme and forced colors. An `img` of a one-color SVG is always drawn black, so Forma puts a light plate behind it."
    ],
    avoid: [
      "Putting a button or link inside another: trailing controls are siblings of the item, not part of it.",
      "Marking the selected item with a word or color alone; write the attribute."
    ]
  },
  related: [
    { slug: "choice-group", note: "Choose one answer in a form." },
    { slug: "toggle-tile", note: "Large square buttons with one glyph." },
    { slug: "master-detail", note: "The page layout of a list beside the selected item." },
    { slug: "hierarchy-tree", note: "Items that contain other items." },
    { slug: "task-list", note: "Things to do, each with a reason and one action." }
  ]
};
