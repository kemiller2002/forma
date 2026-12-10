export default {
  name: "Theme choice",
  category: "site",
  behavior: "Native HTML / opt-in theme bootstrap",
  summary: "A labelled native select for an explicit Light, Dark or System theme, hidden until Forma's opt-in theme bootstrap enables it, persisted where storage allows and applied before first paint.",
  owns: ["forma-theme-choice"],
  purpose: {
    description: "Theme choice lets a person override the operating-system color preference with an explicit light or dark theme, or return to following it (System). The control is a native `select` named by a visible `label`, so the browser owns its keyboard behavior, picker and announced value. The markup ships with the `hidden` attribute: Forma's CSS cannot make a choice work by itself, so only the opt-in theme bootstrap (a separately published script, see docs/THEME-CHOICE.md and DF-FORMA-2026-0004) reveals it after it has applied the stored choice to `data-forma-theme` on the root element before first paint. Without script, or where the bootstrap is not loaded, the control stays hidden and the page follows the operating-system preference. The option values are fixed (`system`, `light`, `dark`); the visible labels belong to the site, so a brand can name its themes.",
    useWhen: [
      "A site or application offers both a light and a dark theme and people need to pick one regardless of their operating-system setting.",
      "A brand names its themes (the option text is free, the values are fixed) and wants one accessible control for them.",
      "Pages are static HTML and the choice must survive navigation and reload without a flash of the wrong theme."
    ],
    avoidWhen: [
      "The site has only one theme: set `data-forma-theme` on the root element instead, or omit it to follow the operating system.",
      "A part of the page needs a fixed theme regardless of the person's choice: set `data-forma-theme` on that container.",
      "An application keeps user preferences in its own engine (for example through Limen): it may still use this markup, but the bootstrap's storage key is then the one place the preference lives; do not keep a second copy."
    ],
    characteristics: [
      "Three choices with fixed values: `system` removes `data-forma-theme` from the root element, `light` and `dark` set it.",
      "Hidden in the markup with the `hidden` attribute; the bootstrap removes it once the control works, and `.forma-theme-choice[hidden]` keeps it hidden against the block's own display.",
      "The visible label names the select; the selected option is the announced state.",
      "The root `color-scheme` follows an explicit theme, so the native select and its picker match the chosen theme rather than the operating system.",
      "Inline layout that wraps the label above the select when space is short, with a 44px minimum control height."
    ]
  },
  examples: [
    {
      id: "brand-labels",
      title: "Brand-named themes, enabled",
      description: "How the control looks once the bootstrap has enabled it: the `hidden` attribute is gone. The values stay `system`, `light` and `dark`; the visible labels are the brand's own names for its themes. This specimen is not wired to the bootstrap, so choosing an option here changes nothing.",
      html: `<forma-theme-choice class="forma-component-tag">
  <div class="forma-theme-choice" data-forma-theme-choice>
    <label class="forma-theme-choice__label" for="theme-choice-brand-input">Appearance</label>
    <select class="forma-theme-choice__input" id="theme-choice-brand-input">
      <option value="system">Match my device</option>
      <option value="light">Daylight</option>
      <option value="dark">Nightfall</option>
    </select>
  </div>
</forma-theme-choice>`
    },
    {
      id: "header-utility",
      title: "In a site header's utility region",
      description: "The control sits in the optional utility region of [[site-header]], next to the site's own links. It is enabled here to show the layout; on a real page it stays hidden until the bootstrap runs, and the utility region then simply holds the other items.",
      html: `<forma-theme-choice class="forma-component-tag">
  <div class="forma-site-header__utility">
    <div class="forma-theme-choice" data-forma-theme-choice>
      <label class="forma-theme-choice__label" for="theme-choice-header-input">Theme</label>
      <select class="forma-theme-choice__input" id="theme-choice-header-input">
        <option value="system">System</option>
        <option value="light">Light</option>
        <option value="dark">Dark</option>
      </select>
    </div>
  </div>
</forma-theme-choice>`
    },
    {
      id: "mobile-theme-choice",
      title: "Theme choice at phone width",
      description: "The enabled control in a narrow container with a long label. The label wraps above the select instead of pushing it off the screen.",
      mobile: {
        height: 180,
        notes: [
          "The block wraps: when the label and select do not fit on one line the select moves below the label.",
          "The select never exceeds the container width and keeps a 44px minimum height for touch.",
          "Tapping opens the operating system's own picker, which follows the chosen theme through the root color-scheme."
        ]
      },
      html: `<forma-theme-choice class="forma-component-tag">
  <div class="forma-theme-choice" data-forma-theme-choice>
    <label class="forma-theme-choice__label" for="theme-choice-mobile-input">Colour theme for this site</label>
    <select class="forma-theme-choice__input" id="theme-choice-mobile-input">
      <option value="system">Follow my device</option>
      <option value="light">Light</option>
      <option value="dark">Dark</option>
    </select>
  </div>
</forma-theme-choice>`
    }
  ],
  api: {
    attributes: [
      { name: "hidden", on: ".forma-theme-choice", values: "boolean", default: "present", description: "Required in the shipped markup. The theme bootstrap removes it once the control works, so pages without script never show an inert control." },
      { name: "data-forma-theme-choice", on: ".forma-theme-choice", values: "presence", default: "—", description: "Marks the container the theme bootstrap enables. Every select (and every radio input whose value is system, light or dark) inside it is kept in step with the stored choice." },
      { name: "for", on: ".forma-theme-choice__label", values: "id of the select", default: "—", description: "Gives the select its accessible name from the visible label text." },
      { name: "id", on: ".forma-theme-choice__input", values: "unique id", default: "—", description: "Target of the label's for attribute." },
      { name: "value", on: "option", values: "system | light | dark", default: "—", description: "Fixed values the bootstrap understands. The option text is the site's own label for each theme. Include all three." }
    ],
    hooks: {
      "forma-theme-choice": "Inline, wrapping container for the label and the select. `[hidden]` keeps it out of layout and the accessibility tree until the bootstrap enables it.",
      "hidden": "The shipped state. `.forma-theme-choice[hidden]` keeps the block out of layout and the accessibility tree, overriding its own inline-flex display, until the theme bootstrap removes the attribute.",
      "forma-theme-choice__label": "Visible label text in the strong weight.",
      "forma-theme-choice__input": "The native select: 44px minimum height, the surrounding tone's strong rule as its border and inherited font."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves focus to and from the select." },
      { keys: "ArrowUp / ArrowDown", action: "Changes the theme or moves within the open picker (platform-dependent). The theme applies on change." },
      { keys: "Alt+ArrowDown / Space / Enter", action: "Opens the picker; exact keys vary by platform." },
      { keys: "Printable characters", action: "Type-ahead jumps to the first matching option." }
    ],
    events: [
      { name: "change", description: "Native event. The theme bootstrap listens for it on the container, applies the choice to the root element and stores it. Forma's CSS adds no events." }
    ],
    form: "Not a form field: the select has no name and is not submitted. The choice lives in browser storage under the bootstrap's key."
  },
  states: [
    { name: "Hidden", how: "hidden attribute (no script, bootstrap not loaded or not yet run)", description: "Not rendered and not announced; the page follows the operating-system preference." },
    { name: "System", how: "option value system; no data-forma-theme on the root element", description: "The page follows the operating-system light or dark preference and changes with it." },
    { name: "Light", how: "option value light; data-forma-theme=\"light\" on the root element", description: "The light theme regardless of the operating-system preference." },
    { name: "Dark", how: "option value dark; data-forma-theme=\"dark\" on the root element", description: "The dark theme regardless of the operating-system preference." },
    { name: "Focus", how: ":focus-visible", description: "Foundation two-tone focus ring around the select." }
  ],
  accessibility: {
    forma: [
      "A native select named by a visible label element: role, name, value, keyboard and picker come from the platform.",
      "The `hidden` attribute keeps the control out of view and out of the accessibility tree until it works.",
      "The control keeps a 44px minimum height and the shared focus ring; native forced-colors rendering is preserved.",
      "An explicit theme sets the root `color-scheme`, so the select and its picker contrast correctly in the chosen theme."
    ],
    consumer: [
      "Keep the `hidden` attribute in the markup and load the theme bootstrap in the document head, before any stylesheet that depends on the theme.",
      "Write a visible label that names what the control changes (Theme, Appearance) and option text a person recognizes; keep all three values.",
      "Give the select a unique id and point the label's for attribute at it."
    ]
  },
  responsive: [
    "Inline-flex with wrapping: the select drops below the label when the row is too narrow.",
    "The select's width never exceeds its container (`max-inline-size: 100%`).",
    "No breakpoints; touch devices use the operating system's picker."
  ],
  motion: [
    "Nothing animates. Changing the theme swaps the root attribute and the page repaints in the new theme immediately; there is no transition between themes."
  ],
  guidance: {
    do: [
      "Place the control where people look for site settings: the header utility region or the footer.",
      "Name themes in the brand's own words in the option text while keeping the fixed values."
    ],
    avoid: [
      "Removing the `hidden` attribute in the markup: without script the control would do nothing.",
      "Setting `data-forma-theme` on the root element in the markup of a page that uses the bootstrap; the bootstrap owns it there.",
      "Animating the theme change."
    ]
  },
  related: [
    { slug: "site-header", note: "Its optional utility region is the usual home for the theme choice." },
    { slug: "select", note: "The general application select; theme choice is a self-contained select for the site layer that the bootstrap operates." },
    { slug: "segmented-control", note: "A visible radio-backed alternative for applications; the bootstrap also keeps radio inputs with these values in step." }
  ]
};
