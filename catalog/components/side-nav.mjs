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
      id: "details-fold",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Folded without a script",
      description: "The same behavior from native `details`. In a shell of 48rem or wider the navigation shows even when the details are closed. A browser that cannot do that keeps the summary, so the navigation stays reachable.",
      html: `<forma-side-nav class="forma-component-tag">
  <div class="forma-app-shell">
    <aside class="forma-app-shell__nav" aria-label="Guide navigation">
      <details class="forma-side-nav__fold">
        <summary>Browse guides</summary>
        <nav class="forma-side-nav" aria-label="Guides">
          <ul class="forma-side-nav__list">
            <li><a class="forma-side-nav__link" href="#side-nav-details-fold-start" aria-current="page">Getting started</a></li>
            <li><a class="forma-side-nav__link" href="#side-nav-details-fold-import">Importing records</a></li>
          </ul>
        </nav>
      </details>
    </aside>
    <section class="forma-app-shell__main" id="side-nav-details-fold-start" aria-labelledby="side-nav-details-fold-title">
      <h2 id="side-nav-details-fold-title">Getting started</h2>
      <p>Add a person, then their first record.</p>
    </section>
  </div>
</forma-side-nav>`
    },
    {
      id: "application-fold",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Folded by the application",
      description: "In an application shell narrower than 48rem the button shows and folds the navigation. The application sets `aria-expanded`. In a wider shell the button is gone and the navigation always shows. Nothing here runs a script, so the button does not respond.",
      html: `<forma-side-nav class="forma-component-tag">
  <div class="forma-app-shell">
    <aside class="forma-app-shell__nav" aria-label="Record navigation">
      <button type="button" class="forma-side-nav__toggle" aria-expanded="false" aria-controls="side-nav-application-fold-sections">Browse sections</button>
      <nav class="forma-side-nav" id="side-nav-application-fold-sections" aria-label="Record sections">
        <ul class="forma-side-nav__list">
          <li><button type="button" class="forma-side-nav__link" aria-current="true">Overview</button></li>
          <li><button type="button" class="forma-side-nav__link">Symptoms <span class="forma-side-nav__meta">3</span></button></li>
        </ul>
      </nav>
    </aside>
    <section class="forma-app-shell__main" aria-labelledby="side-nav-application-fold-title">
      <h2 id="side-nav-application-fold-title">Overview</h2>
      <p>Three symptoms are recorded.</p>
    </section>
  </div>
</forma-side-nav>`
    },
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
      { name: "aria-expanded", description: "On the toggle: `false` folds the navigation in a narrow shell. The application owns it." },
      { name: "aria-controls", description: "On the toggle: the id of the `nav`." },
      { name: "aria-label", description: "Names the navigation landmark, so it can be told from others on the page." },
      { name: "aria-current", description: "On the current destination: `page` for a link, `true` for a view changed in place." },
      { name: "aria-labelledby", description: "Ties a group's list to its label." },
      { name: "open", description: "On `details`: the level is unfolded. Set it on the level that holds the current page." }
    ],
    hooks: {
      "forma-side-nav__toggle": "A `button` before the `nav`, in the same parent, that folds it in a shell narrower than 48rem. Not shown in a wider shell, or outside an [[app-shell]].",
      "forma-side-nav__fold": "A `details` around the `nav`: the same folding with no script.",
      "aria-expanded": "On the toggle. `false` folds the navigation while the shell is narrow. Absent or `true` shows it.",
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
    { name: "Folded", how: "`aria-expanded=\"false\"` on the toggle, or a closed fold, in a shell narrower than 48rem", description: "Only the control shows. A wider shell always shows the navigation." },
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
    "Fills its container. The shell around it decides whether it sits beside or above the content.",
    "With a toggle or a fold inside an [[app-shell]] it can fold while the shell is narrower than 48rem. The shell's own width counts, not the window's.",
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
