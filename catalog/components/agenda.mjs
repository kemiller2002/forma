const entry = ([time, datetime, title, detail, current]) => `      <li class="forma-agenda__entry"${current ? ` aria-current="true"` : ""}>
        <time class="forma-agenda__time" datetime="${datetime}">${time}</time>
        <div class="forma-agenda__body">
          <p class="forma-agenda__title">${title}</p>
          <p>${detail}</p>
        </div>
      </li>`;

const band = ([name, entries]) => `    <h3 class="forma-agenda__band">${name}</h3>
    <ol class="forma-agenda__list">
${entries.map(entry).join("\n")}
    </ol>`;

const agenda = (id, title, bands) => `<section class="forma-agenda" aria-labelledby="${id}">
    <h2 id="${id}">${title}</h2>
${bands.map(band).join("\n")}
  </section>`;

const clinic = [
  ["Morning", [
    ["08:40 to 09:00", "08:40", "Amara Okonkwo", "Follow-up, room 2", false],
    ["09:00 to 09:20", "09:00", "Leo Brandt", "New patient, room 1", true],
    ["09:20 to 10:00", "09:20", "Sofia Marin", "Procedure, room 3", false]
  ]],
  ["Afternoon", [
    ["13:30 to 14:00", "13:30", "Wen Li", "Review, room 2", false],
    ["14:00 to 14:20", "14:00", "Not booked", "Open for same-day requests", false]
  ]]
];

export default {
  name: "Agenda",
  category: "data",
  behavior: "Native HTML",
  summary: "A day's timetable: entries in time order, each with its time in a fixed column, grouped under bands such as Morning and Afternoon.",
  owns: ["forma-agenda"],
  purpose: {
    description: "An agenda lists what happens when. Each entry is a list item with a `time` in a start column and a body beside it; the times share one column so they can be scanned down the page. Bands (headings such as Morning, or a date) divide the list with a ruled, tinted bar. The entry happening now can carry `aria-current`, which adds a start border and a tint. The markup is headings and ordered lists, so the order and grouping are available without the styling. The agenda does not position entries by duration: an hour and ten minutes take the same space.",
    useWhen: [
      "A day of appointments, sessions or departures, read from top to bottom.",
      "A conference or class timetable grouped by part of the day or by date.",
      "A list where the time is what the reader looks for first."
    ],
    avoidWhen: [
      "Events that already happened, with who did what: use [[timeline]] or [[feed-item]].",
      "Choosing a date: use [[date-time-field]] or [[date-range]].",
      "Comparing several rooms or people side by side at the same times: use a [[data-table]] with times as row headers."
    ],
    characteristics: [
      "Times sit in one column in tabular figures; the body takes the rest.",
      "Bands are headings, so they appear in the page outline and can be navigated to.",
      "Below 24rem of its own width the time moves above the body; nothing scrolls sideways."
    ]
  },
  examples: [
    {
      id: "clinic-day",
      title: "A clinic day in two bands",
      description: "Morning and afternoon bands. The 09:00 entry is the current one and has a start border and tint.",
      html: `<forma-agenda class="forma-component-tag">
  ${agenda("agenda-clinic-title", "Tuesday 12 May", clinic)}
</forma-agenda>`
    },
    {
      id: "single-list",
      title: "One list without bands",
      description: "A short timetable needs no bands: the heading and one list.",
      html: `<forma-agenda class="forma-component-tag">
  <section class="forma-agenda" aria-labelledby="agenda-ferry-title">
    <h2 id="agenda-ferry-title">Ferry departures today</h2>
    <ol class="forma-agenda__list">
      <li class="forma-agenda__entry">
        <time class="forma-agenda__time" datetime="07:15">07:15</time>
        <div class="forma-agenda__body"><p class="forma-agenda__title">North pier to Harbour island</p><p>Vehicles and foot passengers</p></div>
      </li>
      <li class="forma-agenda__entry">
        <time class="forma-agenda__time" datetime="11:45">11:45</time>
        <div class="forma-agenda__body"><p class="forma-agenda__title">North pier to Harbour island</p><p>Foot passengers only</p></div>
      </li>
    </ol>
  </section>
</forma-agenda>`
    },
    {
      id: "phone-day",
      title: "A day on a phone",
      description: "The clinic day at 320px. The time column stays beside the body while there is room and moves above it when the agenda is narrower than 24rem.",
      mobile: {
        height: 560,
        notes: [
          "Under 24rem of the agenda's own width each entry becomes one column: time, then body.",
          "The time wraps between words rather than overflowing at 200% text.",
          "Entries are not controls. If an entry links to a detail page, make its title the link and keep 44px of height."
        ]
      },
      html: `<forma-agenda class="forma-component-tag">
  ${agenda("agenda-phone-title", "Tuesday 12 May", clinic)}
</forma-agenda>`
    }
  ],
  api: {
    attributes: [
      { name: "aria-current", on: ".forma-agenda__entry", values: "true | time", description: "Marks the entry happening now with a start border and a tint." },
      { name: "datetime", on: "time.forma-agenda__time", values: "a valid time or date-time", description: "The machine-readable start of the entry." }
    ],
    hooks: {
      "forma-agenda": "The container, usually a `section` with a heading. It is a size container for its entries.",
      "forma-agenda__band": "A heading that divides the agenda: a ruled, tinted bar with uppercase text.",
      "forma-agenda__list": "An `ol` of entries in time order.",
      "forma-agenda__entry": "One `li`: a time column and a body, separated from the next by a rule.",
      "forma-agenda__time": "The `time` element, in tabular figures.",
      "forma-agenda__body": "What happens at that time.",
      "aria-current": "On an entry, `true` or `time` draws the start border and tint of the entry happening now.",
      "forma-agenda__title": "The entry's main line, in a heavier weight."
    },
    keyboard: [],
    events: []
  },
  states: [
    { name: "Default", how: ".forma-agenda__entry", description: "Time and body in two columns with a rule below." },
    { name: "Current", how: "aria-current=\"true\" or \"time\" on the entry", description: "Thick start border and tinted surface." }
  ],
  accessibility: {
    forma: [
      "Uses headings and ordered lists, so the grouping, order and count are announced.",
      "Shows the current entry with a border as well as a tint, and keeps the border in forced-colors mode.",
      "Reflows to one column instead of scrolling when narrow or at 200% text."
    ],
    consumer: [
      "Choose band heading levels that follow the agenda's own heading.",
      "Write times in full (\"09:00 to 09:20\") and set `datetime`.",
      "Say in text when a slot is free; an empty row is not announced as available.",
      "Set `aria-current` on at most one entry."
    ]
  },
  responsive: [
    "Container query on the agenda: under 24rem the time stacks above the body.",
    "The time column is as wide as its longest time, at least 5.5rem."
  ],
  motion: [
    "No animation."
  ],
  guidance: {
    do: [
      "Keep entries in time order within each band.",
      "Use bands only when there are enough entries to need them."
    ],
    avoid: [
      "Encoding duration as row height: state the end time.",
      "Using a table when each time has one entry."
    ]
  },
  related: [
    { slug: "timeline", note: "Past events in order, with a connecting line." },
    { slug: "date-time-field", note: "Choosing a date and time." },
    { slug: "data-table", note: "Several resources compared at the same times." }
  ]
};
