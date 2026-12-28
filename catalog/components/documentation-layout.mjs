export default {
  name: "Documentation layout",
  category: "site",
  behavior: "Site content",
  summary: "Documentation page: navigation rail, prose article, and optional outline; navigation wraps or folds in narrow containers.",
  owns: ["forma-doc"],
  purpose: {
    description: "The documentation layout arranges a documentation page inside the marketing shell's main region: `.forma-doc__nav` (section navigation), `.forma-doc__content` (the article, normally with `.forma-prose`) and an optional `.forma-doc__aside` (an \"On this page\" outline). Three regions with different roles cannot share one minimum size, so the grid regroups by the width of `.forma-site__main` using container queries: one column, then navigation beside the article with the outline after the article, then all three side by side. Source order never changes. Routing, the current page and outline generation belong to the site.",
    useWhen: [
      "A documentation or guide page needs section navigation and a readable article.",
      "Long articles benefit from an outline of their headings.",
      "The page is part of a site built on [[marketing-shell]] with `data-forma-layout=\"documentation\"`."
    ],
    avoidWhen: [
      "An application needs a navigation rail and a work area: use [[sidebar]], [[rail]] or [[workspace-shell]].",
      "A marketing page with sections and cards: compose [[hero]] and [[section-heading]] instead.",
      "Navigation has many nested levels that need expand and collapse behavior: that requires [[disclosure]] or application code, which this layout does not provide."
    ],
    characteristics: [
      "Needs an `.forma-site__main` ancestor, because that element is the `forma-main` container the layout queries; without it the layout stays one column.",
      "Navigation and outline lists are ruled rails with 44px link rows; the current page is marked by `aria-current` with a strong rule and bold text.",
      "Inside `.forma-doc__content` the `h1` is reduced to the `h2` size so the article title does not dominate the page.",
      "On wide, tall viewports the navigation and outline stick below the header and scroll independently when longer than the viewport. A shade at the edge shows that more links follow.",
      "A page with no outline has no third column: the article takes the room.",
      "Long navigation can fold on a phone: put `details` with `forma-doc__nav-fold` inside the nav. It needs no script."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["placeholder-navigation"] },
  examples: [
    {
      id: "article-without-outline",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Tokens", expect: { url: "#documentation-layout-article-without-outline-tokens" } },
          { role: "link", name: "Surface tones", expect: { url: "#documentation-layout-article-without-outline-tones" } },
          { role: "link", name: "Breakpoints", expect: { url: "#documentation-layout-article-without-outline-tokens" } }
        ]
      },
      title: "Article without an outline",
      description: "A short reference page with navigation and an article only. Without an aside, the article fills the remaining columns at every width. Examples use `h2` for the article title because the catalog page already has an `h1`.",
      html: `<forma-documentation-layout class="forma-component-tag">
  <div class="forma-site" data-forma-layout="documentation">
    <div class="forma-site__main">
      <div class="forma-doc">
        <nav class="forma-doc__nav" aria-label="Reference">
          <p class="forma-eyebrow forma-doc__heading">Reference</p>
          <ul><li><a href="#documentation-layout-article-without-outline-tokens">Tokens</a></li><li><a href="#documentation-layout-article-without-outline-tones" aria-current="page">Surface tones</a></li><li><a href="#documentation-layout-article-without-outline-tokens">Breakpoints</a></li></ul>
        </nav>
        <article class="forma-doc__content forma-prose" id="documentation-layout-article-without-outline-tones">
          <h2>Surface tones</h2>
          <p id="documentation-layout-article-without-outline-tokens">Set <code>data-forma-tone</code> to <code>surface</code>, <code>elevated</code> or <code>inverse</code> on a region. Text, links, labels and rules inside adapt automatically.</p>
        </article>
      </div>
    </div>
  </div>
</forma-documentation-layout>`
    },
    {
      id: "long-guide",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Install", expect: { url: "#documentation-layout-long-guide-article" } },
          { role: "link", name: "Upgrade", expect: { url: "#documentation-layout-long-guide-article" } },
          { role: "link", name: "Local CSS policy", expect: { url: "#documentation-layout-long-guide-article" } },
          { role: "link", name: "Deploy to GitHub Pages", expect: { url: "#documentation-layout-long-guide-article" } },
          { role: "link", name: "Test before deployment", expect: { url: "#documentation-layout-long-guide-article" } },
          { role: "link", name: "Read the release notes", expect: { url: "#documentation-layout-long-guide-notes" } },
          { role: "link", name: "Update the lock", expect: { url: "#documentation-layout-long-guide-lock" } },
          { role: "link", name: "Verify", expect: { url: "#documentation-layout-long-guide-verify" } }
        ]
      },
      title: "Long guide with outline",
      description: "A guide with several navigation groups and an outline of its headings. The outline follows the article in source order; it moves beside the article only when the main region is at least 72rem wide.",
      html: `<forma-documentation-layout class="forma-component-tag">
  <div class="forma-site" data-forma-layout="documentation">
    <div class="forma-site__main">
      <div class="forma-doc">
        <nav class="forma-doc__nav" aria-label="Guides">
          <p class="forma-eyebrow forma-doc__heading">Start</p>
          <ul><li><a href="#documentation-layout-long-guide-article">Install</a></li><li><a href="#documentation-layout-long-guide-article" aria-current="page">Upgrade</a></li></ul>
          <p class="forma-eyebrow forma-doc__heading">Operate</p>
          <ul><li><a href="#documentation-layout-long-guide-article">Local CSS policy</a></li><li><a href="#documentation-layout-long-guide-article">Deploy to GitHub Pages</a></li><li><a href="#documentation-layout-long-guide-article">Test before deployment</a></li></ul>
        </nav>
        <article class="forma-doc__content forma-prose" id="documentation-layout-long-guide-article">
          <h2>Upgrade Forma</h2>
          <p>Nothing upgrades automatically. Each upgrade is one reviewable change.</p>
          <h3 id="documentation-layout-long-guide-notes">Read the release notes</h3>
          <p>Read the notes for every version between yours and the target.</p>
          <h3 id="documentation-layout-long-guide-lock">Update the lock</h3>
          <p>Change the version in <code>forma.lock</code> and run the installer with <code>--update</code>.</p>
          <h3 id="documentation-layout-long-guide-verify">Verify</h3>
          <p>Run the site checks, then commit the lock with any markup changes.</p>
        </article>
        <nav class="forma-doc__aside" aria-label="On this page: Upgrade Forma">
          <p class="forma-eyebrow forma-doc__heading">On this page</p>
          <ul><li><a href="#documentation-layout-long-guide-notes">Read the release notes</a></li><li><a href="#documentation-layout-long-guide-lock">Update the lock</a></li><li><a href="#documentation-layout-long-guide-verify">Verify</a></li></ul>
        </nav>
      </div>
    </div>
  </div>
</forma-documentation-layout>`
    },
    {
      id: "folding-navigation",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Navigation that folds on a phone",
      description: "A long list of components folds above the article in a narrow layout, so the title stays on the first screen. From 48rem the navigation stands beside the article and always shows, even when the details are closed. A browser that cannot do that keeps the summary.",
      html: `<forma-documentation-layout class="forma-component-tag">
  <div class="forma-site" data-forma-layout="documentation">
    <div class="forma-site__main">
      <div class="forma-doc">
        <nav class="forma-doc__nav" aria-label="Components">
          <details class="forma-doc__nav-fold">
            <summary>Browse components</summary>
            <p class="forma-eyebrow forma-doc__heading">Page</p>
            <ul><li><a href="#documentation-layout-folding-navigation-article">Sheet</a></li><li><a href="#documentation-layout-folding-navigation-article" aria-current="page">Columns</a></li><li><a href="#documentation-layout-folding-navigation-article">Sidebar</a></li></ul>
            <p class="forma-eyebrow forma-doc__heading">Evidence</p>
            <ul><li><a href="#documentation-layout-folding-navigation-article">Table</a></li><li><a href="#documentation-layout-folding-navigation-article">Figure</a></li></ul>
          </details>
        </nav>
        <article class="forma-doc__content forma-prose" id="documentation-layout-folding-navigation-article">
          <h2>Columns</h2>
          <p>Two columns keep their order across a page break.</p>
        </article>
      </div>
    </div>
  </div>
</forma-documentation-layout>`
    },
    {
      id: "mobile-compact-nav",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Install", expect: { url: "#documentation-layout-mobile-compact-nav-article" } },
          { role: "link", name: "Configure", expect: { url: "#documentation-layout-mobile-compact-nav-article" } },
          { role: "link", name: "Upgrade", expect: { url: "#documentation-layout-mobile-compact-nav-article" } },
          { role: "link", name: "Deploy", expect: { url: "#documentation-layout-mobile-compact-nav-article" } },
          { role: "link", name: "Verify", expect: { url: "#documentation-layout-mobile-compact-nav-verify" } }
        ]
      },
      title: "Phone compact navigation",
      description: "At phone width the navigation becomes a short wrapping row above the article, and the outline follows the article.",
      mobile: {
        height: 560,
        notes: [
          "Below a 48rem main-region width the layout is one column in source order: navigation, article, outline.",
          "Below a 48rem layout width the navigation list wraps like a cluster with a bottom rule, and the current page is marked by a bottom rule instead of a side rule, so the article is not pushed below the fold.",
          "Every navigation and outline link keeps a 44px minimum row height for touch.",
          "Rails are not sticky below 64rem viewport width or 36rem height, so nothing overlays the article on phones in either orientation."
        ]
      },
      html: `<forma-documentation-layout class="forma-component-tag">
  <div class="forma-site" data-forma-layout="documentation">
    <div class="forma-site__main">
      <div class="forma-doc">
        <nav class="forma-doc__nav" aria-label="Documentation sections">
          <p class="forma-eyebrow forma-doc__heading">Guides</p>
          <ul><li><a href="#documentation-layout-mobile-compact-nav-article" aria-current="page">Install</a></li><li><a href="#documentation-layout-mobile-compact-nav-article">Configure</a></li><li><a href="#documentation-layout-mobile-compact-nav-article">Upgrade</a></li><li><a href="#documentation-layout-mobile-compact-nav-article">Deploy</a></li></ul>
        </nav>
        <article class="forma-doc__content forma-prose" id="documentation-layout-mobile-compact-nav-article">
          <h2>Install</h2>
          <p>Create <code>forma.lock</code>, then install the pinned assets with the release installer.</p>
          <h3 id="documentation-layout-mobile-compact-nav-verify">Verify</h3>
          <p>The installer fails when any file differs from its recorded checksum.</p>
        </article>
        <nav class="forma-doc__aside" aria-label="On this page: Install">
          <p class="forma-eyebrow forma-doc__heading">On this page</p>
          <ul><li><a href="#documentation-layout-mobile-compact-nav-verify">Verify</a></li></ul>
        </nav>
      </div>
    </div>
  </div>
</forma-documentation-layout>`
    }
  ],
  api: {
    attributes: [
      { name: "aria-label", on: "nav.forma-doc__nav, nav.forma-doc__aside", values: "string", default: "—", description: "Names each navigation landmark distinctly, for example \"Documentation\" and \"On this page\"." },
      { name: "aria-current", on: "a in .forma-doc__nav", values: "page", default: "absent", description: "Marks the current page in the navigation with a strong rule and bold text." },
      { name: "data-forma-layout", on: ".forma-site", values: "documentation", default: "—", description: "Declares the page type on the shell; the layout itself does not depend on it." }
    ],
    hooks: {
      "forma-doc": "Grid root and `forma-doc` size container. One column by default; two columns (navigation 11 to 15rem, article) when `.forma-site__main` is at least 48rem; three (plus a 10 to 14rem outline) at 72rem, when the page has an outline.",
      "forma-doc__nav": "Section navigation. Its lists are ruled rails with 44px link rows; compacts to a wrapping row when the layout is narrower than 48rem. Sticky with its own scrolling at 64rem wide and 36rem tall viewports.",
      "forma-doc__nav-fold": "Optional. `details` directly inside the navigation, around its lists. Below a 48rem layout width only its `summary` shows until the reader opens it, and the lists read as one column. From 48rem the lists always show and the summary is gone. No script.",
      "open": "On `forma-doc__nav-fold`: the lists are shown in a narrow layout. The browser sets it.",
      "forma-doc__content": "The article column. Combine with `forma-prose`. Reduces `h1` to the `h2` size.",
      "forma-doc__aside": "Optional page outline. Follows the article below 72rem and sits in the third column above it; sticky like the navigation.",
      "forma-doc__heading": "Group label above a navigation or outline list; combine with `forma-eyebrow`."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves through navigation links, then the article, then the outline, in source order at every width." },
      { keys: "Enter", action: "Follows the focused link; outline links jump to headings in the article." }
    ],
    events: []
  },
  states: [
    { name: "One column", how: "@container forma-main below 48rem", description: "Navigation, article and outline stack in source order." },
    { name: "Two columns", how: "@container forma-main (inline-size >= 48rem)", description: "Navigation beside the article; the outline sits under the article in the second column." },
    { name: "Folded navigation", how: "a closed .forma-doc__nav-fold in a layout narrower than 48rem", description: "Only the summary shows. The browser owns the open state and the keyboard." },
    { name: "Three columns", how: "@container forma-main (inline-size >= 72rem), with an outline", description: "Navigation, article and outline side by side." },
    { name: "Compact navigation", how: "@container forma-doc (inline-size < 48rem)", description: "Navigation lists wrap horizontally; the current link gets a bottom rule." },
    { name: "Current page", how: "aria-current on a navigation link", description: "Strong rule and bold text." },
    { name: "Sticky rails", how: "@media (width >= 64rem) and (min-height: 36rem)", description: "Navigation and outline stick below the header and scroll within the viewport height." }
  ],
  accessibility: {
    forma: [
      "Regroups with container queries without reordering, so reading and focus order are the same at every width.",
      "Keeps navigation and outline links at a 44px minimum row height with visible focus.",
      "Marks the current page with a rule and bold weight in addition to `aria-current`.",
      "Makes rails sticky only where there is room, so they never cover the article."
    ],
    consumer: [
      "Label the navigation and outline landmarks distinctly and mark the current page with `aria-current=\"page\"`.",
      "Generate outline links from the article's real headings and keep their ids stable.",
      "Keep one `h1` per page, normally the article title."
    ]
  },
  responsive: [
    "Regroups by the main region's width (`forma-main` container at 48rem and 72rem), not the viewport, so it adapts correctly inside narrower frames.",
    "Below a 48rem layout width (`forma-doc` container) the navigation compacts into a wrapping row.",
    "All columns have `min-inline-size: 0`; long words and code in the article wrap or scroll inside their own blocks.",
    "Navigation inside `forma-doc__nav-fold` folds instead of wrapping below 48rem. Use it when the list is longer than two or three rows.",
    "Rails stick only at `width >= 64rem` and `min-height: 36rem`, with a maximum height of the viewport minus the header offset."
  ],
  motion: [
    "No animation: regrouping is immediate. Outline and navigation jumps scroll smoothly only under `prefers-reduced-motion: no-preference` (a shell rule) and instantly otherwise."
  ],
  guidance: {
    do: [
      "Keep navigation groups short and labelled with `forma-doc__heading`.",
      "Include an outline only for articles long enough to need one."
    ],
    avoid: [
      "Hiding the navigation behind a toggle at narrow widths; it compacts instead.",
      "Placing the layout outside `.forma-site__main`, which disables its regrouping."
    ]
  },
  related: [
    { slug: "prose", note: "The article content inside `forma-doc__content`." },
    { slug: "marketing-shell", note: "Provides the main region this layout queries." },
    { slug: "sidebar", note: "Application navigation rails and panels." },
    { slug: "rail", note: "Compact application navigation." }
  ]
};
