export default {
  name: "Side navigation",
  category: "navigation",
  behavior: "Native HTML",
  summary: "Grouped destinations in a column, with nested levels and a current location that does not depend on color.",
  purpose: {
    description: "Side navigation lists the places a person can go in one area of an application. Destinations sit in labelled groups. A level with several related pages can fold with native `details`. The application says which destination is current with `aria-current`, and Forma marks it with a bar, heavier text and a ground.",
    useWhen: [
      "An application area has more destinations than fit in a header row.",
      "Destinations fall into named groups, or one of them has pages of its own.",
      "Choosing a destination changes the view in place: use buttons instead of links."
    ],
    avoidWhen: [
      "The page needs the navigation column and the content region laid out together: put this inside [[navigation-shell]] or [[workspace-shell]].",
      "The rows are items to select or edit, not places to go: use [[task-list]].",
      "The site is public and has a handful of pages: use [[site-header]]."
    ],
    characteristics: [
      "Each destination is a row at least 44px tall and as wide as the column.",
      "A folded level that holds the current page carries the current mark on its own row.",
      "A destination that is not available yet is plain text, so there is no dead link."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["placeholder-navigation"] },
  examples: [
    {
      id: "in-place-views",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Views changed in place",
      description: "Buttons, because the application swaps the view without a new address. The engine sets aria-current.",
      html: `<forma-side-nav class="forma-component-tag">
  <nav class="forma-side-nav" aria-label="Editor surfaces">
    <ul class="forma-side-nav__list">
      <li><button type="button" class="forma-side-nav__link" aria-current="true">Flow diagram</button></li>
      <li><button type="button" class="forma-side-nav__link">Layout pages <span class="forma-side-nav__meta">3</span></button></li>
      <li><button type="button" class="forma-side-nav__link">Workflows</button></li>
    </ul>
  </nav>
</forma-side-nav>`
    },
    {
      id: "folded-current",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Current page inside a folded level",
      description: "Billing is current and its level is folded. The Settings row carries the mark, so the location is still visible.",
      html: `<forma-side-nav class="forma-component-tag">
  <nav class="forma-side-nav" aria-label="Project">
    <ul class="forma-side-nav__list">
      <li><a class="forma-side-nav__link" href="#sidenav-folded-activity">Activity</a></li>
      <li>
        <details class="forma-side-nav__nested">
          <summary>Settings</summary>
          <ul class="forma-side-nav__list">
            <li><a class="forma-side-nav__link" href="#sidenav-folded-access">Access</a></li>
            <li><a class="forma-side-nav__link" href="#sidenav-folded-billing" aria-current="page">Billing</a></li>
          </ul>
        </details>
      </li>
    </ul>
  </nav>
</forma-side-nav>`
    },
    {
      id: "phone",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Long names on a phone",
      description: "Long destination names wrap. The count moves to its own line when there is no room beside the name.",
      html: `<forma-side-nav class="forma-component-tag">
  <nav class="forma-side-nav" aria-label="Laboratory">
    <div class="forma-side-nav__group">
      <h3 class="forma-side-nav__label" id="sidenav-phone-results">Results</h3>
      <ul class="forma-side-nav__list" aria-labelledby="sidenav-phone-results">
        <li><a class="forma-side-nav__link" href="#sidenav-phone-review" aria-current="page">Results waiting for a clinician's review <span class="forma-side-nav__meta">1,204</span></a></li>
        <li><a class="forma-side-nav__link" href="#sidenav-phone-archive">Archive</a></li>
      </ul>
    </div>
  </nav>
</forma-side-nav>`,
      mobile: { notes: ["Rows stay at least 44px tall and take the full width.", "Names wrap at word boundaries; nothing scrolls sideways."], height: 260 }
    }
  ],
  api: {
    attributes: [
      { name: "aria-label", description: "Names the navigation landmark, so it can be told from others on the page." },
      { name: "aria-current", description: "On the current destination: `page` for a link, `true` for a view changed in place." },
      { name: "aria-labelledby", description: "Ties a group's list to its label." },
      { name: "open", description: "On `details`: the level is unfolded. Set it on the level that holds the current page." }
    ],
    hooks: {
      "aria-current": "Marks the current destination, and the folded level that holds it.",
      "open": "On a nested level: unfolded.",
      "forma-side-nav__group": "One labelled group of destinations.",
      "forma-side-nav__label": "The group's name. Choose the heading level that fits the page.",
      "forma-side-nav__list": "A list of destinations, at any level.",
      "forma-side-nav__link": "A destination: a link, or a button for a view changed in place.",
      "forma-side-nav__meta": "A short trailing value, such as a count.",
      "forma-side-nav__unavailable": "A destination that cannot be reached yet, as text.",
      "forma-side-nav__nested": "A native `details` holding a further list.",
      "--forma-side-nav-indent": "Inline padding of a row, and the indent of each nested level."
    },
    keyboard: [
      { keys: "Tab", action: "Moves through destinations and level toggles in reading order." },
      { keys: "Enter", action: "Follows a link, presses a button, or folds and unfolds a level." },
      { keys: "Space", action: "Presses a button, or folds and unfolds a level." }
    ],
    events: [],
    form: ""
  },
  states: [
    { name: "Current", how: "`aria-current` on the destination", description: "A bar at the row's start, heavier text and a ground." },
    { name: "Current, folded", how: "the current destination is inside a closed level", description: "The level's own row carries the bar and the weight." },
    { name: "Unavailable", how: "`forma-side-nav__unavailable` on a span", description: "Text only. It takes no focus." }
  ],
  accessibility: {
    forma: [
      "The current mark does not rely on color, and forced colors keeps the bar.",
      "Rows are at least 44px tall.",
      "Structure is native lists and `details`; there are no tree or menu roles to keep in step."
    ],
    consumer: [
      "Give the `nav` a name, and set `aria-current` on exactly one destination.",
      "Open the level that holds the current page unless the person folded it.",
      "Put a word such as \"unread\" in the row when a bare count would not explain itself."
    ]
  },
  responsive: [
    "Fills its container and has no breakpoint of its own. The shell around it decides whether it sits beside or above the content.",
    "Long names wrap; a trailing value moves to the next line when it does not fit."
  ],
  motion: ["Nothing animates."],
  guidance: {
    do: ["Keep group labels short, and order groups by how often they are used.", "Say why a destination is unavailable, in the row."],
    avoid: ["More than one nested level.", "A link that goes nowhere for a destination that is not built."]
  },
  related: [
    { slug: "navigation-shell", note: "Places navigation beside the content and folds it at narrow widths." },
    { slug: "workspace-shell", note: "Adds an inspector region to the same arrangement." },
    { slug: "tabs", note: "Switches between panels of one view rather than places in the application." }
  ]
};
