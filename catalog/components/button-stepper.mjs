const stepper = (name, value, { atMinimum = false } = {}) => `<div class="forma-button-stepper" role="group" aria-label="${name}">
      <button type="button" aria-label="Decrease ${name.toLowerCase()}"${atMinimum ? " disabled" : ""}>&minus;</button>
      <output aria-live="polite">${value}</output>
      <button type="button" aria-label="Increase ${name.toLowerCase()}">+</button>
    </div>`;

export default {
  name: "Button stepper",
  category: "forms",
  behavior: "Native HTML",
  summary: "A value between a decrease button and an increase button, for a small count the application changes one step at a time.",
  owns: ["forma-button-stepper"],
  purpose: {
    description: "A button stepper is a group of two native buttons around an `output`. Each press asks the application to change the value by one step, and the application writes the new value into the `output`. There is no text input: the value cannot be typed, so it suits small counts such as a basket quantity or a number of guests. The buttons are 44px squares, the value sits between them in tabular figures, and the three share one height.",
    useWhen: [
      "A small whole number changed a step at a time: a quantity, a party size.",
      "The application owns the value and applies each change itself, for example to reprice a basket.",
      "Typing a number would be slower than one or two presses."
    ],
    avoidWhen: [
      "The value can be large or must be typed: use [[numeric-stepper]], which is a native number input.",
      "Choosing a position on a scale: use [[slider]].",
      "The value belongs in a form submitted without script: use [[numeric-stepper]]."
    ],
    characteristics: [
      "Three parts in one row: decrease, value, increase. They never wrap.",
      "The value is an `output`; with `aria-live=\"polite\"` a change is announced.",
      "A button at its limit is `disabled`, not hidden, so the group keeps its size."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["application-behavior"] },
  examples: [
    {
      id: "basket-quantity",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Quantity in a basket line",
      description: "A quantity of 2 with both buttons enabled, labelled by the visible word before it.",
      html: `<forma-button-stepper class="forma-component-tag">
  <div class="forma-cluster">
    <span id="button-stepper-basket-label">Quantity</span>
    <div class="forma-button-stepper" role="group" aria-labelledby="button-stepper-basket-label">
      <button type="button" aria-label="Decrease quantity">&minus;</button>
      <output aria-live="polite">2</output>
      <button type="button" aria-label="Increase quantity">+</button>
    </div>
  </div>
</forma-button-stepper>`
    },
    {
      id: "at-minimum",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "At the minimum",
      description: "The value is 1 and cannot go lower, so the decrease button is disabled.",
      html: `<forma-button-stepper class="forma-component-tag">
  <div class="forma-stack">
    ${stepper("Guests", 1, { atMinimum: true })}
  </div>
</forma-button-stepper>`
    },
    {
      id: "phone-quantity",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "On a phone",
      description: "The stepper in a 320px column with a three-digit value.",
      mobile: {
        height: 160,
        notes: [
          "Both buttons are 44px squares at every width.",
          "The value column grows with the number; the group never wraps.",
          "At 200% text the buttons grow with the text and stay square."
        ]
      },
      html: `<forma-button-stepper class="forma-component-tag">
  <div class="forma-stack">
    ${stepper("Seedlings", 120)}
  </div>
</forma-button-stepper>`
    }
  ],
  api: {
    attributes: [
      { name: "role", on: ".forma-button-stepper", values: "group", description: "Groups the three parts under one name given by `aria-label` or `aria-labelledby`." },
      { name: "disabled", on: "button", values: "boolean", description: "The value is at its limit in that direction." },
      { name: "aria-live", on: "output", values: "polite", description: "Announces the new value after a press." }
    ],
    hooks: {
      "forma-button-stepper": "A `div` holding, in order, a decrease `button`, an `output` and an increase `button`."
    },
    keyboard: [
      { keys: "Tab", action: "Moves between the two buttons." },
      { keys: "Space or Enter", action: "Presses the focused button (native button behaviour; the application changes the value)." }
    ],
    events: []
  },
  states: [
    { name: "Default", how: ".forma-button-stepper", description: "Two square buttons with the value between them." },
    { name: "At a limit", how: "disabled on one button", description: "That button has the disabled treatment and cannot be focused." }
  ],
  accessibility: {
    forma: [
      "Uses native `button` and `output` elements, so presses and the value are exposed without script.",
      "Keeps each button at least 44px by 44px.",
      "Draws the value's border and the buttons' borders at 3:1 or more, and keeps them in forced-colors mode."
    ],
    consumer: [
      "Name each button for what it changes (\"Increase quantity\"), not with the plus or minus sign alone.",
      "Name the group, and include the item when several steppers are on the page (\"Quantity, hydrangea\").",
      "Write the new value into the `output` after every press and disable a button at its limit.",
      "If focus is on a button when it becomes disabled, move focus to the other button."
    ]
  },
  responsive: [
    "Inline: as wide as its two buttons and its value.",
    "No breakpoints; it does not wrap."
  ],
  motion: [
    "No animation."
  ],
  guidance: {
    do: [
      "Use it for values a person reaches in a few presses.",
      "Show the unit or the word for the value beside the group."
    ],
    avoid: [
      "Using it for a value that needs typing.",
      "Removing a button at a limit instead of disabling it."
    ]
  },
  related: [
    { slug: "numeric-stepper", note: "A native number input that can be typed into and submitted." },
    { slug: "slider", note: "A position on a continuous scale." },
    { slug: "button", note: "The buttons take the standard button treatment." }
  ]
};
