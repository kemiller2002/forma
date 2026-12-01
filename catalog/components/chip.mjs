const closeIcon = `<span class="forma-icon" data-forma-icon="close"><svg xmlns="http://www.w3.org/2000/svg" class="forma-icon__svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"/></svg></span>`;

export default {
  name: "Chip",
  category: "selection",
  behavior: "Native HTML",
  summary: "A compact pill for an applied value, in three forms: static, removable with a remove button, or selectable with a native checkbox or radio.",
  owns: ["forma-chip", "forma-chip-list"],
  purpose: {
    description: "A chip is a short value in a pill: an applied filter, a recipient, a tag, or an option to toggle. A static chip is a `span`. A removable chip adds a `forma-chip__remove` button whose accessible name says what it removes. A selectable chip is a `label` around a native checkbox or radio (`forma-chip__input`) that fills the pill, so the whole chip is the target and the browser owns the checked state, form value and keyboard behavior. A checked chip shows a check mark and a thicker border, never colour alone. Chips sit in an unstyled `ul.forma-chip-list` that wraps. The application removes the value, applies the filter and decides what a selection means.",
    useWhen: [
      "Showing applied filters, recipients or tags that the reader can remove.",
      "Offering a short set of options to switch on or off, such as topic filters.",
      "Labelling an item with a short, user-meaningful value."
    ],
    avoidWhen: [
      "A label that never changes and is not interactive: use a [[badge]] or [[status-lozenge]].",
      "A mutually exclusive choice among a few larger options: use [[segmented-control]] or [[choice-group]].",
      "A long list of options: use a [[combobox]] or a [[menu]].",
      "Applied filters need a count and a clear-all action: use [[active-filter-summary]]."
    ],
    characteristics: [
      "Removable and selectable chips are at least 44px tall; the remove button is a 44 by 44px target.",
      "Long text wraps inside the chip; the list wraps onto new lines.",
      "The checked state adds a check mark and a 2px border as well as a tint, so it is visible without colour and in forced-colors mode."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["application-behavior"] },
  examples: [
    {
      id: "applied-filters",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Applied filters with remove buttons",
      description: "Filters above a results list. Each remove button names the filter it removes, so the buttons are distinguishable in a screen reader's button list. The application removes the chip and moves focus.",
      html: `<forma-chip class="forma-component-tag">
  <ul class="forma-chip-list" aria-label="Applied filters">
    <li>
      <span class="forma-chip">
        <span class="forma-chip__label">Owner: Priya Raman</span>
        <button type="button" class="forma-chip__remove" aria-label="Remove filter Owner: Priya Raman">${closeIcon}</button>
      </span>
    </li>
    <li>
      <span class="forma-chip">
        <span class="forma-chip__label">Status: Open</span>
        <button type="button" class="forma-chip__remove" aria-label="Remove filter Status: Open">${closeIcon}</button>
      </span>
    </li>
    <li><span class="forma-chip"><span class="forma-chip__label">Due this week</span></span></li>
  </ul>
</forma-chip>`
    },
    {
      id: "selectable-topics",
      title: "Selectable topics",
      description: "Checkbox chips that filter topics. The checkbox is native: Space toggles it, the form submits it, and the checked chip shows a check mark. One chip is disabled with a dashed border.",
      html: `<forma-chip class="forma-component-tag">
  <fieldset>
    <legend>Topics to follow</legend>
    <ul class="forma-chip-list">
      <li><label class="forma-chip"><input class="forma-chip__input" type="checkbox" name="selectable-topics" value="design" checked><span class="forma-chip__label">Design</span></label></li>
      <li><label class="forma-chip"><input class="forma-chip__input" type="checkbox" name="selectable-topics" value="engineering"><span class="forma-chip__label">Engineering</span></label></li>
      <li><label class="forma-chip"><input class="forma-chip__input" type="checkbox" name="selectable-topics" value="research" checked><span class="forma-chip__label">Research</span></label></li>
      <li><label class="forma-chip"><input class="forma-chip__input" type="checkbox" name="selectable-topics" value="archived" disabled><span class="forma-chip__label">Archived</span></label></li>
    </ul>
  </fieldset>
</forma-chip>`
    },
    {
      id: "long-labels",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Long labels",
      description: "A long recipient name and an unbroken address wrap inside their chips instead of widening the list.",
      html: `<forma-chip class="forma-component-tag">
  <ul class="forma-chip-list" aria-label="Recipients">
    <li>
      <span class="forma-chip">
        <span class="forma-chip__label">Dr. Anastasia Konstantinopoulou-Papadimitriou</span>
        <button type="button" class="forma-chip__remove" aria-label="Remove recipient Dr. Anastasia Konstantinopoulou-Papadimitriou">${closeIcon}</button>
      </span>
    </li>
    <li>
      <span class="forma-chip">
        <span class="forma-chip__label">regulatory.affairs.international@example-pharmaceuticals.example</span>
        <button type="button" class="forma-chip__remove" aria-label="Remove recipient regulatory.affairs.international@example-pharmaceuticals.example">${closeIcon}</button>
      </span>
    </li>
  </ul>
</forma-chip>`
    },
    {
      id: "phone-chips",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Phone chips",
      description: "Removable and selectable chips together at phone width.",
      mobile: {
        height: 280,
        notes: [
          "The list wraps onto new lines; a chip is never wider than the screen and its label wraps inside it.",
          "Removable and selectable chips are at least 44px tall, so the remove button and the whole selectable chip are comfortable touch targets.",
          "Gaps between chips keep neighbouring targets from overlapping.",
          "Orientation changes only change how many chips fit on a line."
        ]
      },
      html: `<forma-chip class="forma-component-tag">
  <div class="forma-stack">
    <ul class="forma-chip-list" aria-label="Applied filters">
      <li>
        <span class="forma-chip">
          <span class="forma-chip__label">Region: North America and Europe</span>
          <button type="button" class="forma-chip__remove" aria-label="Remove filter Region: North America and Europe">${closeIcon}</button>
        </span>
      </li>
    </ul>
    <ul class="forma-chip-list" aria-label="Show">
      <li><label class="forma-chip"><input class="forma-chip__input" type="checkbox" checked><span class="forma-chip__label">Open items</span></label></li>
      <li><label class="forma-chip"><input class="forma-chip__input" type="checkbox"><span class="forma-chip__label">Closed items</span></label></li>
    </ul>
  </div>
</forma-chip>`
    }
  ],
  api: {
    attributes: [
      { name: "aria-label", on: "ul.forma-chip-list, button.forma-chip__remove", values: "string", default: "—", description: "Names the list, and names what the remove button removes (\"Remove filter Status: Open\")." },
      { name: "type", on: "input.forma-chip__input", values: "checkbox | radio", default: "—", description: "Checkbox chips toggle independently; radio chips share a `name` and are mutually exclusive." },
      { name: "checked", on: "input.forma-chip__input", values: "boolean", default: "absent", description: "Initial selected state of a selectable chip." },
      { name: "disabled", on: "input.forma-chip__input", values: "boolean", default: "absent", description: "Makes a selectable chip unavailable, with a dashed border." }
    ],
    hooks: {
      "forma-chip": "The pill: a bordered, fully rounded inline flex container with a 2rem minimum height (2.75rem when removable, selectable or a link).",
      "forma-chip-list": "Unstyled wrapping `ul` of chips with a small gap.",
      "forma-chip__label": "The chip's text; wraps inside the chip.",
      "forma-chip__remove": "The remove button: a borderless 44 by 44px target at the end of the chip.",
      "forma-chip__input": "The native checkbox or radio of a selectable chip, stretched invisibly over the whole chip."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves between remove buttons and selectable chips." },
      { keys: "Space", action: "Toggles a focused checkbox chip, or selects a focused radio chip." },
      { keys: "Enter / Space", action: "Activates a focused remove button." },
      { keys: "Arrow keys", action: "Move and select within a group of radio chips (native radio behavior)." }
    ],
    events: [],
    form: "A selectable chip is a native checkbox or radio: it submits its `name` and `value` when checked and honors `disabled` and `form`."
  },
  states: [
    { name: "Static", how: "span.forma-chip", description: "Bordered pill with the value." },
    { name: "Removable", how: "button.forma-chip__remove", description: "A 44px remove button at the end of the chip." },
    { name: "Selected", how: "input:checked", description: "Check mark, 2px border and tint." },
    { name: "Focus", how: ":focus-visible on the input or button", description: "The shell's outline and halo, drawn around the whole chip for selectable chips." },
    { name: "Disabled", how: "input:disabled", description: "Dashed border and reduced opacity; not focusable." }
  ],
  accessibility: {
    forma: [
      "Uses native checkbox, radio and button elements, so state, name and keyboard behavior come from the browser.",
      "Shows the selected state with a check mark and a thicker border as well as a tint.",
      "Gives remove buttons and selectable chips a 44px minimum target, using real minimum sizes.",
      "Draws the focus indicator around the whole chip and keeps borders visible in forced-colors mode."
    ],
    consumer: [
      "Give every remove button an accessible name that includes the value it removes.",
      "After removing a chip, move focus to a sensible neighbour and announce the change in a polite live region.",
      "Put selectable chips in a `fieldset` with a `legend` so the group has a name."
    ]
  },
  responsive: [
    "The list is a wrapping flex row; each chip is as wide as its content up to the available width.",
    "Labels break long words inside the chip; there are no breakpoints."
  ],
  motion: [
    "No animation: selection, hover and removal change the chip instantly. Whether a removed chip fades out is up to the application."
  ],
  guidance: {
    do: [
      "Keep chip text short and put the field in it (\"Status: Open\").",
      "Use selectable chips for a small, parallel set of toggles."
    ],
    avoid: [
      "Making a static chip clickable with script: use a link, a button or a selectable chip.",
      "Putting a long sentence in a chip."
    ]
  },
  related: [
    { slug: "badge", note: "A static label for page metadata; not removable or selectable." },
    { slug: "status-lozenge", note: "A record or workflow state with a structural cue." },
    { slug: "active-filter-summary", note: "Adds the count and clear-all for applied filters." },
    { slug: "multi-choice", note: "Larger checkbox-backed choices with guidance text." }
  ]
};
