export default {
  name: "Action menu",
  category: "overlays",
  behavior: "Native HTML",
  summary: "A Popover-backed ordinary action list with light physics-derived motion; full ARIA menu behavior remains application-owned.",
  purpose: {
    description: "An action menu reveals a short list of actions from one trigger button, such as the More actions button on a record. It is a `popover` element with `class=\"forma-menu\"` holding an `forma-menu__list` of ordinary buttons and links, opened by a button with `popovertarget`. The browser owns opening, light dismiss (outside click, Escape) and tab order from the trigger into the list. Forma provides the surface, full-width 44px rows with hover feedback, viewport-bounded sizing and light entry and exit motion. This is deliberately not an ARIA `role=\"menu\"`: items are reached with Tab, not arrow keys. Arrow-key roving focus, typeahead, checkable items, submenus and closing after an action are application or Limen behavior.",
    useWhen: [
      "A record, row or card has several secondary actions that would crowd the layout if shown as buttons.",
      "The actions are a mix of commands (buttons) and destinations (links).",
      "A no-script baseline is needed that still opens, closes and is keyboard reachable."
    ],
    avoidWhen: [
      "There are only one or two actions: show them as [[button]]s.",
      "The actions should stay in the page flow and push content down: use [[overflow-command-disclosure]].",
      "The user picks a value (sort order, view): use [[select]] or [[segmented-control]].",
      "The content is explanatory rather than a list of actions: use [[popover]].",
      "Users search many commands by name: use [[command-palette]]."
    ],
    characteristics: [
      "Opacity fades in and out over the shared fast duration (120ms by default), gently starting, accelerating through the middle, then settling. CSS-only; reduced motion is immediate.",
      "Items are native buttons and links in a list; each fills the menu width and is at least 44px tall.",
      "Minimum width `min(14rem, 100vw - 2rem)`, maximum `min(30rem, 100vw - 2rem)`; long lists scroll inside.",
      "Opening the menu does not move focus; Tab from the trigger enters the list.",
      "Forma does not anchor the menu to its trigger; it opens at the viewport's block-start, inline-start corner unless the application positions it."
    ]
  },
  basicInteraction: {
    kind: "live",
    demo: true,
    actions: [
      { role: "button", name: "More actions", expect: { open: true } },
      { role: "button", name: "Duplicate record", expect: { announce: "Demo 1: “Duplicate record” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
      { role: "button", name: "Export record", expect: { announce: "Demo 2: “Export record” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
      { role: "button", name: "Archive record", expect: { announce: "Demo 3: “Archive record” activated. The consuming application performs this action; this page sent nothing and saved nothing." } }
    ]
  },
  examples: [
    {
      id: "row-actions-mixed",
      interaction: {
        kind: "live",
        demo: true,
        actions: [
          { role: "button", name: "Actions for INV-20931", expect: { open: true } },
          { role: "link", name: "View invoice", expect: { announce: "Demo 1: “View invoice” links to a placeholder destination (#menu-row-actions-mixed-view) that does not exist on this site, so it was not followed." } },
          { role: "link", name: "Download PDF", expect: { announce: "Demo 2: “Download PDF” links to a placeholder destination (#menu-row-actions-mixed-pdf) that does not exist on this site, so it was not followed." } },
          { role: "button", name: "Duplicate invoice", expect: { announce: "Demo 3: “Duplicate invoice” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
          { role: "button", name: "Void invoice", expect: { announce: "Demo 4: “Void invoice” activated. The consuming application performs this action; this page sent nothing and saved nothing." } }
        ]
      },
      title: "Row actions mixing links and commands",
      description: "Actions for one invoice in a table row. View and Download are links (navigation, so the page change closes the menu); Duplicate and Void are buttons whose effects, and closing the menu afterwards, belong to the application. The trigger names its object so several row menus are distinguishable.",
      html: `<forma-menu class="forma-component-tag">
  <button type="button" popovertarget="menu-row-actions-mixed">Actions for INV-20931</button>
  <div class="forma-menu" id="menu-row-actions-mixed" popover>
    <ul class="forma-menu__list" aria-label="Actions for INV-20931">
      <li><a href="#menu-row-actions-mixed-view">View invoice</a></li>
      <li><a href="#menu-row-actions-mixed-pdf">Download PDF</a></li>
      <li><button type="button">Duplicate invoice</button></li>
      <li><button type="button">Void invoice</button></li>
    </ul>
  </div>
</forma-menu>`
    },
    {
      id: "opened-by-the-application",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Opened by the application",
      description: "The menu has no `popover`, because the application holds the open state. It adds the menu, or takes `hidden` off it, and sets `aria-expanded` on the button. `forma-menu__host` ties the two together, so the menu opens under its button and flips at the edge of the window. Shown open. The application also closes it: on Escape, on a press outside and after a command.",
      html: `<forma-menu class="forma-component-tag">
  <div style="min-block-size: 11rem;">
    <div class="forma-menu__host">
      <button type="button" aria-expanded="true" aria-controls="menu-application-owned">Account</button>
      <div class="forma-menu" id="menu-application-owned">
        <ul class="forma-menu__list" aria-label="Account">
          <li><button type="button">Switch person</button></li>
          <li><button type="button">Sign out</button></li>
        </ul>
      </div>
    </div>
  </div>
</forma-menu>`
    },
    {
      id: "unavailable-and-long-labels",
      interaction: {
        kind: "live",
        demo: true,
        actions: [
          { role: "button", name: "Weitere Aktionen", expect: { open: true } },
          { role: "button", name: "Projekt in einen anderen Arbeitsbereich verschieben", expect: { announce: "Demo 1: “Projekt in einen anderen Arbeitsbereich verschieben” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
          { role: "button", name: "Alle Mitglieder über Änderungen benachrichtigen", expect: { announce: "Demo 2: “Alle Mitglieder über Änderungen benachrichtigen” activated. The consuming application performs this action; this page sent nothing and saved nothing." } }
        ]
      },
      title: "Unavailable action and long labels",
      description: "A standard-weight menu with one natively disabled action and long, translated labels. Labels wrap inside their rows rather than widening the menu past its 30rem limit. The disabled item is skipped by Tab; its label says why it is unavailable because Forma adds no disabled styling to menu items.",
      html: `<forma-menu class="forma-component-tag">
  <button type="button" lang="de" popovertarget="menu-unavailable-and-long-labels">Weitere Aktionen</button>
  <div class="forma-menu" id="menu-unavailable-and-long-labels" lang="de" popover data-forma-motion-weight="standard">
    <ul class="forma-menu__list" aria-label="Weitere Aktionen">
      <li><button type="button">Projekt in einen anderen Arbeitsbereich verschieben</button></li>
      <li><button type="button">Alle Mitglieder über Änderungen benachrichtigen</button></li>
      <li><button type="button" disabled>Projekt archivieren (nur für Eigentümer)</button></li>
    </ul>
  </div>
</forma-menu>`
    },
    {
      id: "mobile-record-menu",
      interaction: {
        kind: "live",
        demo: true,
        actions: [
          { role: "button", name: "More actions", expect: { open: true } },
          { role: "button", name: "Edit details", expect: { announce: "Demo 1: “Edit details” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
          { role: "button", name: "Change owner", expect: { announce: "Demo 2: “Change owner” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
          { role: "button", name: "Copy link", expect: { announce: "Demo 3: “Copy link” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
          { role: "link", name: "View history", expect: { announce: "Demo 4: “View history” links to a placeholder destination (#menu-mobile-record-menu-history) that does not exist on this site, so it was not followed." } },
          { role: "button", name: "Delete record", expect: { announce: "Demo 5: “Delete record” activated. The consuming application performs this action; this page sent nothing and saved nothing." } }
        ]
      },
      title: "Record menu on a phone",
      description: "A five-item menu at phone width. The menu is bounded to the viewport and its rows keep full touch targets.",
      mobile: {
        height: 400,
        notes: [
          "Below 48rem the menu may grow to `100vw - 1rem` wide and `100dvh - 1rem` tall; its minimum width stays `min(14rem, 100vw - 2rem)`.",
          "Each item spans the menu width and is at least 44px tall, so rows are easy to tap.",
          "If the list is taller than the viewport it scrolls inside the menu with contained overscroll.",
          "Tapping outside the menu or pressing Escape closes it; there is no hover-only path.",
          "Without application positioning the menu sits at the top-start corner of the viewport, which keeps it fully on screen at 320px."
        ]
      },
      html: `<forma-menu class="forma-component-tag">
  <button type="button" popovertarget="menu-mobile-record-menu">More actions</button>
  <div class="forma-menu" id="menu-mobile-record-menu" popover>
    <ul class="forma-menu__list" aria-label="More actions">
      <li><button type="button">Edit details</button></li>
      <li><button type="button">Change owner</button></li>
      <li><button type="button">Copy link</button></li>
      <li><a href="#menu-mobile-record-menu-history">View history</a></li>
      <li><button type="button">Delete record</button></li>
    </ul>
  </div>
</forma-menu>`
    }
  ],
  api: {
    attributes: [
      { name: "popover", on: ".forma-menu", values: "auto (empty) | manual | absent", default: "auto", description: "Makes the menu a popover. Keep auto so outside click and Escape close it. Leave it out only when the application holds the open state; the menu is then open whenever it is in the page and not `hidden`." },
      { name: "aria-expanded", on: "trigger button, with no popover", values: "true | false", default: "—", description: "Set by the application with the menu. The browser sets it for a popover." },
      { name: "popovertarget", on: "trigger button", values: "id of the menu", default: "—", description: "Connects the trigger to the menu; toggles it." },
      { name: "aria-label", on: ".forma-menu__list", values: "string", default: "—", description: "Optional name for the list, usually the trigger's label." },
      { name: "disabled", on: "item button", values: "boolean", default: "absent", description: "Native disabled command: skipped by Tab and not activatable. No additional styling is applied." },
      { name: "data-forma-motion-weight", on: ".forma-menu", values: "light | standard | heavy", default: "light", description: "Presentation-only perceived mass for entry and exit." }
    ],
    hooks: {
      "forma-menu": "The popover surface for an action list: shares the [[popover]] surface, entry/exit transition and viewport bounds, with a 14rem minimum width and tighter 0.4rem padding.",
      "forma-menu__host": "Wraps the button and a menu with no `popover`, so the menu opens under the button.",
      "forma-menu__list": "Unstyled list (no markers or padding) in a grid with a small gap. Its buttons and links become full-width, 44px, borderless, start-aligned rows with a secondary-surface hover.",
      "data-forma-motion-weight": "Presentation-only perceived mass: light (default for menus), standard or heavy."
    },
    keyboard: [
      { keys: "Enter / Space on the trigger", action: "Opens or closes the menu. Focus stays on the trigger." },
      { keys: "Tab / Shift+Tab", action: "From the trigger, moves through the menu items in order, then onward to the page. There is no arrow-key navigation unless the application adds it." },
      { keys: "Enter / Space on an item", action: "Activates the button or follows the link." },
      { keys: "Escape", action: "Closes the menu and returns focus to the trigger if focus was inside." }
    ],
    events: [
      { name: "toggle / beforetoggle", description: "Native popover events on the menu when it opens or closes." },
      { name: "click", description: "Native click on each item. The menu stays open after a button is activated unless the application hides it." }
    ],
    form: "The menu does not participate in forms. Item buttons should be `type=\"button\"`."
  },
  states: [
    { name: "Closed", how: "not :popover-open", description: "Hidden; while closing it fades in place before display and top-layer removal." },
    { name: "Open", how: ":popover-open", description: "Shown in the top layer over the page, which stays interactive." },
    { name: "Item hover", how: ":hover on an item", description: "Secondary surface behind the row." },
    { name: "Item focus", how: ":focus-visible on an item", description: "Shared two-tone focus ring." },
    { name: "Item disabled", how: "disabled on an item button", description: "Not focusable or activatable; visually unchanged apart from missing hover, so the label must explain." }
  ],
  accessibility: {
    forma: [
      "Uses native popover open/close, light dismiss and trigger-to-content focus order.",
      "Keeps every item a native button or link with a 44px minimum height and full-width hit area.",
      "Keeps the surface within the viewport, with a visible border in forced-colors mode."
    ],
    consumer: [
      "Label the trigger with what the menu is for, including the object for repeated menus.",
      "With no `popover`, close the menu on Escape and on a press outside it, and return focus to the button.",
      "Do not add `role=\"menu\"`/`menuitem` unless you also implement the full ARIA menu keyboard model in Limen/application code.",
      "Close the menu after a command runs if that is the expected behavior (for example by hiding the popover in application code).",
      "Explain unavailable items in their labels, and confirm destructive actions with a [[dialog]].",
      "Position the menu near its trigger if proximity matters; Forma does not."
    ]
  },
  responsive: [
    "From 48rem: width between `min(14rem, 100vw - 2rem)` and `min(30rem, 100vw - 2rem)`, height at most `min(80dvh, 100dvh - 2rem)`.",
    "Below 48rem: may grow to `100vw - 1rem` wide and `100dvh - 1rem` tall.",
    "Item labels wrap inside the row; extra items scroll inside the menu.",
    "No anchor placement, collision handling or bottom-sheet presentation is provided."
  ],
  motion: [
    "Entry and exit: opacity alone follows the shared 120ms slow-fast-slow curve, at unchanged position and size.",
    "Display and top-layer placement remain until opacity is zero where retention is supported; otherwise dismissal is immediate.",
    "Item hover is an instant background change (no transition).",
    "`data-forma-motion-weight` remains available for other spatial tracks; it does not affect these perceptual fades. The native open state is authoritative.",
    "Under `prefers-reduced-motion: reduce` the stationary fade reaches its endpoint effectively immediately.",
  ],
  guidance: {
    do: [
      "Keep menus to about seven items, grouped by frequency, with destructive actions last.",
      "Use verbs plus objects for item labels."
    ],
    avoid: [
      "Hiding the only path to a frequent or critical action in a menu.",
      "Nesting menus inside menus.",
      "Mixing selection state (checkmarks) into an action menu without implementing menu semantics."
    ]
  },
  related: [
    { slug: "popover", note: "General supplemental surface; the menu shares its surface and motion." },
    { slug: "overflow-command-disclosure", note: "In-flow alternative that pushes content down instead of overlaying it." },
    { slug: "command-group", note: "Visible, labelled commands when there is room to show them." },
    { slug: "command-palette", note: "Searchable command list for large command sets." },
    { slug: "select", note: "Use when the user chooses a value rather than runs an action." }
  ]
};
