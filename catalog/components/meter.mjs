const row = (day, kwh, share) => `      <tr>
        <th scope="row">${day}</th>
        <td data-forma-align="end">${kwh}</td>
        <td data-forma-cell="bar"><meter class="forma-meter" min="0" max="100" value="${share}">${share}%</meter></td>
      </tr>`;

const table = (id, rows) => `<div class="forma-table-region" role="region" aria-labelledby="${id}" tabindex="0">
    <table class="forma-table">
      <caption id="${id}">Daily electricity</caption>
      <thead>
        <tr>
          <th scope="col">Day</th>
          <th scope="col" data-forma-align="end">kWh</th>
          <th scope="col">Share of the highest day</th>
        </tr>
      </thead>
      <tbody>
${rows.map(([day, kwh, share]) => row(day, kwh, share)).join("\n")}
      </tbody>
    </table>
  </div>`;

export default {
  name: "Meter",
  category: "data",
  behavior: "Native HTML",
  summary: "A horizontal bar whose length comes from a number: the native meter element, drawn as a track and a filled bar, alone or in a table column.",
  owns: ["forma-meter", "forma-meter-group"],
  purpose: {
    description: "A meter shows a measurement against a known range: capacity used, a share of a total, a score out of a maximum. The markup is the native `meter` element with `min`, `max` and `value`; the browser draws the bar's length from those numbers, so no inline style, width class or script is needed. Forma draws a bordered track and a filled bar in the accent colour. In a table, a cell marked `data-forma-cell=\"bar\"` holds one meter per row, which makes a bar chart whose figures stay in the table as text.",
    useWhen: [
      "Showing how much of a fixed capacity is used: storage, seats, a budget.",
      "Comparing rows of a table by one number, with the figure beside each bar.",
      "Showing a score or reading against a known minimum and maximum."
    ],
    avoidWhen: [
      "Showing how far a task has run: use the [[progress-bar]].",
      "The value has no known maximum: show the number alone, with [[metric-card]] if it is a headline figure.",
      "The reader must compare many series or see a trend over time: that is a chart, which Forma does not draw."
    ],
    characteristics: [
      "The bar's length is the element's `value` between `min` and `max`; the page never sets a width.",
      "The figure is always present as text: in the neighbouring cell, in a label, and as the element's fallback content.",
      "The bar is one colour. It does not turn red or green; say what a value means in words."
    ]
  },
  examples: [
    {
      id: "bars-in-a-table",
      title: "Bars in a table column",
      description: "Each row has its figure as text and a meter for the same value as a share of the highest row. The bar column takes two fifths of the table.",
      html: `<forma-meter class="forma-component-tag">
  ${table("meter-table-caption", [["Mon 4", "1,640", 82], ["Tue 5", "1,220", 61], ["Wed 6", "2,001", 100], ["Thu 7", "380", 19]])}
</forma-meter>`
    },
    {
      id: "capacity",
      title: "Capacity used",
      description: "A single meter under the sentence that states the figure. The sentence labels the meter.",
      html: `<forma-meter class="forma-component-tag">
  <div class="forma-stack">
    <p id="meter-capacity-label">Storage used: 182 of 256 GB</p>
    <meter class="forma-meter" min="0" max="256" value="182" aria-labelledby="meter-capacity-label">182 of 256 GB</meter>
  </div>
</forma-meter>`
    },
    {
      id: "phone-bars",
      title: "Bars at phone width",
      description: "The same table in a narrow column. The bar column keeps a minimum length, and the region scrolls sideways if the three columns cannot fit.",
      mobile: {
        height: 320,
        notes: [
          "The bar cell never gets shorter than 6rem, so a small value is still visible as a bar.",
          "The figures stay in their own column as text; the bar is never the only place a value appears.",
          "Nothing here is a control, so no 44px target applies."
        ]
      },
      html: `<forma-meter class="forma-component-tag">
  ${table("meter-phone-caption", [["Mon 4", "1,640", 82], ["Wed 6", "2,001", 100], ["Thu 7", "380", 19]])}
</forma-meter>`
    }
  ],
  api: {
    attributes: [
      { name: "value", on: "meter.forma-meter", values: "number", description: "The reading. The browser computes the bar's length from it and the range." },
      { name: "min", on: "meter.forma-meter", values: "number", description: "The start of the range." },
      { name: "max", on: "meter.forma-meter", values: "number", description: "The end of the range." },
      { name: "data-forma-cell", on: "td or th in .forma-table", values: "bar", description: "A table cell that holds a meter: two fifths of the table's width, never under 6rem, with the meter centred on the row." }
    ],
    hooks: {
      "forma-meter": "The native `meter` element drawn as a full-width bordered track with a filled bar.",
      "forma-meter-group": "Wraps a meter and its target marker so the two lie over each other.",
      "data-forma-role": "`target` on a second `meter.forma-meter` inside a `.forma-meter-group`: draws only a vertical line where its `value` ends, the target the first meter is read against. Give it its own accessible name and say the target in the text.",
      "data-forma-cell": "On a cell of a [[data-table]], `bar` sizes the column for a meter."
    },
    keyboard: [],
    events: []
  },
  states: [
    { name: "Default", how: "meter.forma-meter with min, max and value", description: "Bordered track, filled to the value in the accent colour." },
    { name: "Empty", how: "value equal to min", description: "The track alone." },
    { name: "Full", how: "value equal to max", description: "The bar fills the track." }
  ],
  accessibility: {
    forma: [
      "Uses the native `meter` element, which exposes its value, minimum and maximum to assistive technology.",
      "Draws the track with a border that reaches 3:1 against the surface, so an empty meter is still visible.",
      "Falls back to the browser's own meter in forced-colors mode."
    ],
    consumer: [
      "Give every meter an accessible name: `aria-labelledby` a visible sentence, or a row header in a table.",
      "Show the figure as text near the bar; do not make the reader estimate it from the bar's length.",
      "Put the same figure inside the element as fallback content.",
      "Do not use a meter for task progress; assistive technology announces the two differently."
    ]
  },
  responsive: [
    "Fills the inline size of its container.",
    "In a table the bar cell keeps a 6rem minimum; the table region scrolls if the columns cannot fit.",
    "No breakpoints."
  ],
  motion: [
    "No animation: the bar is drawn at its value."
  ],
  guidance: {
    do: [
      "State the range in the label when it is not a percentage.",
      "Use one scale for every meter in a column, so the bars compare."
    ],
    avoid: [
      "Setting a width in a style attribute to fake a bar: set `value`.",
      "Using colour alone to say a value is too high."
    ]
  },
  related: [
    { slug: "progress-bar", note: "How far a task has run, not a measurement." },
    { slug: "data-table", note: "Holds one meter per row in a bar cell." },
    { slug: "metric-card", note: "A headline figure without a range." }
  ]
};
