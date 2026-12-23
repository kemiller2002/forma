const tile = ([label, face, held]) =>
  `    <li><button type="button" class="forma-tile" aria-pressed="${held ? "true" : "false"}" aria-label="${label}: ${face}${held ? ", held" : ""}"><span class="forma-tile__face">${face}</span><span class="forma-tile__label">${held ? "Held" : ""}</span></button></li>`;

const row = (name, tiles, attributes = "") => `<ul class="forma-tile-row"${attributes} role="list" aria-label="${name}">
${tiles.map(tile).join("\n")}
  </ul>`;

const dice = [["Die 1", 4, false], ["Die 2", 6, true], ["Die 3", 2, false], ["Die 4", 2, true], ["Die 5", 5, false]];

export default {
  name: "Toggle tile",
  category: "selection",
  behavior: "Native HTML",
  summary: "A large square button that shows one glyph and can be pressed to hold it, laid out in a row of equal tiles that fits a phone.",
  owns: ["forma-tile", "forma-tile-row"],
  purpose: {
    description: "A toggle tile is a `button` with `aria-pressed` whose face is a large square showing one character or short value: a die, a letter, a seat. A row of tiles (`ul.forma-tile-row`) keeps every tile at its set size and wraps onto another line when the column is too narrow, so a one-word label under a tile stays whole on a phone. The glyph scales with the tile. A pressed tile has a doubled border and a tinted face, and a label under the face says so in words. The application owns what pressing means and updates `aria-pressed`.",
    useWhen: [
      "A small fixed set of items the user keeps or releases, such as dice between rolls.",
      "Each item is best shown as one large glyph rather than a line of text.",
      "The pressed state must be visible from across a table, not only on focus."
    ],
    avoidWhen: [
      "Choosing one of several options: use [[choice-group]] or [[segmented-control]].",
      "The items need a sentence each: use [[multi-choice]].",
      "An on/off setting with a text label: use [[switch]] or a pressed [[button]]."
    ],
    characteristics: [
      "Every tile in a row is the same size; the row never scrolls and never wraps.",
      "Pressed is shown by border weight, surface and a word, never by colour alone.",
      "The face is square; the label sits below it and reserves its line whether or not it has text, so pressing a tile moves nothing."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["application-behavior"] },
  examples: [
    {
      id: "five-dice",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Five dice, two held",
      description: "A row of five tiles. Two are pressed: their faces have a doubled border and tint, and the word Held appears under them.",
      html: `<forma-toggle-tile class="forma-component-tag">
  ${row("Dice", dice)}
</forma-toggle-tile>`
    },
    {
      id: "large-tiles",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Large tiles and a disabled tile",
      description: "Three large tiles. The last is disabled, as when no rolls remain.",
      html: `<forma-toggle-tile class="forma-component-tag">
  <ul class="forma-tile-row" data-forma-size="large" style="--forma-tile-count: 3" role="list" aria-label="Letters">
    <li><button type="button" class="forma-tile" aria-pressed="true" aria-label="Letter 1: A, held"><span class="forma-tile__face">A</span><span class="forma-tile__label">Held</span></button></li>
    <li><button type="button" class="forma-tile" aria-pressed="false" aria-label="Letter 2: R"><span class="forma-tile__face">R</span><span class="forma-tile__label"></span></button></li>
    <li><button type="button" class="forma-tile" aria-pressed="false" aria-label="Letter 3: T" disabled><span class="forma-tile__face">T</span><span class="forma-tile__label"></span></button></li>
  </ul>
</forma-toggle-tile>`
    },
    {
      id: "phone-dice",
      interaction: { kind: "static", reasons: ["application-behavior"] },
      title: "Five dice on a phone",
      description: "The same five tiles in a 320px column. They keep their size and wrap onto a second line.",
      mobile: {
        height: 200,
        notes: [
          "Five tiles share the row, so each is about 50px wide at 320px: above the 44px target size.",
          "The glyph is sized from the tile, so it stays inside the face at 200% text.",
          "The label line is reserved, so holding a die does not move the row below."
        ]
      },
      html: `<forma-toggle-tile class="forma-component-tag">
  ${row("Dice on a phone", dice)}
</forma-toggle-tile>`
    }
  ],
  api: {
    attributes: [
      { name: "aria-pressed", on: "button.forma-tile", values: "true | false", description: "Whether the tile is held. The application sets it." },
      { name: "data-forma-size", on: ".forma-tile-row", values: "large", description: "Raises the largest tile size from 4.5rem to 6rem." },
      { name: "disabled", on: "button.forma-tile", values: "boolean", description: "The tile cannot be pressed." }
    ],
    hooks: {
      "forma-tile-row": "A `ul` or `div` that lays tiles out in equal columns and wraps when they do not fit.",
      "data-forma-shape": "`round` on the row or on one tile: the face is a circle, for a counter, stone or token.",
      "data-forma-face": "`text` on a tile: the face holds a short word or a number of two or three characters, at a smaller size, on one line.",
      "data-forma-pressed": "`lift` on the row: a pressed tile also rises above the others, like a card pulled from a hand.",
      "data-forma-taken": "On a tile: present with any value but `false` fills the face solid, for a place another player holds. Takes a true/false value directly. A `disabled` tile that is not taken is hatched: a place nobody may use.",
      "forma-tile": "A `button` holding a face and a label.",
      "forma-tile__face": "The bordered square that shows the glyph, sized from the tile's width.",
      "forma-tile__label": "The line under the face for a state word such as Held. Keep the element when it is empty.",
      "aria-pressed": "On a tile, `true` draws the held state: a doubled border and a tinted face.",
      "data-forma-size": "On the row, `large` raises the largest tile size to 6rem.",
      "--forma-tile-count": "On the row: the most tiles on one line. Default 5.",
      "--forma-tile-size": "On the row: the largest size of one tile. Default 4.5rem."
    },
    keyboard: [
      { keys: "Tab", action: "Moves to the next tile." },
      { keys: "Space or Enter", action: "Presses or releases the tile (native button behaviour; the application updates `aria-pressed`)." }
    ],
    events: []
  },
  states: [
    { name: "Default", how: "aria-pressed=\"false\"", description: "Single border, primary surface." },
    { name: "Pressed", how: "aria-pressed=\"true\"", description: "Doubled 4px border and a tinted face; put a word in the label." },
    { name: "Focus", how: ":focus-visible", description: "Focus ring around the face." },
    { name: "Disabled", how: "disabled", description: "Dashed border; not focusable." }
  ],
  accessibility: {
    forma: [
      "Uses a native `button`, so the tile is focusable and operable from the keyboard.",
      "Shows the pressed state by border weight and surface as well as the label word.",
      "Keeps every tile at its set size, at least 44px wide, and wraps the row when it does not fit.",
      "Keeps borders and the pressed state visible in forced-colors mode."
    ],
    consumer: [
      "Give each tile an accessible name that says which item it is, its value and whether it is held.",
      "Update `aria-pressed`, the label word and the accessible name together.",
      "Name the row with `aria-label` or `aria-labelledby`.",
      "Announce a change of every face (a roll) in a status region; the tiles themselves are not live."
    ]
  },
  responsive: [
    "The row divides its width equally; tiles shrink together and never wrap or scroll.",
    "Tiles stop growing at `--forma-tile-size`.",
    "No breakpoints."
  ],
  motion: [
    "No animation: the pressed state changes at once."
  ],
  guidance: {
    do: [
      "Set `--forma-tile-count` to the most tiles wanted on one line when it is not five.",
      "Keep the glyph to one or two characters."
    ],
    avoid: [
      "More tiles than fit at 44px each on a phone (six at 320px).",
      "Removing the empty label element: the row would jump when a tile is pressed."
    ]
  },
  related: [
    { slug: "button", note: "A pressed button with a text label." },
    { slug: "choice-group", note: "Choose one option described in text." },
    { slug: "segmented-control", note: "Choose one of a few short options." }
  ]
};
