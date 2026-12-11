export default {
  name: "Site header",
  category: "site",
  behavior: "Site content",
  summary: "Identity and primary navigation that wraps by default, or collapses behind a native disclosure on narrow headers when the site opts in; 44px targets and a non-color current-page rule.",
  owns: ["forma-site-header", "forma-site-nav"],
  purpose: {
    description: "The site header is the banner row of a marketing site: a brand link (decorative mark plus a visible name), an optional tagline, and a native `nav` list of primary destinations. Links are ordinary anchors, so routing and current-page state belong to the site. Forma supplies the wrapping layout, 44px targets, the current-page under-rule driven by `aria-current`, a single emphasized action link, and the sticky behavior where it is safe. An opt-in editorial masthead recomposes the same markup into an identity band above a navigation band, with an optional utility region and brand-settable name treatment. An opt-in collapsible navigation puts the list in a native `details` disclosure that collapses below a 48rem header width, so a phone masthead is one row.",
    useWhen: [
      "A marketing, product or documentation page inside [[marketing-shell]] needs identity and a small set of primary destinations.",
      "One destination is the site's main conversion (Get started, Get in touch) and should read as an action.",
      "The current page or section must be visible without relying on color."
    ],
    avoidWhen: [
      "An application needs persistent, collapsible or compact navigation: use [[navigation-shell]] or [[sidebar]].",
      "The site has more than about seven primary destinations. Even collapsed, a long panel is hard to scan: move secondary destinations to the page or [[site-footer]].",
      "Showing in-page section links for a long article: use the outline region of [[documentation-layout]]."
    ],
    characteristics: [
      "Compact is the default. `data-forma-variant=\"editorial\"` on the header opts into a masthead: an identity band above a navigation band, divided by a fine rule. It is never sticky, and a header without the attribute renders exactly as before.",
      "An optional `forma-site-header__utility` region holds a few native links or buttons at the end of the identity band; absent, it reserves no space.",
      "A brand sets the masthead name's family, size, weight, tracking, case and color through `--forma-site-header-name-*` custom properties, never by restyling the classes.",
      "By default navigation wraps onto more lines instead of collapsing into a hidden menu. `data-forma-nav=\"disclosure\"` on the header opts into a collapsible navigation built on a native `details`: below a 48rem header width a Menu toggle ends the identity row and the list opens below it, pushing the page down; from 48rem the toggle is hidden and the list always shown. There is no script in either mode.",
      "The brand name never hides; the decorative mark is `aria-hidden`, so the name is the link's accessible name.",
      "The tagline is supplementary and yields below a 56rem header width to keep navigation to two lines.",
      "Hover and current state use an under-rule; the action link uses the tone's action colors and a border in forced colors."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["placeholder-navigation"] },
  examples: [
    {
      id: "editorial-masthead",
      title: "Editorial masthead with a utility region",
      description: "A publication opts into `data-forma-variant=\"editorial\"`. The name and tagline form the identity band, Search and Subscribe sit at its end in the utility region, and the primary navigation runs below a fine rule, aligned to the start. The masthead scrolls away at every width.",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      mobile: {
        height: 330,
        notes: [
          "Below a 40rem header width the bands stack in source order: identity, then the utility region (start-aligned, wrapping), then the navigation.",
          "The navigation wraps onto more lines; no destination moves behind a menu button.",
          "The utility buttons and every link keep at least a 44px target; the page never scrolls sideways at 320px.",
          "The editorial masthead is never sticky, so it never takes reading space away on a phone."
        ]
      },
      html: `<forma-site-header class="forma-component-tag">
  <div class="forma-site">
    <header class="forma-site-header" data-forma-variant="editorial">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#site-header-editorial-masthead-home"><span class="forma-site-header__name">The Meridian Review</span></a>
          <p class="forma-site-header__tagline">Ideas, places and perspectives</p>
        </div>
        <div class="forma-site-header__utility">
          <a class="forma-button" href="#site-header-editorial-masthead-home">Search</a>
          <a class="forma-button" data-forma-variant="primary" href="#site-header-editorial-masthead-home">Subscribe</a>
        </div>
        <nav class="forma-site-nav" aria-label="Meridian Review">
          <ul class="forma-site-nav__list">
            <li><a class="forma-site-nav__link" id="site-header-editorial-masthead-home" href="#site-header-editorial-masthead-home" aria-current="page">Current issue</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-editorial-masthead-home">Essays</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-editorial-masthead-home">Places</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-editorial-masthead-home">Archive</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-editorial-masthead-home">About</a></li>
          </ul>
        </nav>
      </div>
    </header>
  </div>
</forma-site-header>`
    },
    {
      id: "centered-wordmark",
      title: "Centered display wordmark",
      description: "`data-forma-align=\"center\"` centers the identity on the page axis and the navigation below it. The name becomes a tracked, uppercase display wordmark through the `--forma-site-header-name-*` custom properties, which a theme would normally set at `:root`; here they sit on the header. There is no utility region, so nothing is reserved at the end.",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      html: `<forma-site-header class="forma-component-tag">
  <div class="forma-site">
    <header class="forma-site-header" data-forma-variant="editorial" data-forma-align="center" style="--forma-site-header-name-family: var(--forma-type-family-display); --forma-site-header-name-size: var(--forma-type-size-h3); --forma-site-header-name-weight: var(--forma-type-weight-body); --forma-site-header-name-tracking: 0.16em; --forma-site-header-name-transform: uppercase;">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#site-header-centered-wordmark-home"><span class="forma-site-header__name">Northfield Atlas</span></a>
        </div>
        <nav class="forma-site-nav" aria-label="Northfield Atlas">
          <ul class="forma-site-nav__list">
            <li><a class="forma-site-nav__link" id="site-header-centered-wordmark-home" href="#site-header-centered-wordmark-home">Collections</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-centered-wordmark-home" aria-current="page">Exhibitions</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-centered-wordmark-home">Visit</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-centered-wordmark-home">Learn</a></li>
          </ul>
        </nav>
      </div>
    </header>
  </div>
</forma-site-header>`
    },
    {
      id: "current-section",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Harbor / Limen", expect: { url: "#site-header-current-section-home" } },
          { role: "link", name: "Overview", expect: { url: "#site-header-current-section-home" } },
          { role: "link", name: "Documentation", expect: { url: "#site-header-current-section-home" } },
          { role: "link", name: "Releases", expect: { url: "#site-header-current-section-home" } }
        ]
      },
      title: "Current section on a subpage",
      description: "On a documentation subpage the Documentation link is marked `aria-current=\"true\"` (the current section, not the exact page). It gets the same persistent under-rule as `aria-current=\"page\"`. No action link is used here, so no destination competes with the page content.",
      html: `<forma-site-header class="forma-component-tag">
  <div class="forma-site">
    <header class="forma-site-header">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#site-header-current-section-home"><span class="forma-site-header__mark" aria-hidden="true">LM</span><span class="forma-site-header__name">Harbor / Limen</span></a>
          <p class="forma-site-header__tagline">Behavior at the interface boundary</p>
        </div>
        <nav class="forma-site-nav" aria-label="Limen">
          <ul class="forma-site-nav__list">
            <li><a class="forma-site-nav__link" id="site-header-current-section-home" href="#site-header-current-section-home">Overview</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-current-section-home" aria-current="true">Documentation</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-current-section-home">Releases</a></li>
          </ul>
        </nav>
      </div>
    </header>
  </div>
</forma-site-header>`
    },
    {
      id: "long-brand-name",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Example Harbor / Tutoris Research Publications", expect: { url: "#site-header-long-brand-name-top" } },
          { role: "link", name: "Publications", expect: { url: "#site-header-long-brand-name-top" } },
          { role: "link", name: "Methods", expect: { url: "#site-header-long-brand-name-top" } },
          { role: "link", name: "Datasets", expect: { url: "#site-header-long-brand-name-top" } },
          { role: "link", name: "About", expect: { url: "#site-header-long-brand-name-top" } },
          { role: "link", name: "Subscribe", expect: { url: "#site-header-long-brand-name-top" } }
        ]
      },
      title: "Long brand name without tagline",
      description: "A long compound product name and no tagline. The name wraps inside the identity group rather than truncating, and the navigation drops below the identity when both no longer fit on one row.",
      html: `<forma-site-header class="forma-component-tag">
  <div class="forma-site">
    <header class="forma-site-header">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#site-header-long-brand-name-top"><span class="forma-site-header__mark" aria-hidden="true">TR</span><span class="forma-site-header__name">Example Harbor / Tutoris Research Publications</span></a>
        </div>
        <nav class="forma-site-nav" aria-label="Tutoris">
          <ul class="forma-site-nav__list">
            <li><a class="forma-site-nav__link" id="site-header-long-brand-name-top" href="#site-header-long-brand-name-top" aria-current="page">Publications</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-long-brand-name-top">Methods</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-long-brand-name-top">Datasets</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-long-brand-name-top">About</a></li>
            <li><a class="forma-site-nav__link" data-forma-variant="action" href="#site-header-long-brand-name-top">Subscribe</a></li>
          </ul>
        </nav>
      </div>
    </header>
  </div>
</forma-site-header>`
    },
    {
      id: "mobile-wrapping-nav",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Example Harbor", expect: { url: "#site-header-mobile-wrapping-nav-top" } },
          { role: "link", name: "Overview", expect: { url: "#site-header-mobile-wrapping-nav-top" } },
          { role: "link", name: "Research", expect: { url: "#site-header-mobile-wrapping-nav-top" } },
          { role: "link", name: "Products", expect: { url: "#site-header-mobile-wrapping-nav-top" } },
          { role: "link", name: "Writing", expect: { url: "#site-header-mobile-wrapping-nav-top" } },
          { role: "link", name: "Get in touch", expect: { url: "#site-header-mobile-wrapping-nav-top" } }
        ]
      },
      title: "Phone navigation wraps",
      description: "Five destinations at phone width. The tagline yields, the brand stays on its own row, and the links wrap into two right-aligned rows that each keep a 44px target.",
      mobile: {
        height: 260,
        notes: [
          "Below a 56rem header width the tagline is hidden (a container query on the header), keeping navigation to about two lines.",
          "The navigation list wraps and stays right-aligned; no destination is hidden behind a menu button.",
          "Each link, the action link and the brand are at least 44px tall; links are padded horizontally so short labels stay comfortable to tap.",
          "The header is not sticky below 48rem width or 36rem height, so it scrolls away instead of permanently consuming screen space in either orientation."
        ]
      },
      html: `<forma-site-header class="forma-component-tag">
  <div class="forma-site">
    <header class="forma-site-header">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#site-header-mobile-wrapping-nav-top"><span class="forma-site-header__mark" aria-hidden="true">EH</span><span class="forma-site-header__name">Example Harbor</span></a>
          <p class="forma-site-header__tagline">Evidence-driven engineering systems</p>
        </div>
        <nav class="forma-site-nav" aria-label="Example Harbor">
          <ul class="forma-site-nav__list">
            <li><a class="forma-site-nav__link" id="site-header-mobile-wrapping-nav-top" href="#site-header-mobile-wrapping-nav-top" aria-current="page">Overview</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-mobile-wrapping-nav-top">Research</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-mobile-wrapping-nav-top">Products</a></li>
            <li><a class="forma-site-nav__link" href="#site-header-mobile-wrapping-nav-top">Writing</a></li>
            <li><a class="forma-site-nav__link" data-forma-variant="action" href="#site-header-mobile-wrapping-nav-top">Get in touch</a></li>
          </ul>
        </nav>
      </div>
    </header>
  </div>
</forma-site-header>`
    },
    {
      id: "collapsible-navigation",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Collapsible navigation on a phone",
      description: "`data-forma-nav=\"disclosure\"` on the header and a native `details` around the list. Below a 48rem header width the masthead is a single row: identity, then a Menu toggle at its end. The disclosure is shown open here so the panel is visible; it pushes the page down rather than covering it.",
      mobile: {
        height: 360,
        notes: [
          "Closed, the masthead is one row about 69px tall: identity and the 44px Menu toggle.",
          "Open, the list spans the full header width below the row, one destination per row, each a 44px target; the current page keeps its under-rule.",
          "Tap, Enter or Space on the toggle opens and closes the list. Closed, the links leave the tab order; there is no script, so it works with scripting disabled.",
          "At a header width of 48rem or more the toggle is hidden and the links show as in the default header."
        ]
      },
      html: `<forma-site-header class="forma-component-tag">
  <div class="forma-site">
    <header class="forma-site-header" data-forma-nav="disclosure">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#site-header-collapsible-navigation-top"><span class="forma-site-header__mark" aria-hidden="true">EH</span><span class="forma-site-header__name">Example Harbor</span></a>
          <p class="forma-site-header__tagline">Evidence-driven engineering systems</p>
        </div>
        <nav class="forma-site-nav" aria-label="Example Harbor collapsible">
          <details class="forma-site-nav__disclosure" open>
            <summary class="forma-site-nav__toggle">Menu</summary>
            <ul class="forma-site-nav__list">
              <li><a class="forma-site-nav__link" id="site-header-collapsible-navigation-top" href="#site-header-collapsible-navigation-top" aria-current="page">Overview</a></li>
              <li><a class="forma-site-nav__link" href="#site-header-collapsible-navigation-top">Research</a></li>
              <li><a class="forma-site-nav__link" href="#site-header-collapsible-navigation-top">Products</a></li>
              <li><a class="forma-site-nav__link" href="#site-header-collapsible-navigation-top">Writing</a></li>
              <li><a class="forma-site-nav__link" data-forma-variant="action" href="#site-header-collapsible-navigation-top">Get in touch</a></li>
            </ul>
          </details>
        </nav>
      </div>
    </header>
  </div>
</forma-site-header>`
    },
    {
      id: "editorial-collapsible",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Editorial masthead with a collapsible menu",
      description: "The collapsible navigation combined with a centered editorial masthead and a utility region. Below a 48rem header width the identity, the utility controls and the Menu toggle share one start-aligned row; from 48rem the masthead returns to its centered identity band above the navigation band, with every link shown.",
      html: `<forma-site-header class="forma-component-tag">
  <div class="forma-site">
    <header class="forma-site-header" data-forma-variant="editorial" data-forma-align="center" data-forma-nav="disclosure">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#site-header-editorial-collapsible-home"><span class="forma-site-header__name">Northfield Atlas</span></a>
        </div>
        <div class="forma-site-header__utility">
          <a class="forma-button" href="#site-header-editorial-collapsible-home">Search</a>
        </div>
        <nav class="forma-site-nav" aria-label="Northfield Atlas collapsible">
          <details class="forma-site-nav__disclosure">
            <summary class="forma-site-nav__toggle">Menu</summary>
            <ul class="forma-site-nav__list">
              <li><a class="forma-site-nav__link" id="site-header-editorial-collapsible-home" href="#site-header-editorial-collapsible-home" aria-current="page">Collections</a></li>
              <li><a class="forma-site-nav__link" href="#site-header-editorial-collapsible-home">Exhibitions</a></li>
              <li><a class="forma-site-nav__link" href="#site-header-editorial-collapsible-home">Visit</a></li>
              <li><a class="forma-site-nav__link" href="#site-header-editorial-collapsible-home">Learn</a></li>
            </ul>
          </details>
        </nav>
      </div>
    </header>
  </div>
</forma-site-header>`
    }
  ],
  api: {
    attributes: [
      { name: "data-forma-variant", on: "header.forma-site-header", values: "editorial", default: "absent (compact)", description: "Opts into the editorial masthead: an identity band above a navigation band, divided by a fine rule. Never sticky; links stay visible and wrap." },
      { name: "data-forma-align", on: "header.forma-site-header[data-forma-variant=\"editorial\"]", values: "center", default: "absent (start)", description: "Centers the identity on the page axis and the navigation below it. Only meaningful on the editorial masthead." },
      { name: "style", on: "header.forma-site-header", values: "--forma-site-header-name-* declarations", default: "—", description: "Optional. Sets the masthead name treatment on one header; a theme normally sets the same properties at `:root`." },
      { name: "data-forma-nav", on: "header.forma-site-header", values: "disclosure", default: "absent (links always shown, wrapping)", description: "Opts into the collapsible navigation. Requires the list to sit in `details.forma-site-nav__disclosure` with a `summary.forma-site-nav__toggle` first. Below a 48rem header width the list collapses behind the toggle; from 48rem it is always shown. Works on the compact header and the editorial masthead." },
      { name: "open", on: "details.forma-site-nav__disclosure", values: "boolean", default: "absent (closed)", description: "Native disclosure state, owned by the browser. Omit it so the list starts collapsed on a phone; it has no effect from 48rem, where the list is always shown." },
      { name: "aria-label", on: "nav.forma-site-nav", values: "string", default: "—", description: "Names the navigation landmark. Use \"Primary\" and give any other nav on the page a different name." },
      { name: "aria-current", on: "a.forma-site-nav__link", values: "page | true", default: "absent", description: "`page` for the exact current page, `true` for the current section on a subpage. Mark only one link." },
      { name: "aria-hidden", on: "span.forma-site-header__mark", values: "true", default: "—", description: "Required. The mark is decorative; the visible name is the brand link's accessible name." },
      { name: "href", on: "a", values: "URL", default: "—", description: "Ordinary navigation links; the site owns routing." }
    ],
    hooks: {
      "forma-site-header": "Banner root. Draws the bottom rule and a translucent, blurred page background, and is the `forma-site-header` size container. Sticky at 48rem wide and 36rem tall or more.",
      "forma-site-header__inner": "Wrapping flex row, capped at the maximum layout width with fluid gutters, that places identity and navigation at opposite ends.",
      "forma-site-header__identity": "Groups the brand link and optional tagline; wraps internally.",
      "forma-site-header__brand": "Brand link with a 44px minimum height; underlines on hover.",
      "forma-site-header__mark": "Square decorative mark on the inverse surface. Always `aria-hidden=\"true\"`.",
      "forma-site-header__name": "Visible brand name. Wraps anywhere rather than truncating and never hides.",
      "forma-site-header__tagline": "Optional supplementary line in the mono label size. Hidden when the header is narrower than 56rem.",
      "forma-site-header__utility": "Optional region for a few native links or buttons (search, sign in, subscribe), placed after the identity in source order. On the editorial masthead it sits at the end of the identity band and keeps its controls on one line; below a 40rem header width it moves to its own wrapping row. Absent, it takes no space. Hidden in print.",
      "data-forma-align": "`center` on an editorial header: identity on the page axis (the utility region stays at the end, and never overlaps it), navigation centered. Default start.",
      "--forma-site-header-name-family": "Editorial masthead name font family. Set it to a family role such as `var(--forma-type-family-display)`. Default `var(--forma-type-family-body)`.",
      "--forma-site-header-name-size": "Editorial masthead name size, for a display wordmark use a type role such as `var(--forma-type-size-h2)`. Default `1em` (unchanged).",
      "--forma-site-header-name-weight": "Editorial masthead name weight, a weight role. Default `var(--forma-type-weight-strong)`.",
      "--forma-site-header-name-tracking": "Editorial masthead name letter-spacing: a tracking role or an `em` length. Default `var(--forma-type-tracking-body)`.",
      "--forma-site-header-name-transform": "Editorial masthead name case: `none`, `uppercase`, `lowercase` or `capitalize`. Default `none`.",
      "--forma-site-header-name-color": "Editorial masthead name color, a color role whose contrast against the page surface the theme has validated (for example `var(--forma-color-accent-primary)`). Default `var(--forma-tone-text)`.",
      "forma-site-nav": "The navigation landmark element. With the collapsible navigation it keeps the landmark and its label and holds the disclosure.",
      "forma-site-nav__disclosure": "The native `details` that holds the list when the header carries `data-forma-nav=\"disclosure\"`. Below a 48rem header width it spans the header row as a subgrid, so the open list takes the full header width below the row; from 48rem its content is forced visible (`::details-content`) whatever its open state.",
      "forma-site-nav__toggle": "The `summary`: a visible label such as Menu, a 44px bordered target at the end of the identity row with a decorative chevron that turns when open. An `aria-hidden` icon inside it is sized to the text. Hidden from a 48rem header width when the browser supports `::details-content`; shown at every width when it does not.",
      "open": "Native state of `details.forma-site-nav__disclosure`, set by the browser. Below a 48rem header width it shows the list and turns the toggle's chevron up; from 48rem the list is shown either way.",
      "data-forma-nav": "`disclosure` on the header opts into the collapsible navigation. Without it a `details` in the nav gets no Forma styling.",
      "forma-site-nav__list": "Unstyled list that wraps its links and aligns them to the inline end.",
      "forma-site-nav__link": "Navigation link: 44px minimum height, no underline, and a transparent bottom rule that shows on hover and when current.",
      "aria-current": "`page` or `true` on a navigation link draws a persistent strong under-rule (Highlight in forced colors).",
      "data-forma-variant": "`editorial` on the header opts into the two-band masthead (never sticky; anchors and documentation rails need no header clearance). `action` on at most one navigation link renders it with the tone's action background and text colors, as the site's main conversion."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves through the brand link and navigation links in source order." },
      { keys: "Enter", action: "Follows the focused link (native link behavior)." },
      { keys: "Enter / Space", action: "On the collapsible navigation's toggle: opens or closes the list (native `summary` behavior). Closed, the links are not in the tab order; open, they follow the toggle." }
    ],
    events: []
  },
  states: [
    { name: "Default", how: "no attributes", description: "Link text in the tone's text color with a transparent under-rule." },
    { name: "Hover", how: ":hover", description: "The under-rule turns the accent color; the brand link underlines; the action link shifts to the action hover background." },
    { name: "Current", how: "aria-current=\"page\" or \"true\"", description: "A persistent strong under-rule marks the current destination." },
    { name: "Focus", how: ":focus-visible", description: "The shell's outline and halo ring surround the focused link." },
    { name: "Action", how: "data-forma-variant=\"action\"", description: "Filled link that reads as the primary conversion; bordered in forced colors." },
    { name: "Sticky", how: "@media (width >= 48rem) and (min-height: 36rem)", description: "The compact header sticks to the top of the viewport; anchor targets get scroll padding below it. The editorial masthead never sticks." },
    { name: "Editorial", how: "data-forma-variant=\"editorial\" on the header", description: "Identity band above a navigation band divided by a fine rule; optional utility region; `data-forma-align=\"center\"` centers identity and navigation." },
    { name: "Collapsed", how: "data-forma-nav=\"disclosure\", header < 48rem, details closed", description: "One row: identity, optional utility region, Menu toggle. The links are hidden and out of the tab order." },
    { name: "Expanded", how: "data-forma-nav=\"disclosure\", header < 48rem, details[open]", description: "The list opens below the row at full header width, one destination per row, pushing the page down. The chevron points up." },
    { name: "Always shown", how: "data-forma-nav=\"disclosure\", header >= 48rem", description: "The toggle is hidden and the links lay out as in a header without the attribute, compact or editorial." }
  ],
  accessibility: {
    forma: [
      "Keeps navigation as a native `nav` with a list of anchors; by default nothing is hidden at narrow widths.",
      "The collapsible navigation uses a native `details`/`summary`: the browser exposes the toggle's expanded state, handles Enter and Space, and keeps it working with scripting disabled. The nav landmark and its label stay outside the disclosure, so the landmark is always present.",
      "The open list is in flow below the row (no overlay), so it cannot obscure focused content; the toggle is a 44px target with the shell's focus ring and a border that stays visible in forced colors.",
      "Provides 44px minimum targets on the brand and every navigation link.",
      "Marks the current destination with a persistent rule in addition to `aria-current`, and uses Highlight for it in forced colors.",
      "Disables sticky positioning on short or narrow viewports so the header cannot obscure focused content (WCAG 2.4.11).",
      "Keeps the brand name visible and readable at every width.",
      "The editorial masthead keeps source order (identity, utility region, navigation) for reading and tabbing; the grid places the bands without reordering, and it never sticks, so it cannot obscure focus."
    ],
    consumer: [
      "Set `aria-current` on exactly one link and keep it accurate for the rendered page.",
      "Mark the decorative mark `aria-hidden=\"true\"` and give the brand link a meaningful visible name.",
      "Label the primary navigation and give other navigation landmarks distinct labels.",
      "Use `data-forma-variant=\"action\"` on at most one link.",
      "Put only native links or buttons in the utility region, each with a visible name; it is not a landmark, so do not hide navigation there.",
      "When a theme sets `--forma-site-header-name-color`, use a color role whose contrast against the page surface it has validated, in light and dark.",
      "Give the collapsible navigation's toggle a short visible label (Menu, or the site's word for it); an icon inside it must be `aria-hidden`. Keep the identity row short enough to fit with the toggle at 320px: the identity yields first and a select in the utility region narrows."
    ]
  },
  responsive: [
    "The inner row is a wrapping flex container: navigation moves below the identity when both do not fit.",
    "The navigation list wraps onto additional lines and stays aligned to the inline end.",
    "A container query hides the tagline below a 56rem header width; the brand name wraps with `overflow-wrap: anywhere` and never hides.",
    "Sticky positioning applies only at `width >= 48rem` and `min-height: 36rem`, and never to the editorial masthead.",
    "Editorial masthead: at a header width of 40rem or more the utility region shares the identity band; below it identity, utility and navigation stack in source order. The name wraps rather than pushing the utility region off the row.",
    "Collapsible navigation (opt-in): below a 48rem header width the header is a grid with one row (identity, utility, toggle) above the panel, for both the compact and the editorial header; the centered editorial identity is start-aligned on that row. From 48rem the header lays out exactly as without the attribute. In browsers without `::details-content` the toggle stays at every width."
  ],
  motion: [
    "No animation: hover and current states change the under-rule and colors instantly.",
    "Reduced-motion users see the same result, because the shell removes all transitions inside `.forma-site`."
  ],
  guidance: {
    do: [
      "Keep primary navigation to a handful of destinations with short, specific labels.",
      "Reserve the action variant for the one conversion most visitors should take.",
      "Choose the editorial masthead for publications and discovery-oriented sites; keep the compact header for product sites.",
      "Express a wordmark through the `--forma-site-header-name-*` properties in the theme."
    ],
    avoid: [
      "Replacing the wrapping list with a script-driven hamburger menu: use `data-forma-nav=\"disclosure\"` when a phone masthead must be one row.",
      "Using [[menu]] (a popover of actions) for site navigation: it is for commands, not destinations.",
      "Removing the brand name and relying on the mark alone.",
      "Signalling the current page with color only.",
      "Restyling `.forma-site-header__name` or the bands in local CSS instead of setting the custom properties.",
      "Leaving an empty utility region in the markup: omit it."
    ]
  },
  related: [
    { slug: "marketing-shell", note: "The frame that places this header before main." },
    { slug: "site-footer", note: "Holds secondary destinations such as privacy and source links." },
    { slug: "navigation-shell", note: "Application navigation with persistent and compact modes." },
    { slug: "disclosure", note: "The native details behavior the collapsible navigation is built on." },
    { slug: "skip-link", note: "Lets keyboard users bypass the header." }
  ]
};
