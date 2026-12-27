export default {
  name: "Application shell",
  category: "workspaces",
  behavior: "Application content",
  summary: "The page frame of an application: header, alerts, navigation, main, contextual rail and footer as real landmarks on one grid, without owning routing.",
  owns: ["forma-app-shell"],
  purpose: {
    description: "The application shell is the outermost frame of an application page. It places up to six regions on one named grid: a header across the top, a place for page-level alerts under it, a navigation column, the main region, a contextual rail and a footer. Each region is a real landmark (`header`, a labelled `section`, `nav`, `main`, `aside`, `footer`), so the structure is announced, not only drawn, and the source order is the reading and focus order at every width. Regions that are left out take no space. Transient overlays, native `dialog` and `popover`, render in the browser's top layer above every region, so the shell keeps no stacking order of its own. Forma owns the placement and the narrow-screen stacking; routing, which destination is current, what the rail shows and when alerts appear belong to the application.",
    useWhen: [
      "Framing every page of an application with the same header, navigation and footer.",
      "A page needs a contextual rail, such as details of the selected record, beside the main content on wide screens.",
      "The application needs one stable, announced place for page-level messages such as a lost connection or a maintenance notice."
    ],
    avoidWhen: [
      "A task screen inside the main region needs its own navigation, work area and inspector: put a [[workspace-shell]] in the main region.",
      "Only navigation and content are needed, with a disclosure menu on phones: use [[navigation-shell]].",
      "The page is marketing or documentation: use [[marketing-shell]] or [[documentation-layout]]."
    ],
    characteristics: [
      "At 64rem and wider: navigation, main and rail side by side. From 48 to 64rem the rail moves under the main region. Below 48rem every region is full width, in source order.",
      "As the page's outermost element (the `body`, or a direct child of it) the shell is at least the viewport's height, so a short page keeps its footer at the bottom; nested elsewhere it is as tall as its content.",
      "The main region and the rail set `min-inline-size: 0`, so wide content wraps or scrolls inside them instead of widening the page.",
      "Navigation links are at least 44px tall, and the current destination has a thick start edge and bold text, not only a colour."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["placeholder-navigation"] },
  examples: [
    {
      id: "application-controls",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Page-wide controls at the end of the header",
      description: "The product name starts the bar and the account controls end it. On a phone the controls take the next line, still at the end. `data-forma-fill` gives the shell the height of the window, as an application that renders into its own root element needs.",
      html: `<forma-app-shell class="forma-component-tag">
  <div class="forma-app-shell" data-forma-fill="viewport">
    <header class="forma-app-shell__header">
      <p><strong>Northwind Support</strong></p>
      <div class="forma-app-shell__header-end">
        <a class="forma-button" href="#app-shell-application-controls-help">Help</a>
        <a class="forma-button" href="#app-shell-application-controls-account">Marcus Okafor</a>
      </div>
    </header>
    <section class="forma-app-shell__main" aria-labelledby="app-shell-application-controls-title">
      <h2 id="app-shell-application-controls-title">Cases</h2>
      <p>Twelve open cases are assigned to you.</p>
    </section>
  </div>
</forma-app-shell>`
    },
    {
      id: "alert-present",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "A page-level alert in the alerts region",
      description: "The application has inserted a connection alert into the alerts region, which takes space only while it has content. The main region is shown as a labelled section here, because this page already has a main landmark; in an application it is the page's `main`.",
      html: `<forma-app-shell class="forma-component-tag">
  <div class="forma-app-shell">
    <header class="forma-app-shell__header">
      <p><strong>Northwind Support</strong></p>
      <p role="status">Offline: changes are kept on this device</p>
    </header>
    <section class="forma-app-shell__alerts" aria-label="Notifications" aria-live="polite">
      <div class="forma-alert" data-tone="attention">
        <div class="forma-alert__icon" aria-hidden="true">!</div>
        <div>
          <h2 class="forma-alert__title">Connection lost</h2>
          <p>Changes since 14:05 have not reached the server. They will be sent when the connection returns.</p>
        </div>
      </div>
    </section>
    <nav class="forma-app-shell__nav" aria-label="Support sections">
      <ul>
        <li><a href="#app-shell-alert-present-main" aria-current="page">Cases</a></li>
        <li><a href="#app-shell-alert-present-reports">Reports</a></li>
      </ul>
    </nav>
    <section class="forma-app-shell__main" id="app-shell-alert-present-main" aria-labelledby="app-shell-alert-present-title">
      <h2 id="app-shell-alert-present-title">Cases</h2>
      <p>Twelve open cases are assigned to you.</p>
    </section>
    <footer class="forma-app-shell__footer">
      <p>Signed in as Marcus Okafor</p>
    </footer>
  </div>
</forma-app-shell>`
    },
    {
      id: "without-rail",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Navigation and main only",
      description: "A settings page with no contextual rail. The rail is simply left out and its column takes no space; the alerts region is present but empty, ready for a message.",
      html: `<forma-app-shell class="forma-component-tag">
  <div class="forma-app-shell">
    <header class="forma-app-shell__header">
      <p><strong>Northwind Support</strong></p>
    </header>
    <section class="forma-app-shell__alerts" aria-label="Notifications" aria-live="polite"></section>
    <nav class="forma-app-shell__nav" aria-label="Settings sections">
      <ul>
        <li><a href="#app-shell-without-rail-main">Profile</a></li>
        <li><a href="#app-shell-without-rail-main" aria-current="page">Notifications</a></li>
        <li><a href="#app-shell-without-rail-security">Security and sign-in</a></li>
      </ul>
    </nav>
    <section class="forma-app-shell__main" id="app-shell-without-rail-main" aria-labelledby="app-shell-without-rail-title">
      <h2 id="app-shell-without-rail-title">Notifications</h2>
      <p>Choose which events send you an email.</p>
    </section>
    <footer class="forma-app-shell__footer">
      <p>Version 4.2</p>
    </footer>
  </div>
</forma-app-shell>`
    },
    {
      id: "wide-content",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Wide content in the main region",
      description: "A wide table in the main region scrolls inside its own labelled region; the shell's columns and the page never widen. The rail holds details of the selected record.",
      html: `<forma-app-shell class="forma-component-tag">
  <div class="forma-app-shell">
    <header class="forma-app-shell__header">
      <p><strong>Fleet operations</strong></p>
    </header>
    <nav class="forma-app-shell__nav" aria-label="Fleet sections">
      <ul>
        <li><a href="#app-shell-wide-content-main" aria-current="page">Vehicles</a></li>
        <li><a href="#app-shell-wide-content-routes">Routes</a></li>
      </ul>
    </nav>
    <section class="forma-app-shell__main" id="app-shell-wide-content-main" aria-labelledby="app-shell-wide-content-title">
      <h2 id="app-shell-wide-content-title">Vehicles</h2>
      <div class="forma-table-region" role="region" aria-labelledby="app-shell-wide-content-caption" tabindex="0">
        <table class="forma-table">
          <caption id="app-shell-wide-content-caption">Vehicles due for service</caption>
          <thead><tr><th scope="col">Registration</th><th scope="col">Depot</th><th scope="col">Last service</th><th scope="col">Odometer (km)</th><th scope="col">Assigned driver</th></tr></thead>
          <tbody>
            <tr><th scope="row">KX71 ABC</th><td>Bristol North</td><td>2026-06-14</td><td data-forma-align="end">48,210</td><td>Priya Raman</td></tr>
            <tr><th scope="row">LM22 DEF</th><td>Cardiff Docks</td><td>2026-05-02</td><td data-forma-align="end">61,904</td><td>Marcus Okafor</td></tr>
          </tbody>
        </table>
      </div>
    </section>
    <aside class="forma-app-shell__rail" aria-label="Selected vehicle">
      <h2>KX71 ABC</h2>
      <p>Service due in 9 days.</p>
    </aside>
  </div>
</forma-app-shell>`
    },
    {
      id: "phone-shell",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Phone layout",
      description: "Every region at phone width, stacked in source order: header, alerts, navigation, main, rail and footer.",
      mobile: {
        height: 640,
        notes: [
          "Below 48rem every region is full width and stacked in source order, which is also the reading and focus order.",
          "Navigation links flow into a wrapping row and stay at least 44px tall; for many destinations, put a native `details` disclosure in the navigation region, as [[navigation-shell]] does.",
          "The rail follows the main content, so the main task comes first on a small screen.",
          "Nothing scrolls sideways at 320px; wide content scrolls inside its own region.",
          "Orientation changes only the widths; from 48rem the navigation returns to a side column."
        ]
      },
      html: `<forma-app-shell class="forma-component-tag">
  <div class="forma-app-shell">
    <a class="forma-skip-link" href="#app-shell-phone-shell-main">Skip to main content</a>
    <header class="forma-app-shell__header">
      <p><strong>Northwind Support</strong></p>
      <p role="status">All changes saved</p>
    </header>
    <section class="forma-app-shell__alerts" aria-label="Notifications" aria-live="polite"></section>
    <nav class="forma-app-shell__nav" aria-label="Support sections">
      <ul>
        <li><a href="#app-shell-phone-shell-main" aria-current="page">Cases</a></li>
        <li><a href="#app-shell-phone-shell-reports">Reports</a></li>
        <li><a href="#app-shell-phone-shell-settings">Settings</a></li>
      </ul>
    </nav>
    <section class="forma-app-shell__main" id="app-shell-phone-shell-main" aria-labelledby="app-shell-phone-shell-title">
      <h2 id="app-shell-phone-shell-title">Case 4821: Refund for a duplicated annual subscription charge</h2>
      <p>The customer was charged twice on 1 December.</p>
    </section>
    <aside class="forma-app-shell__rail" aria-label="Customer">
      <h2>Customer</h2>
      <p>regulatory.affairs.international@example-pharmaceuticals.example</p>
    </aside>
    <footer class="forma-app-shell__footer">
      <p>Signed in as Marcus Okafor</p>
    </footer>
  </div>
</forma-app-shell>`
    }
  ],
  api: {
    attributes: [
      { name: "data-forma-fill", on: ".forma-app-shell", values: "viewport", default: "absent", description: "At least one viewport tall. Only needed when the shell is inside another element that fills the page." },
      { name: "aria-label", on: "nav, aside, section.forma-app-shell__alerts", values: "string", default: "—", description: "Names each landmark so a page with several navigation or complementary regions can tell them apart." },
      { name: "aria-live", on: "section.forma-app-shell__alerts", values: "polite", default: "—", description: "Announces a message the application inserts. The region exists from page load, so it is registered before anything is inserted. An urgent message carries `role=\"alert\"` itself." },
      { name: "aria-current", on: ".forma-app-shell__nav a", values: "page", default: "absent", description: "Marks the current destination; the application sets it." },
      { name: "tabindex", on: "main.forma-app-shell__main", values: "-1", default: "absent", description: "Lets the skip link move focus to the main region in every browser." },
      { name: "href", on: "a.forma-skip-link", values: "#id of the main region", default: "—", description: "The skip link's target." }
    ],
    hooks: {
      "forma-app-shell__header-end": "Inside the header: controls at the end of the bar. They wrap as one group.",
      "data-forma-fill": "`viewport` makes the shell at least as tall as the viewport when it is not the `body` or its direct child, for example inside the root element an application renders into.",
      "forma-app-shell": "The page grid with named areas header, alerts, nav, main, rail and footer.",
      "forma-app-shell__header": "The header across the top: a wrapping flex row with a bottom border.",
      "forma-app-shell__alerts": "The alerts region under the header: a grid of messages, with no padding while it is empty.",
      "forma-app-shell__nav": "The navigation column with an end border; lists inside it stack, and links are 44px tall.",
      "forma-app-shell__main": "The main region: takes the remaining width and never widens the page.",
      "forma-app-shell__rail": "The contextual rail at the end; below 64rem it moves under the main region.",
      "forma-app-shell__footer": "The footer across the bottom, in secondary text.",
      "--forma-app-shell-nav-size": "Width of the navigation column at 48rem and wider (13rem).",
      "--forma-app-shell-rail-size": "Width of the rail at 64rem and wider (17rem).",
      "--forma-app-shell-space": "Padding inside every region (the spacing-4 token).",
      "--forma-app-shell-min-block-size": "Minimum height of the shell: the viewport height when the shell is the `body` or a direct child of it, otherwise its content."
    },
    keyboard: [
      { keys: "Tab", action: "Moves through the skip link, the header, the navigation, the main region, the rail and the footer in source order." },
      { keys: "Enter", action: "On the skip link, moves focus to the main region." }
    ],
    events: [],
    form: "The shell does not take part in forms."
  },
  states: [
    { name: "Wide", how: "viewport 64rem and wider", description: "Navigation, main and rail side by side." },
    { name: "Medium", how: "viewport from 48 to 64rem", description: "The rail moves under the main region." },
    { name: "Narrow", how: "viewport below 48rem", description: "Every region full width in source order." },
    { name: "Alert shown", how: "a child inside .forma-app-shell__alerts", description: "The alerts region gains padding and shows the message." },
    { name: "Current destination", how: "aria-current=\"page\" on a navigation link", description: "Thick start edge and bold text." }
  ],
  accessibility: {
    forma: [
      "Uses real landmarks for every region, and never reorders them visually, so reading and focus order match what is seen.",
      "Keeps navigation links at least 44px tall and marks the current one with an edge and weight as well as colour.",
      "Draws region borders with a token that meets 3:1, and with a system colour in forced-colors mode.",
      "Leaves overlays to the top layer, so a modal dialog covers every region without a z-index contest."
    ],
    consumer: [
      "Name every `nav`, `aside` and the alerts region, and use exactly one `main` per page.",
      "Provide a skip link to the main region as the first focusable element.",
      "Insert page-level messages into the existing alerts region rather than creating a new live region.",
      "Set `aria-current=\"page\"` on the current destination as the route changes, and move focus sensibly after client-side navigation."
    ]
  },
  responsive: [
    "Viewport breakpoints at 64rem (rail moves under main) and 48rem (single column), from the breakpoint tokens.",
    "Absent regions take no space at any width.",
    "The main region and rail never widen the page; wide content scrolls inside its own region."
  ],
  motion: [
    "No animation: regions change place instantly when the viewport crosses a breakpoint, and nothing moves when an alert appears."
  ],
  guidance: {
    do: [
      "Keep the header short: the product name, the account and a few global actions.",
      "Put information about the current selection in the rail, and leave the rail out when there is none."
    ],
    avoid: [
      "Nesting one application shell inside another; use a [[workspace-shell]] inside the main region.",
      "Making the main region a separate scrolling box; the page scrolls, so browser find, zoom and assistive technology work normally."
    ]
  },
  related: [
    { slug: "workspace-shell", note: "Regions of one task screen, placed inside the main region." },
    { slug: "navigation-shell", note: "Navigation and content with a compact disclosure on phones." },
    { slug: "skip-link", note: "The first link in the shell, to the main region." },
    { slug: "alert", note: "The message to place in the alerts region." }
  ]
};
