export default {
  name: "Price",
  category: "data",
  behavior: "Native HTML",
  summary: "An amount of money made easy to pick out: a heavy figure that never breaks inside the number, with an optional unit and an optional earlier price.",
  owns: ["forma-price"],
  purpose: {
    description: "A price is a `p` or `span` with the amount in `.forma-price__amount`. The amount is larger and heavier than the text around it, uses tabular figures, and does not wrap inside the number, so \"£93.75\" is never split across lines. A unit (\"each\", \"per month\") and an earlier price (a `del` with a hidden word saying it is the old price) can sit beside it and wrap below it when there is no room. The same treatment marks the amount in a total.",
    useWhen: [
      "The price on a product card or a plan.",
      "The price of the option a person has just chosen.",
      "A total the reader must find at a glance."
    ],
    avoidWhen: [
      "A headline figure that is not money: use [[metric-card]].",
      "A column of amounts in a table: end-align the column and mark the total row in the [[data-table]].",
      "A figure with a change against a comparison: use [[metric-value-change]]."
    ],
    characteristics: [
      "The amount is sized relative to its surroundings (1.375em, or 2em with `data-forma-size=\"large\"`).",
      "The number and its currency sign stay on one line; the unit may wrap below.",
      "The earlier price is struck through and also named in words for assistive technology."
    ]
  },
  examples: [
    {
      id: "card-price",
      title: "Price with a unit",
      description: "An amount and its unit, as on a product card.",
      html: `<forma-price class="forma-component-tag">
  <p class="forma-price"><span class="forma-price__amount">£14.50</span> <span class="forma-price__unit">per 2 litre pot</span></p>
</forma-price>`
    },
    {
      id: "reduced-price",
      title: "Reduced price",
      description: "The current amount with the earlier price struck through. Hidden words say which is which.",
      html: `<forma-price class="forma-component-tag">
  <p class="forma-price" data-forma-size="large"><span class="forma-visually-hidden">Now </span><span class="forma-price__amount">£28.00</span> <del class="forma-price__was"><span class="forma-visually-hidden">was </span>£35.00</del></p>
</forma-price>`
    },
    {
      id: "phone-price",
      title: "On a phone",
      description: "A large amount with a long unit in a 320px column. The unit wraps below; the amount does not break.",
      mobile: {
        height: 180,
        notes: [
          "The amount never wraps inside the number, at any width or text size.",
          "The unit moves to the next line when the two do not fit.",
          "Nothing here is a control."
        ]
      },
      html: `<forma-price class="forma-component-tag">
  <p class="forma-price" data-forma-size="large"><span class="forma-price__amount">£1,293.75</span> <span class="forma-price__unit">for the season, delivery included</span></p>
</forma-price>`
    }
  ],
  api: {
    attributes: [
      { name: "data-forma-size", on: ".forma-price", values: "large", description: "Doubles the amount's size, for a page's main price or a total." }
    ],
    hooks: {
      "forma-price": "A `p` or `span` that holds the amount and what goes with it on a shared baseline.",
      "forma-price__amount": "The amount: heavy, tabular and unbreakable.",
      "forma-price__unit": "What the amount is for: a smaller, secondary phrase.",
      "forma-price__was": "A `del` holding an earlier price, struck through.",
      "data-forma-size": "On the price, `large` doubles the amount."
    },
    keyboard: [],
    events: []
  },
  states: [
    { name: "Default", how: ".forma-price with .forma-price__amount", description: "A heavy amount at 1.375em." },
    { name: "Large", how: "data-forma-size=\"large\"", description: "The amount at 2em." },
    { name: "Reduced", how: "del.forma-price__was beside the amount", description: "The earlier price, struck through, after the current one." }
  ],
  accessibility: {
    forma: [
      "Pairs the amount with the primary text colour and the unit with the secondary text colour, both 4.5:1 or more.",
      "Keeps the number whole, so a screen magnifier user never sees half an amount.",
      "Scales with the user's text size."
    ],
    consumer: [
      "Write the currency in the text; do not rely on position or colour.",
      "When you show an earlier price, add hidden words such as \"was\" and \"now\": a strike-through is not announced.",
      "Do not use the price treatment for figures that are not amounts of money."
    ]
  },
  responsive: [
    "Inline: wraps between the amount, the earlier price and the unit, never inside the number.",
    "No breakpoints."
  ],
  motion: [
    "No animation."
  ],
  guidance: {
    do: [
      "Use one large price per view.",
      "State the unit when the amount is per item or per period."
    ],
    avoid: [
      "Showing a price in a colour that carries a status meaning.",
      "Striking through a price with no current price beside it."
    ]
  },
  related: [
    { slug: "metric-card", note: "A headline figure that is not money." },
    { slug: "data-table", note: "Columns of amounts, with a total row." },
    { slug: "card-grid", note: "Aligned rows keep prices level across cards." }
  ]
};
