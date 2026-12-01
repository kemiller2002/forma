export default {
  name: "Keyboard shortcut",
  category: "keyboard",
  behavior: "Native HTML",
  summary: "Key caps for a shortcut, built from native kbd elements, so the keys are read as text and the combination is shown with plus signs.",
  owns: ["forma-shortcut"],
  purpose: {
    description: "A keyboard shortcut display tells readers which keys trigger something. The markup is the native `kbd` element, one per key, inside a `span.forma-shortcut` that wraps if the combination is long; a literal `+` between keys is real text, so a screen reader reads \"Control plus K\". A single key may carry the class itself (`kbd.forma-shortcut`). Forma draws a key cap: a bordered, slightly raised box in the mono face, readable at any size. It only displays a shortcut; binding the keys and handling conflicts is application behavior.",
    useWhen: [
      "Documenting a shortcut in help text, a menu item or a tooltip.",
      "Showing the key that activates a command beside its name.",
      "Writing instructions that tell a reader to press specific keys."
    ],
    avoidWhen: [
      "Showing code, a command line or file names: use the `code-sample` or inline `code` text.",
      "The keys are the only way to reach a command: provide a visible control as well.",
      "Listing every command: use the [[command-palette]]."
    ],
    characteristics: [
      "Each key is a `kbd`; the keys are plain text, not images or icons, so they can be copied and translated.",
      "Spell out modifier names that differ by platform (\"Ctrl\" or \"Cmd\") and let the application choose which to render.",
      "The group wraps at narrow widths and a key never breaks in the middle."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["application-behavior"] },
  examples: [
    {
      id: "menu-item-shortcuts",
      title: "Shortcuts beside commands",
      description: "A definition list pairs each command with its shortcut. Combinations use plus signs between keys; a single key stands alone.",
      html: `<forma-keyboard-shortcut class="forma-component-tag">
  <dl class="forma-key-value-list">
    <div><dt>Open command palette</dt><dd><span class="forma-shortcut"><kbd>Ctrl</kbd>+<kbd>K</kbd></span></dd></div>
    <div><dt>Save changes</dt><dd><span class="forma-shortcut"><kbd>Ctrl</kbd>+<kbd>S</kbd></span></dd></div>
    <div><dt>Show all shortcuts</dt><dd><kbd class="forma-shortcut">?</kbd></dd></div>
  </dl>
</forma-keyboard-shortcut>`
    },
    {
      id: "long-combination",
      title: "Long combination",
      description: "A four-key combination inside a sentence. The group wraps between keys, never inside one.",
      html: `<forma-keyboard-shortcut class="forma-component-tag">
  <p>To reopen the last closed tab, press <span class="forma-shortcut"><kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Alt</kbd>+<kbd>T</kbd></span>, or choose <em>Reopen closed tab</em> from the history menu.</p>
</forma-keyboard-shortcut>`
    },
    {
      id: "phone-instructions",
      title: "Phone instructions",
      description: "Shortcut instructions at phone width, with arrow keys and a modifier.",
      mobile: {
        height: 220,
        notes: [
          "The caps keep their size and the group wraps onto a new line when it runs out of room.",
          "Keys are not targets; nothing here needs a 44px size.",
          "On a phone the keys are usually irrelevant. Hide shortcut hints from touch-only layouts in the application rather than shrinking them."
        ]
      },
      html: `<forma-keyboard-shortcut class="forma-component-tag">
  <p>With a keyboard attached, move a card with <span class="forma-shortcut"><kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>ArrowUp</kbd></span> or <span class="forma-shortcut"><kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>ArrowDown</kbd></span>.</p>
</forma-keyboard-shortcut>`
    }
  ],
  api: {
    attributes: [],
    hooks: {
      "forma-shortcut": "On a `span`: an inline wrapping group of key caps. On a `kbd`: one key cap. Descendant `kbd` elements are drawn as key caps."
    },
    keyboard: [],
    events: []
  },
  states: [
    { name: "Default", how: "kbd inside .forma-shortcut", description: "Bordered key cap with a thicker bottom edge." }
  ],
  accessibility: {
    forma: [
      "Uses the native `kbd` element and plain text, so keys are announced as words and can be copied.",
      "Pairs the key cap's text with the secondary-surface text colour, which reaches 4.5:1 on its tint.",
      "Keeps a visible border in forced-colors mode and scales with the user's text size."
    ],
    consumer: [
      "Write the plus signs between keys as text so a screen reader reads the combination.",
      "Use words for symbols that are not well announced, such as \"Shift\" rather than an arrow glyph.",
      "Do not rely on a shortcut as the only way to run a command."
    ]
  },
  responsive: [
    "Inline: the group wraps between keys when the line is full; a key never breaks internally.",
    "No breakpoints."
  ],
  motion: [
    "No animation: key caps are static."
  ],
  guidance: {
    do: [
      "Show the platform-appropriate modifier name.",
      "Place the shortcut after the command it triggers."
    ],
    avoid: [
      "Showing shortcuts that the application does not bind.",
      "Using key caps for decoration."
    ]
  },
  related: [
    { slug: "command-palette", note: "Lists commands with their shortcuts and runs them." },
    { slug: "menu", note: "Menu items often carry a shortcut beside the label." },
    { slug: "key-value-list", note: "Pairs each command with its shortcut." }
  ]
};
