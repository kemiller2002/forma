export default {
  name: "Marketing shell",
  category: "site",
  behavior: "Site content",
  summary: "Reusable marketing-site frame: skip link, identity header with wrapping navigation, main content, and footer. Sites own content; the shell owns structure, focus, and responsive behavior.",
  owns: ["forma-site"],
  purpose: {
    description: "The marketing shell is the `.forma-site` root that every marketing, product and documentation page starts from. It scopes the whole marketing layer (typography, link and focus treatment, surface tones, reduced motion) so that loading marketing CSS never restyles an application, and it fixes the page frame in source order: `.forma-skip-link`, `header.forma-site-header`, `main.forma-site__main`, `footer.forma-site-footer`. Sites supply content only; there is no runtime and no state beyond native focus and `aria-current`.",
    useWhen: [
      "Building any page of a public marketing, product or documentation site that consumes a pinned Forma release.",
      "Several sites must share one frame, focus treatment and responsive behavior without copying CSS.",
      "A page needs surface tones (`data-forma-tone`) so text, links and rules stay legible on every background."
    ],
    avoidWhen: [
      "Building an authenticated application screen: use [[workspace-shell]] or [[navigation-shell]], which own application regions and compact navigation.",
      "Embedding one marketing component inside an application page. The marketing components need an `.forma-site` ancestor; put it on a bounded region, not around application UI.",
      "A site needs more than about seven primary destinations: the navigation wraps to three or more lines, and even the collapsible navigation of [[site-header]] makes a long panel. Reduce destinations or move them into the page."
    ],
    characteristics: [
      "Marketing foundations apply only inside `.forma-site`; `body.forma-site` additionally fills the viewport and lets the footer sit at the bottom of short pages.",
      "No CSS reordering: skip link, header, main and footer are read, tabbed and printed in source order at every width.",
      "The header is compact by default; `data-forma-variant=\"editorial\"` on it opts into the two-band editorial masthead of [[site-header]], which is never sticky. `data-forma-nav=\"disclosure\"` collapses the primary navigation behind a native Menu disclosure on narrow headers.",
      "One focus treatment for the whole shell: a gap-colored outline inside a ring-colored halo, visible on page, surface, elevated and inverse tones.",
      "`data-forma-layout` declares the page type (marketing, product, documentation) for identity retargets; it does not change layout by itself."
    ]
  },
  basicInteraction: {
    kind: "live",
    actions: [
      { role: "link", name: "Skip to main content", expect: { url: "#shell-main" } },
      { role: "link", name: "Example / Product", expect: { url: "#shell-main" } },
      { role: "link", name: "Overview", expect: { url: "#shell-main" } },
      { role: "link", name: "Documentation", expect: { url: "#shell-cta" } },
      { role: "link", name: "Get started", within: { role: "navigation", name: "Primary" }, expect: { url: "#shell-cta" } },
      { role: "link", name: "Get started", within: { role: "main" }, expect: { url: "#shell-cta" } },
      { role: "link", name: "Read the documentation", expect: { url: "#shell-cta" } },
      { role: "link", name: "Install", expect: { url: "#shell-main" } }
    ]
  },
  examples: [
    {
      id: "product-page",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Skip to main content", expect: { url: "#marketing-shell-product-page-main" } },
          { role: "link", name: "Harbor / Ordo", expect: { url: "#marketing-shell-product-page-main" } },
          { role: "link", name: "Overview", expect: { url: "#marketing-shell-product-page-main" } },
          { role: "link", name: "Documentation", expect: { url: "#marketing-shell-product-page-cta" } },
          { role: "link", name: "Install", within: { role: "navigation", name: "Ordo" }, expect: { url: "#marketing-shell-product-page-cta" } },
          { role: "link", name: "Install", within: { role: "region", name: "Make every legal transition explicit" }, expect: { url: "#marketing-shell-product-page-cta" } },
          { role: "link", name: "Read the quick start", expect: { url: "#marketing-shell-product-page-main" } },
          { role: "link", name: "Privacy", expect: { url: "#marketing-shell-product-page-main" } },
          { role: "link", name: "Source", expect: { url: "#marketing-shell-product-page-main" } },
          { role: "link", name: "Release notes", expect: { url: "#marketing-shell-product-page-main" } }
        ]
      },
      title: "Product page frame",
      description: "A product page declared with `data-forma-layout=\"product\"`: no header tagline, release badges in the hero, and a footer with secondary navigation. The skip link targets the main region, which takes `tabindex=\"-1\"` so focus lands on it. On a real page the main region is a `main` element and the hero title is the page's only `h1`; the catalog page already has both, so this specimen uses a `div` and an `h2`.",
      html: `<forma-marketing-shell class="forma-component-tag">
  <div class="forma-site" data-forma-layout="product">
    <a class="forma-skip-link" href="#marketing-shell-product-page-main">Skip to main content</a>
    <header class="forma-site-header">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#marketing-shell-product-page-main"><span class="forma-site-header__mark" aria-hidden="true">OR</span><span class="forma-site-header__name">Harbor / Ordo</span></a>
        </div>
        <nav class="forma-site-nav" aria-label="Ordo">
          <ul class="forma-site-nav__list">
            <li><a class="forma-site-nav__link" href="#marketing-shell-product-page-main" aria-current="page">Overview</a></li>
            <li><a class="forma-site-nav__link" href="#marketing-shell-product-page-cta">Documentation</a></li>
            <li><a class="forma-site-nav__link" data-forma-variant="action" href="#marketing-shell-product-page-cta">Install</a></li>
          </ul>
        </nav>
      </div>
    </header>
    <div class="forma-site__main" id="marketing-shell-product-page-main" tabindex="-1">
      <section class="forma-hero" aria-labelledby="marketing-shell-product-page-title">
        <div class="forma-hero__content">
          <p class="forma-eyebrow">Product / Domain state</p>
          <h2 class="forma-hero__title" id="marketing-shell-product-page-title">Make every legal transition explicit</h2>
          <p class="forma-lead">Ordo models what work may happen next, so interfaces never guess.</p>
          <ul class="forma-badge-list" aria-label="Release facts">
            <li><span class="forma-badge" data-forma-status="success">Stable</span></li>
            <li><span class="forma-badge">Version 2.1.0</span></li>
          </ul>
          <div class="forma-actions"><a class="forma-button" data-forma-variant="primary" href="#marketing-shell-product-page-cta">Install</a></div>
        </div>
      </section>
      <section class="forma-section" id="marketing-shell-product-page-cta" aria-labelledby="marketing-shell-product-page-cta-title">
        <div class="forma-cta">
          <div class="forma-cta__text"><h2 id="marketing-shell-product-page-cta-title">Model one workflow this week</h2><p>Start from an existing process and make its rules executable.</p></div>
          <div class="forma-actions"><a class="forma-button" data-forma-variant="primary" href="#marketing-shell-product-page-main">Read the quick start</a></div>
        </div>
      </section>
    </div>
    <footer class="forma-site-footer" data-forma-tone="inverse">
      <div class="forma-site-footer__inner">
        <nav class="forma-site-footer__nav" aria-label="Ordo footer"><ul><li><a href="#marketing-shell-product-page-main">Privacy</a></li><li><a href="#marketing-shell-product-page-main">Source</a></li><li><a href="#marketing-shell-product-page-main">Release notes</a></li></ul></nav>
        <p class="forma-site-footer__note"><span>&copy; 2026 Example Harbor</span><span>Built with Forma</span></p>
      </div>
    </footer>
  </div>
</forma-marketing-shell>`
    },
    {
      id: "single-offer",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Example Harbor", expect: { url: "#marketing-shell-single-offer-main" } },
          { role: "link", name: "Diagnostic", expect: { url: "#marketing-shell-single-offer-main" } },
          { role: "link", name: "Book a session", expect: { url: "#marketing-shell-single-offer-main" } },
          { role: "link", name: "Book a working session", expect: { url: "#marketing-shell-single-offer-main" } }
        ]
      },
      title: "Single-offer page",
      description: "A single-offer page is the marketing layout with fewer sections, not a separate layout. The header keeps its tagline where there is room, the page has one hero and one closing action, and the footer uses the surface tone instead of inverse.",
      html: `<forma-marketing-shell class="forma-component-tag">
  <div class="forma-site" data-forma-layout="marketing">
    <header class="forma-site-header">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#marketing-shell-single-offer-main"><span class="forma-site-header__mark" aria-hidden="true">EH</span><span class="forma-site-header__name">Example Harbor</span></a>
          <p class="forma-site-header__tagline">Diagnostic engineering for consequential systems</p>
        </div>
        <nav class="forma-site-nav" aria-label="Offer">
          <ul class="forma-site-nav__list">
            <li><a class="forma-site-nav__link" href="#marketing-shell-single-offer-main" aria-current="page">Diagnostic</a></li>
            <li><a class="forma-site-nav__link" data-forma-variant="action" href="#marketing-shell-single-offer-main">Book a session</a></li>
          </ul>
        </nav>
      </div>
    </header>
    <div class="forma-site__main" id="marketing-shell-single-offer-main" tabindex="-1">
      <section class="forma-hero" aria-labelledby="marketing-shell-single-offer-title">
        <div class="forma-hero__content">
          <p class="forma-eyebrow">Two-week diagnostic</p>
          <h2 class="forma-hero__title" id="marketing-shell-single-offer-title">Find the cause before you fund the fix</h2>
          <div class="forma-actions"><a class="forma-button" data-forma-variant="primary" href="#marketing-shell-single-offer-main">Book a working session</a></div>
        </div>
      </section>
    </div>
    <footer class="forma-site-footer" data-forma-tone="surface">
      <div class="forma-site-footer__inner">
        <p class="forma-site-footer__note"><span>&copy; 2026 Example Harbor</span><span>Indianapolis, Indiana</span></p>
      </div>
    </footer>
  </div>
</forma-marketing-shell>`
    },
    {
      id: "mobile-frame",
      interaction: {
        kind: "live",
        actions: [
          { role: "link", name: "Skip to main content", expect: { url: "#marketing-shell-mobile-frame-main" } },
          { role: "link", name: "Example Harbor", expect: { url: "#marketing-shell-mobile-frame-main" } },
          { role: "link", name: "Overview", expect: { url: "#marketing-shell-mobile-frame-main" } },
          { role: "link", name: "Research", expect: { url: "#marketing-shell-mobile-frame-main" } },
          { role: "link", name: "Products", expect: { url: "#marketing-shell-mobile-frame-main" } },
          { role: "link", name: "Get in touch", expect: { url: "#marketing-shell-mobile-frame-main" } },
          { role: "link", name: "Book a session", expect: { url: "#marketing-shell-mobile-frame-main" } },
          { role: "link", name: "See the work", expect: { url: "#marketing-shell-mobile-frame-main" } }
        ]
      },
      title: "Phone-width frame",
      description: "The whole frame at phone width: the tagline yields, navigation wraps under the brand instead of collapsing into a menu, and the header is not sticky.",
      mobile: {
        height: 640,
        notes: [
          "The header is sticky only at 48rem wide and 36rem tall or more; on phones it scrolls away so it never covers focused content or reading space.",
          "The header tagline hides below a 56rem header width; the brand name stays visible and wraps instead of truncating.",
          "Navigation links wrap onto a second line rather than hiding behind a menu, and every link, the brand and every button keep a 44px minimum height.",
          "Gutters come from the fluid `--forma-layout-gutter` token, so nothing scrolls horizontally at 320px or at 200% text size.",
          "Rotating the device only reflows the wrapping rows; source order, focus order and landmarks do not change."
        ]
      },
      html: `<forma-marketing-shell class="forma-component-tag">
  <div class="forma-site" data-forma-layout="marketing">
    <a class="forma-skip-link" href="#marketing-shell-mobile-frame-main">Skip to main content</a>
    <header class="forma-site-header">
      <div class="forma-site-header__inner">
        <div class="forma-site-header__identity">
          <a class="forma-site-header__brand" href="#marketing-shell-mobile-frame-main"><span class="forma-site-header__mark" aria-hidden="true">EH</span><span class="forma-site-header__name">Example Harbor</span></a>
          <p class="forma-site-header__tagline">Evidence-driven engineering systems</p>
        </div>
        <nav class="forma-site-nav" aria-label="Site">
          <ul class="forma-site-nav__list">
            <li><a class="forma-site-nav__link" href="#marketing-shell-mobile-frame-main" aria-current="page">Overview</a></li>
            <li><a class="forma-site-nav__link" href="#marketing-shell-mobile-frame-main">Research</a></li>
            <li><a class="forma-site-nav__link" href="#marketing-shell-mobile-frame-main">Products</a></li>
            <li><a class="forma-site-nav__link" data-forma-variant="action" href="#marketing-shell-mobile-frame-main">Get in touch</a></li>
          </ul>
        </nav>
      </div>
    </header>
    <div class="forma-site__main" id="marketing-shell-mobile-frame-main" tabindex="-1">
      <section class="forma-hero" aria-labelledby="marketing-shell-mobile-frame-title">
        <div class="forma-hero__content">
          <p class="forma-eyebrow">Applied research</p>
          <h2 class="forma-hero__title" id="marketing-shell-mobile-frame-title">Prove what is wrong before changing it</h2>
          <div class="forma-actions"><a class="forma-button" data-forma-variant="primary" href="#marketing-shell-mobile-frame-main">Book a session</a><a class="forma-button" href="#marketing-shell-mobile-frame-main">See the work</a></div>
        </div>
      </section>
    </div>
    <footer class="forma-site-footer" data-forma-tone="inverse">
      <div class="forma-site-footer__inner">
        <p class="forma-site-footer__note"><span>&copy; 2026 Example Harbor</span><span>Built with Forma</span></p>
      </div>
    </footer>
  </div>
</forma-marketing-shell>`
    }
  ],
  api: {
    attributes: [
      { name: "tabindex", on: "main.forma-site__main", values: "-1", default: "—", description: "Required on the main region so activating the skip link moves focus into it; -1 keeps it out of the Tab order." },
      { name: "id", on: "main.forma-site__main", values: "string", default: "—", description: "Skip-link target. The reference sites use `main-content`." },
      { name: "href", on: "a.forma-skip-link", values: "#id of the main region", default: "—", description: "Must point at the main region's id." },
      { name: "aria-label", on: "nav.forma-site-nav", values: "string", default: "—", description: "Names the primary navigation landmark (\"Primary\" on a real page)." },
      { name: "aria-current", on: "a.forma-site-nav__link", values: "page | true", default: "absent", description: "Marks exactly one navigation link as the current location." }
    ],
    hooks: {
      "forma-site": "Shell root, normally on `body`. Scopes every marketing foundation, sets the base tone, and stacks header, main and footer in a column.",
      "forma-site__main": "Main content region. Centers content to `--forma-layout-width-max`, applies gutters, grows to push the footer down, and is the `forma-main` size container the documentation layout queries.",
      "data-forma-layout": "Declares the page type: `marketing`, `product` or `documentation`. No layout rules key off it; sites may use it as a selector for allowlisted identity retargets.",
      "data-forma-tone": "Surface tone on any region inside the shell: `page` (default), `surface`, `elevated` or `inverse`. A tone sets the background and the `--forma-tone-*` text, link, label and rule colors that every component reads.",
      "--forma-site-backdrop": "Optional decorative background image drawn behind the whole shell on a fixed pseudo-element. Default none; an organization theme may set a faint drafting grid. Allowlisted for site identity.",
      "--forma-site-backdrop-size": "Background size for the backdrop. Default auto.",
      "--forma-site-backdrop-opacity": "Opacity of the backdrop layer. Default 1."
    },
    keyboard: [
      { keys: "Tab (first press)", action: "Focuses the skip link, which becomes visible at the top of the viewport." },
      { keys: "Enter on the skip link", action: "Native link activation: scrolls to the main region and moves focus into it; the next Tab continues inside main." },
      { keys: "Tab / Shift+Tab", action: "Moves through header, main and footer links in source order." }
    ],
    events: []
  },
  states: [
    { name: "Skip link focused", how: ":focus on .forma-skip-link", description: "The skip link slides into view at the top-left corner; otherwise it sits above the viewport." },
    { name: "Main focused", how: ":focus on .forma-site__main (tabindex=-1)", description: "No outline is drawn on the region itself; the next Tab reaches its first interactive element." },
    { name: "Current page", how: "aria-current on one navigation link", description: "A persistent under-rule marks the current destination, not color alone." },
    { name: "Sticky header", how: "@media (width >= 48rem) and (min-height: 36rem)", description: "The header sticks to the top and anchor targets get scroll padding so they land below it." },
    { name: "Print", how: "@media print", description: "Skip link, navigation, footer actions and backdrop are removed; tones flatten to CanvasText on no background." }
  ],
  accessibility: {
    forma: [
      "Keeps skip link, banner, main and contentinfo in source order with no CSS reordering.",
      "Gives every interactive element in the shell the same visible focus ring and halo on every surface tone, and never lets the sticky header obscure focus on short or narrow viewports.",
      "Surface tones use only contrast-validated token pairs, so text and links stay AA on surface, elevated and inverse regions.",
      "Keeps navigation, brand and button targets at least 44px tall and keeps the brand name visible at every width.",
      "Removes transitions and smooth scrolling under reduced motion and draws borders on tones, buttons and badges in forced colors."
    ],
    consumer: [
      "Put the skip link first in `body` and point it at `main` with `tabindex=\"-1\"`.",
      "Use exactly one `h1` (the hero title), no skipped heading levels, and one `aria-current` navigation link.",
      "Name the primary navigation with `aria-label` and any second navigation (footer) with a different label.",
      "Set `lang` and a page `title`; load the fonts the theme names, since webfonts are not packaged (GAP-MKT-02).",
      "Keep at most one `data-forma-variant=\"primary\"` action per hero, section or CTA."
    ]
  },
  responsive: [
    "All recomposition is content-driven: header, hero, section heading, CTA and footer are wrapping flex rows; cards and facts are auto-fit grids with minimum sizes.",
    "The header becomes sticky only at `width >= 48rem` and `min-height: 36rem`, which also excludes high zoom and short landscape phones.",
    "`.forma-site__main` is capped at `--forma-layout-width-max` and uses the fluid `--forma-layout-gutter`; there is no horizontal scrolling at 320px or with 200% text.",
    "`.forma-site__main` is an `forma-main` size container; the documentation layout regroups against it at 48rem and 72rem."
  ],
  motion: [
    "Anchor jumps, including the skip link, scroll smoothly only under `prefers-reduced-motion: no-preference`.",
    "Buttons and linked cards interpolate color over the shared perceptual duration (about 120ms); nothing inside the shell moves spatially on hover.",
    "Under `prefers-reduced-motion: reduce` every transition, animation and smooth scroll inside `.forma-site` is removed.",
    "The skip link appears instantly on focus (a transform with no transition). The backdrop is static."
  ],
  guidance: {
    do: [
      "Start every page from the shell pattern and compose only Forma components inside `main`.",
      "Use `data-forma-tone` to change a region's background so components adapt automatically.",
      "Pin the Forma release in `forma.lock` and keep local CSS to identity imagery and allowlisted retargets."
    ],
    avoid: [
      "Restyling `forma-*` classes or global elements in site CSS; the site CSS policy check rejects it.",
      "Hiding navigation links in a script-driven menu at narrow widths; the shell wraps them by design.",
      "Nesting a second `.forma-site` or wrapping application UI in the shell."
    ]
  },
  related: [
    { slug: "site-header", note: "The identity and primary navigation row inside the shell's header." },
    { slug: "site-footer", note: "The closing region the shell places after main." },
    { slug: "skip-link", note: "The first focus stop the shell requires." },
    { slug: "documentation-layout", note: "The three-region page structure composed inside the shell's main region." },
    { slug: "workspace-shell", note: "Use for authenticated application screens instead of public pages." }
  ]
};
