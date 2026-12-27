export default {
  name: "Button",
  category: "actions",
  behavior: "Native HTML",
  summary: "Native button (or a link styled as one) with a 44px minimum target and perceptual hover/press feedback; .forma-actions groups actions that wrap.",
  owns: ["forma-button", "forma-actions"],
  purpose: {
    description: "Forma styles every native `button` element directly, so an ordinary `<button type=\"button\">` or `<button type=\"submit\">` is already a Forma button. The `forma-button` class gives the same treatment to a link (`<a href>`) when the action is navigation that should look like an action. `forma-actions` is a wrapping flex row for a set of related actions. The default is a bordered, full-weight button. `data-forma-variant=\"primary\"` fills the one most important action in a view with the accent colour, and `data-forma-variant=\"destructive\"` gives an action that removes, revokes or voids something a 2px danger outline; both work in the application layer and inside a marketing `.forma-site` shell, which keeps its own filled primary treatment and dashed unavailable style. The browser owns activation, focus, form submission and disabled state; the application decides what the action does and whether it is currently allowed.",
    useWhen: [
      "The user starts an action: save, submit, cancel, open a dialog, run a command.",
      "A link navigates somewhere but must read as a call to action in a row of actions; use `<a class=\"forma-button\" href>`.",
      "Several related actions sit together and must wrap on narrow screens without overflowing; place them in `forma-actions`."
    ],
    avoidWhen: [
      "The control sets an on/off preference: use [[switch]]. It selects one of several options: use [[segmented-control]] or [[choice-group]].",
      "The action leads to another page and appears in running text: use an ordinary link, not a button-styled one.",
      "Commands need a visible task label or a named group: use [[command-group]]; secondary commands that do not fit belong in [[overflow-command-disclosure]] or a [[menu]].",
      "You need an icon-only variant: Forma has none. Keep a visible label, or a visually hidden one as in the example below, and report the gap rather than adding local CSS."
    ],
    characteristics: [
      "Every `button` and `.forma-button` has a 2.75rem (44px) minimum block size, a functional border and bold label text.",
      "Hover and press change only the surface color; the hit target never moves or shrinks.",
      "Press feedback starts immediately on pointer or key down and never delays activation.",
      "`forma-actions` wraps its children onto new lines instead of shrinking or overflowing them.",
      "`data-forma-variant=\"primary\"` is the only filled button; `data-forma-variant=\"destructive\"` is the only button with a 2px outline, so neither depends on colour alone."
    ]
  },
  basicInteraction: {
    kind: "live",
    demo: true,
    actions: [
      { role: "button", name: "Save changes", expect: { announce: "Demo 1: “Save changes” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
      { role: "button", name: "Cancel", expect: { announce: "Demo 2: “Cancel” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
      { role: "link", name: "Read the help article", expect: { announce: "Demo 3: “Read the help article” links to a placeholder destination (#button-help) that does not exist on this site, so it was not followed." } },
      { role: "link", name: "View history", expect: { announce: "Demo 4: “View history” links to a placeholder destination (#history) that does not exist on this site, so it was not followed." } }
    ]
  },
  examples: [
    {
      id: "unavailable-submit",
      interaction: {
        kind: "live",
        demo: true,
        actions: [
          { role: "button", name: "Cancel", expect: { announce: "Demo 1: “Cancel” activated. The consuming application performs this action; this page sent nothing and saved nothing." } }
        ]
      },
      title: "Unavailable submit with a stated reason",
      description: "A natively disabled submit button beside an active Cancel. The disabled button is removed from focus order and cannot submit the form. In the application layer the disabled button looks the same as an enabled one apart from losing hover feedback, so the visible sentence above the actions carries the reason.",
      html: `<forma-button class="forma-component-tag">
  <form class="forma-stack" action="#" method="post">
    <p id="button-unavailable-submit-reason">Publishing is unavailable until the two open review comments are resolved.</p>
    <div class="forma-actions">
      <button type="submit" disabled>Publish release</button>
      <button type="button">Cancel</button>
    </div>
  </form>
</forma-button>`
    },
    {
      id: "pending-save",
      interaction: {
        kind: "live",
        demo: true,
        actions: [
          { role: "button", name: "Cancel", expect: { announce: "Demo 1: “Cancel” activated. The consuming application performs this action; this page sent nothing and saved nothing." } }
        ]
      },
      title: "Save in progress",
      description: "The application set `aria-busy=\"true\"` and `aria-disabled=\"true\"` on the button it just submitted and changed the label to name the work. Forma draws an in-place busy ring before the label; the button keeps its size and place, stays focusable, and loses hover feedback. The status line beside it carries the announcement. The application must ignore further activation until the save completes or fails.",
      html: `<forma-button class="forma-component-tag">
  <form class="forma-stack" action="#" method="post">
    <div class="forma-actions">
      <button type="submit" aria-busy="true" aria-disabled="true" aria-describedby="button-pending-save-status">Saving changes</button>
      <button type="button">Cancel</button>
    </div>
    <p id="button-pending-save-status" role="status">Saving changes to the launch checklist.</p>
  </form>
</forma-button>`
    },
    {
      id: "icon-with-hidden-label",
      interaction: { kind: "static", reasons: ["indistinct-actions"] },
      title: "Icon button with a visually hidden label",
      description: "Remove buttons on applied filters. The glyph is decorative (aria-hidden) and the accessible name comes from `forma-visually-hidden` text that names both the action and the object, so each button is distinguishable in a screen-reader button list. Forma has no icon-only variant: the button keeps the standard padding and 44px minimum height.",
      html: `<forma-button class="forma-component-tag">
  <div class="forma-cluster" role="group" aria-label="Applied filters">
    <span class="forma-cluster">
      Owner: Priya Raman
      <button type="button"><span aria-hidden="true">×</span><span class="forma-visually-hidden">Remove filter Owner: Priya Raman</span></button>
    </span>
    <span class="forma-cluster">
      Status: Open
      <button type="button"><span aria-hidden="true">×</span><span class="forma-visually-hidden">Remove filter Status: Open</span></button>
    </span>
  </div>
</forma-button>`
    },
    {
      id: "primary-and-destructive",
      interaction: {
        kind: "live",
        demo: true,
        actions: [
          { role: "button", name: "Submit request", expect: { announce: "Demo 1: the form passed the browser's validation and “Submit request” would submit it. The consuming application handles submission; nothing was sent." } },
          { role: "button", name: "Cancel", expect: { announce: "Demo 2: “Cancel” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
          { role: "button", name: "Revoke access for this member", expect: { announce: "Demo 3: “Revoke access for this member” activated. The consuming application performs this action; this page sent nothing and saved nothing." } }
        ]
      },
      title: "One primary action and a destructive action",
      description: "An application form with one filled primary action, an ordinary Cancel and a destructive action that names what it removes. The destructive label states the verb and the object; the application confirms it in a [[dialog]] that repeats the same words. Both variants keep their colours while pending or disabled.",
      html: `<forma-button class="forma-component-tag">
  <form class="forma-stack" action="#" method="post">
    <div class="forma-actions">
      <button type="submit" data-forma-variant="primary">Submit request</button>
      <button type="button">Cancel</button>
      <button type="button" data-forma-variant="destructive">Revoke access for this member</button>
    </div>
    <div class="forma-actions">
      <button type="button" data-forma-variant="primary" aria-busy="true" aria-disabled="true">Submitting request</button>
      <button type="button" data-forma-variant="destructive" disabled>Void payment</button>
    </div>
  </form>
</forma-button>`
    },
    {
      id: "marketing-primary",
      interaction: { kind: "static", reasons: ["placeholder-navigation"] },
      title: "Marketing call to action",
      description: "Inside a marketing `.forma-site` shell, `data-forma-variant=\"primary\"` fills a link-button with the marketing action tone instead of the application accent, and `aria-disabled=\"true\"` gives a dashed, not-allowed treatment that only works inside `.forma-site`. An aria-disabled button is still focusable and still fires click, so the application must ignore activation; the reason is linked with aria-describedby because the button stays in the focus order.",
      html: `<forma-button class="forma-component-tag">
  <div class="forma-site">
    <div class="forma-actions">
      <a class="forma-button" data-forma-variant="primary" href="#button-marketing-primary-pricing">See pricing</a>
      <a class="forma-button" href="#button-marketing-primary-docs">Read the documentation</a>
      <button class="forma-button" type="button" aria-disabled="true" aria-describedby="button-marketing-primary-waitlist-note">Join the beta</button>
    </div>
    <p id="button-marketing-primary-waitlist-note">The beta is full. New places open on 1 November.</p>
  </div>
</forma-button>`
    },
    {
      id: "mobile-wrapping-actions",
      interaction: {
        kind: "live",
        demo: true,
        actions: [
          { role: "button", name: "Enregistrer les modifications", expect: { announce: "Demo 1: “Enregistrer les modifications” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
          { role: "button", name: "Enregistrer comme brouillon", expect: { announce: "Demo 2: “Enregistrer comme brouillon” activated. The consuming application performs this action; this page sent nothing and saved nothing." } },
          { role: "link", name: "Aide", expect: { announce: "Demo 3: “Aide” links to a placeholder destination (#button-mobile-wrapping-actions-help) that does not exist on this site, so it was not followed." } }
        ]
      },
      title: "Wrapping action row on a phone",
      description: "Three actions with long, translated labels in `forma-actions`. At 320px the row wraps instead of shrinking targets or scrolling sideways, and long labels break inside their button.",
      mobile: {
        height: 280,
        notes: [
          "`forma-actions` is a wrapping flex row: buttons that do not fit move to the next line in source order.",
          "Each button keeps its 44px minimum height; a label longer than the viewport wraps inside the button rather than widening the page.",
          "There are no breakpoints. Source order is the reading, focus and visual order at every width, so put the most likely action first.",
          "Buttons do not stretch to full width automatically; inside a [[dialog]] at narrow widths the dialog action row does that for you."
        ]
      },
      html: `<forma-button class="forma-component-tag">
  <div class="forma-actions">
    <button type="button">Enregistrer les modifications</button>
    <button type="button">Enregistrer comme brouillon</button>
    <a class="forma-button" href="#button-mobile-wrapping-actions-help">Aide</a>
  </div>
</forma-button>`
    }
  ],
  api: {
    attributes: [
      { name: "type", on: "button", values: "button | submit | reset", default: "submit (inside a form)", description: "Always write it. Omitting it inside a form makes the button submit the form." },
      { name: "disabled", on: "button", values: "boolean", default: "absent", description: "Natively disables the button: not focusable, not activatable, not submitted. In the application layer it only removes hover and press feedback; inside `.forma-site` it also gets the dashed treatment." },
      { name: "href", on: "a.forma-button", values: "URL", default: "—", description: "A link styled as a button. It keeps link semantics: Enter activates it, Space scrolls the page." },
      { name: "aria-disabled", on: "button or a.forma-button inside .forma-site", values: "true", default: "absent", description: "Marks an unavailable action that must stay focusable (for example to expose its reason). It does not block activation; the application must ignore it." },
      { name: "aria-busy", on: "button or a.forma-button", values: "true", default: "absent", description: "Marks an action whose work is in flight. Forma draws a busy ring before the label (static under reduced motion) and removes hover and press feedback. Pair it with `aria-disabled=\"true\"` and ignore repeated activation in the application; Forma cannot block a keyboard submission." },
      { name: "aria-describedby", on: "button", values: "id", default: "—", description: "Links a visible explanation, such as why an aria-disabled action is unavailable." },
      { name: "data-forma-variant", on: "button or a.forma-button", values: "primary | destructive | quiet", default: "absent (outlined)", description: "`quiet` is a text-weight action: no border or fill at rest, an underlined label, a border on hover; same target size and focus ring. `primary` fills the button with accent.primary and surface.primary text; use it for at most one action per view. `destructive` draws a 2px status.danger outline and label; hover adds an inner rule. Inside `.forma-site` the marketing primary treatment applies instead; the destructive variant is an application-layer treatment." },
      { name: "aria-hidden", on: "decorative glyph span", values: "true", default: "—", description: "Hides a decorative icon or glyph so the visually hidden text is the whole accessible name." }
    ],
    hooks: {
      "aria-busy": "Pending selector: `:where(button, .forma-button)[aria-busy=\"true\"]` draws the busy ring (::before) and removes hover and press feedback.",
      "forma-button": "Applies the native button treatment to a non-button element, normally a link. Inside `.forma-site` it becomes the marketing button (inline-flex, tone-aware colors, brand radius).",
      "forma-actions": "Wrapping flex row for related actions with a consistent gap. Global (not limited to `.forma-site`), although it ships in the marketing stylesheet.",
      "aria-pressed": "`true` on a button in `forma-actions` draws the selected state: a 3px border and a tint.",
      "aria-current": "Any value but `false` on a button or `a.forma-button` in `forma-actions` draws the same selected state.",
      "data-forma-variant": "`[data-forma-variant=\"quiet\"]` removes the border and fill at rest and underlines the label, for a secondary action on a page that keeps its controls in the background. `:where(button, .forma-button)[data-forma-variant=\"primary\"]` fills with accent.primary (accent.hover on hover, with an inner rule) and surface.primary text; `[data-forma-variant=\"destructive\"]` has a 2px status.danger outline and label on surface.primary; hover adds a 1px inner rule and keeps the pair. Both keep their colours with `aria-busy` and `disabled`, and use a 3px solid or double ButtonText border in forced colours. Inside `.forma-site` the marketing primary (action tone) wins.",
      "aria-disabled": "Marketing only (`.forma-site .forma-button[aria-disabled=\"true\"]`, also `:disabled`): dashed border, secondary surface and a not-allowed cursor."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves focus to and from the button. Natively disabled buttons are skipped; aria-disabled ones are not." },
      { keys: "Enter", action: "Activates a button or follows a button-styled link." },
      { keys: "Space", action: "Activates a `button` on key release. On a button-styled link Space scrolls the page, as for any link." }
    ],
    events: [
      { name: "click", description: "Native activation event from pointer, Enter or Space. Forma adds no events." },
      { name: "submit (on the form)", description: "Fired by the form when a `type=\"submit\"` button is activated and the form is valid." }
    ],
    form: "A `type=\"submit\"` button submits its form and contributes its own name=value when it has a name; `type=\"reset\"` restores initial values. Disabled buttons never submit. Links styled with `forma-button` do not participate in forms."
  },
  states: [
    { name: "Rest", how: "default", description: "Primary surface, functional border, bold label, 44px minimum height." },
    { name: "Hover", how: ":hover (not :disabled)", description: "Surface shifts to the secondary surface color by perceptual interpolation." },
    { name: "Pressed", how: ":active (not :disabled)", description: "A darker mix of the secondary surface, applied instantly on press; release fades back." },
    { name: "Selected", how: "aria-pressed=\"true\" or aria-current (any value but false), in forma-actions, a [[toolbar]], a [[command-group]] or an [[item-list]]", description: "3px border and a tint, system highlight colour in forced colors. The button keeps its size." },
    { name: "Focus", how: ":focus-visible", description: "Two-tone focus ring (gap outline plus ring shadow) visible on light and dark surfaces." },
    { name: "Disabled", how: "disabled attribute", description: "Not focusable or activatable. In the application layer the only visual change is the absence of hover and press feedback; inside `.forma-site` the button becomes dashed with a not-allowed cursor." },
    { name: "Pending", how: "aria-busy=\"true\" (with aria-disabled=\"true\")", description: "A busy ring before the unchanged-position label, progress cursor, no hover or press feedback. Under reduced motion the ring is static and dotted. The application owns the label text, duplicate-activation refusal and the completion or failure message." },
    { name: "Primary", how: "data-forma-variant=\"primary\"", description: "Filled accent button with surface-coloured text for the single most important action in a view. Hover darkens to accent.hover and adds an inner rule." },
    { name: "Destructive", how: "data-forma-variant=\"destructive\"", description: "2px danger outline and danger label on the page surface; hover thickens the outline with an inner rule. The label names the destructive verb and object." },
    { name: "Marketing primary", how: "data-forma-variant=\"primary\" inside .forma-site", description: "Filled action-tone button for the single most important marketing action." },
    { name: "Marketing unavailable", how: "aria-disabled=\"true\" inside .forma-site", description: "Dashed border and not-allowed cursor while remaining focusable." }
  ],
  accessibility: {
    forma: [
      "Styles the native element, so role, name, focusability and Enter/Space activation come from the platform.",
      "Guarantees a 44px minimum block size for every button and `.forma-button`.",
      "Provides a visible two-tone focus indicator that does not rely on hover styling.",
      "In forced-colors mode buttons keep a CanvasText border (ButtonText for marketing buttons), so the target outline stays visible; primary gets a 3px solid and destructive a 3px double ButtonText border, so emphasis survives the loss of fill colour.",
      "The primary fill and label (accent.primary / surface.primary) and the destructive outline and label (status.danger / surface.primary) are pairs the token and brand compilers hold at 4.5:1 or more in every theme and brand."
    ],
    consumer: [
      "Write a label that names the action and, where it helps, its object (\"Delete draft\", not \"OK\"). For a destructive action the verb and object are required (\"Revoke access for this member\"), and the confirmation dialog repeats them.",
      "Mark at most one action per view as primary.",
      "Always set `type`; do not rely on the submit default.",
      "Explain why an action is unavailable in visible text. A disabled application-layer button is visually almost identical to an enabled one.",
      "For icon-only buttons, supply the accessible name in `forma-visually-hidden` text and hide the glyph with aria-hidden.",
      "When using aria-disabled, prevent the action in application code and keep the reason reachable.",
      "Use a link (`a.forma-button`) only for navigation and a `button` only for actions, so assistive technology announces the right role."
    ]
  },
  responsive: [
    "Buttons size to their label with a 44px minimum height; long labels wrap inside the button and never force page overflow (`max-inline-size: 100%`).",
    "`forma-actions` wraps onto multiple lines at any width and keeps source order.",
    "There are no button breakpoints. Inside a [[dialog]] below 48rem, action buttons stretch to full width; inside [[verification-frame]] act regions they do the same.",
    "The app-layer `a.forma-button` is not given a block display, so its minimum height does not apply as it would to a real button; prefer `button` for standalone touch targets."
  ],
  motion: [
    "Hover and release are perceptual interpolation of background and border color only (`--forma-motion-perceptual-duration`, about 120ms). Nothing moves, so the hit target is stable under the pointer.",
    "Press onset uses the direct-manipulation duration (0ms): the pressed color appears as soon as the pointer or key goes down and never delays activation.",
    "Under `prefers-reduced-motion: reduce` transitions are shortened to effectively instant; state colors are unchanged. Marketing buttons remove transitions entirely."
  ],
  guidance: {
    do: [
      "Put the most likely action first in `forma-actions` and mark it `data-forma-variant=\"primary\"` when it is the one action the view exists for.",
      "Mark actions that remove, revoke or void something `data-forma-variant=\"destructive\"` and confirm them in a [[dialog]] that names the action.",
      "Keep labels short and specific, and use the same verb as the dialog or page it leads to."
    ],
    avoid: [
      "Adding local CSS for primary, destructive or loading buttons; use the variants and `aria-busy`.",
      "More than one primary action per view, or a destructive variant on an action that is not destructive.",
      "Using aria-disabled styling outside `.forma-site` and expecting it to render.",
      "Relying on a disabled button alone to explain that an action is unavailable.",
      "Styling a `div` or `span` as a button; it loses keyboard activation and role."
    ]
  },
  related: [
    { slug: "toolbar", note: "Use for a row of commands with a leading title or named groups." },
    { slug: "command-group", note: "Use when several commands need a visible group label and a shared task context." },
    { slug: "overflow-command-disclosure", note: "Use to move secondary commands out of the main row without shrinking targets." },
    { slug: "menu", note: "Use for a short list of actions revealed from one trigger button." },
    { slug: "mobile-action-bar", note: "Use to keep one or two critical actions reachable at the bottom of a phone screen." },
    { slug: "cta", note: "Use on marketing pages for a titled call-to-action band that contains marketing buttons." }
  ]
};
