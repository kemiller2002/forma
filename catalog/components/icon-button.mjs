const icon = (name, shapes) => `<span class="forma-icon" data-forma-icon="${name}"><svg xmlns="http://www.w3.org/2000/svg" class="forma-icon__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${shapes}</svg></span>`;
const search = icon("search", `<circle cx="10.3" cy="10.3" r="6.2"/><path d="M15 15L20.5 20.5"/>`);
const close = icon("close", `<path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"/>`);
const star = icon("star", `<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9 6.8 19.7l1-5.9-4.3-4.1 5.9-.8z"/>`);

export default {
  name: "Icon button",
  category: "actions",
  behavior: "Native HTML",
  summary: "A square button or link that shows only an icon, with its accessible name in visually hidden text and a 44 by 44px minimum target.",
  owns: ["forma-icon-button"],
  purpose: {
    description: "An icon button is a native `button` (or an `a` for navigation) that shows one [[icon]] and no visible label. `forma-icon-button` makes it a square, at least 44 by 44px, and removes the horizontal padding of a text button. The accessible name is mandatory and comes from `forma-visually-hidden` text inside the button (or `aria-label`); the icon is decorative and `aria-hidden`. It takes the same `data-forma-variant` values as any [[button]]. For a toggle, `aria-pressed=\"true\"` adds a 3px border and a tint, so the pressed state does not depend on colour. The application decides what the button does.",
    useWhen: [
      "A familiar action sits in a tight space, such as search, close, edit or copy in a toolbar or card header.",
      "An action repeats on every row and a visible word on each would be noise.",
      "A toggle such as favourite or mute is clear from its icon and its pressed state."
    ],
    avoidWhen: [
      "The action is not universally recognised from its icon: use a labelled [[button]].",
      "The control is the main action of a view: use a labelled primary [[button]].",
      "The control only removes an applied value: use a [[chip]] remove button.",
      "The icon is purely decorative or illustrates text: use an [[icon]] alone."
    ],
    characteristics: [
      "At least 44 by 44px, set with real minimum sizes; the icon keeps its own size and centre.",
      "The accessible name states the action and its object (\"Remove filter Status: Open\"), not the picture (\"X\").",
      "`aria-pressed` toggles are marked by a thicker border and a tint as well as colour."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["application-behavior"] },
  examples: [
    {
      id: "toolbar-actions",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Toolbar of icon buttons",
      description: "Search and close in a panel header. Each name says what the button does and to what.",
      html: `<forma-icon-button class="forma-component-tag">
  <div class="forma-cluster">
    <button type="button" class="forma-icon-button">${search}<span class="forma-visually-hidden">Search messages</span></button>
    <button type="button" class="forma-icon-button">${close}<span class="forma-visually-hidden">Close message panel</span></button>
  </div>
</forma-icon-button>`
    },
    {
      id: "toggle-and-link",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Pressed toggle and a link",
      description: "A favourite toggle in its pressed and unpressed states, and an icon-only link. The pressed button has a thicker border. The link is an `a` because it navigates.",
      html: `<forma-icon-button class="forma-component-tag">
  <div class="forma-cluster">
    <button type="button" class="forma-icon-button" aria-pressed="true">${star}<span class="forma-visually-hidden">Favourite</span></button>
    <button type="button" class="forma-icon-button" aria-pressed="false">${star}<span class="forma-visually-hidden">Favourite</span></button>
    <a class="forma-button forma-icon-button" href="#icon-button-toggle-and-link-search">${search}<span class="forma-visually-hidden">Open search page</span></a>
  </div>
</forma-icon-button>`
    },
    {
      id: "variants-and-disabled",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Variants and disabled",
      description: "The primary and destructive variants of [[button]] and a disabled icon button. The disabled button has a dashed border and is not focusable.",
      html: `<forma-icon-button class="forma-component-tag">
  <div class="forma-cluster">
    <button type="button" class="forma-icon-button" data-forma-variant="primary">${search}<span class="forma-visually-hidden">Run search</span></button>
    <button type="button" class="forma-icon-button" data-forma-variant="destructive">${close}<span class="forma-visually-hidden">Discard draft</span></button>
    <button type="button" class="forma-icon-button" disabled>${search}<span class="forma-visually-hidden">Search is unavailable</span></button>
  </div>
</forma-icon-button>`
    },
    {
      id: "phone-row-actions",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Phone row actions",
      description: "A row with a long title and two icon actions at phone width.",
      mobile: {
        height: 220,
        notes: [
          "Each icon button stays 44 by 44px; the row title wraps and the buttons keep their size and place.",
          "Neighbouring buttons are separated by the cluster gap so targets do not touch.",
          "The names are hidden text, so they scale with the user's text size and are read by assistive technology; nothing visible truncates."
        ]
      },
      html: `<forma-icon-button class="forma-component-tag">
  <div class="forma-cluster">
    <p>Quarterly regulatory submission review meeting notes and decisions</p>
    <button type="button" class="forma-icon-button">${search}<span class="forma-visually-hidden">Search within Quarterly regulatory submission review meeting notes</span></button>
    <button type="button" class="forma-icon-button">${close}<span class="forma-visually-hidden">Dismiss Quarterly regulatory submission review meeting notes</span></button>
  </div>
</forma-icon-button>`
    }
  ],
  api: {
    attributes: [
      { name: "type", on: "button", values: "button | submit | reset", default: "submit", description: "Set `type=\"button\"` unless the button submits a form." },
      { name: "aria-pressed", on: "button.forma-icon-button", values: "true | false", default: "absent", description: "Turns the button into a toggle; `true` adds a 3px border and a tint. The application flips it." },
      { name: "disabled", on: "button.forma-icon-button", values: "boolean", default: "absent", description: "Makes the button unavailable, with a dashed border." },
      { name: "data-forma-variant", on: "button.forma-icon-button", values: "primary | destructive", default: "absent", description: "The same variants as [[button]]." },
      { name: "href", on: "a.forma-icon-button", values: "URL", default: "—", description: "Use an `a` only when the control navigates." }
    ],
    hooks: {
      "forma-icon-button": "A square 44 by 44px minimum button or link with no horizontal padding that centres one icon.",
      "aria-pressed": "`true` on `.forma-icon-button` adds a 3px border and a tint, so the pressed state is not carried by colour alone."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves focus to and from the button." },
      { keys: "Enter / Space", action: "Activates a button; Enter follows a link (native behavior)." }
    ],
    events: []
  },
  states: [
    { name: "Default", how: "button.forma-icon-button", description: "Bordered square with the icon." },
    { name: "Pressed", how: "aria-pressed=\"true\"", description: "3px border and a tint." },
    { name: "Hover", how: ":hover", description: "The button tint; the size never changes." },
    { name: "Focus", how: ":focus-visible", description: "The shell's outline and halo." },
    { name: "Disabled", how: "disabled", description: "Dashed border, reduced opacity, not focusable." }
  ],
  accessibility: {
    forma: [
      "Keeps the native button, so name, role, focus and activation come from the browser.",
      "Provides a 44 by 44px target with real minimum sizes, so sub-pixel layout cannot round it down.",
      "Marks the pressed state with a thicker border as well as a tint, and keeps both in forced-colors mode.",
      "Inherits the icon's `currentColor`, so contrast follows the button's text colour."
    ],
    consumer: [
      "Provide an accessible name with `forma-visually-hidden` text or `aria-label`; an unnamed icon button is a defect.",
      "Mark the inner icon `aria-hidden=\"true\"`.",
      "Update `aria-pressed` when the state changes and announce the result if it is not otherwise visible."
    ]
  },
  responsive: [
    "A fixed minimum square that does not change with width.",
    "Place several in a wrapping [[cluster]] so they move to a new line instead of overflowing."
  ],
  motion: [
    "Hover and press change the surface using the shared perceptual transition of all buttons; the size and position never move. It is instant under reduced motion."
  ],
  guidance: {
    do: [
      "Name the action and its object in the hidden text.",
      "Use familiar icons from the Forma set."
    ],
    avoid: [
      "Icon buttons with no accessible name, or a name that describes the picture.",
      "Placing icon buttons so close that their 44px targets overlap."
    ]
  },
  related: [
    { slug: "button", note: "The labelled button and its variants." },
    { slug: "icon", note: "The decorative glyph used inside the button." },
    { slug: "chip", note: "A removable value uses a smaller remove button inside the chip." }
  ]
};
