export default {
  name: "Data table",
  category: "data",
  behavior: "Native HTML",
  summary: "Styling for a semantic HTML table: captioned, with scoped headers, aligned numbers, row states, a total row, a row detail, a contained horizontal scroller and, on request, stacked records on a phone.",
  owns: ["forma-table", "forma-table-region"],
  purpose: {
    description: "A data table presents rows and columns of facts that a reader compares. Forma styles the native `table` and does not replace it: the `caption` names the table, `th scope=\"col\"` and `th scope=\"row\"` give every cell its headers, and `aria-sort` states the sort order. `forma-table` supplies spacing, a tinted header, row separators, tabular numerals, an end-aligned numeric column and a thick start edge on a selected or current row. The table sits in a `forma-table-region`, a named, keyboard-focusable scroll container, so a table wider than the screen scrolls inside its own box and never widens the page. Sorting, filtering and selection are application behavior; use [[data-grid]] when cells are edited or navigated like a spreadsheet.",
    useWhen: [
      "Showing a read-mostly set of records or figures that readers scan and compare.",
      "The columns have stable meanings, such as invoice, customer, status and amount.",
      "A semantic table with captions and scoped headers is enough and no grid keyboard model is needed."
    ],
    avoidWhen: [
      "Cells are focusable, editable or navigated with arrow keys: use [[data-grid]].",
      "Dense, ledger-style figures need fixed rows and reconciliation marks: use [[dense-ledger]].",
      "Layout only: tables are for data, not for arranging a page.",
      "Each record is better read as a labelled group of facts: use [[key-value-list]]."
    ],
    characteristics: [
      "The caption is the table's accessible name and is shown; `role=\"region\"` and `aria-labelledby` point the scroller at it.",
      "`data-forma-align=\"end\"` right-aligns (in left-to-right writing) numeric columns, which use tabular numerals; the alignment flips in right-to-left writing.",
      "`aria-sort` on a column header adds an arrow, so the order is not signalled by position or colour alone."
    ]
  },
  basicInteraction: { kind: "static", reasons: ["placeholder-navigation"] },
  examples: [
    {
      id: "selected-and-striped",
      title: "Selected row with striping",
      description: "A striped table where one row is the current record. The current row has a thick start edge and a tint, so it is not marked by colour alone.",
      html: `<forma-data-table class="forma-component-tag">
  <div class="forma-table-region" role="region" aria-labelledby="data-table-selected-and-striped-caption" tabindex="0">
    <table class="forma-table" data-forma-striped>
      <caption id="data-table-selected-and-striped-caption">Team capacity this sprint</caption>
      <thead>
        <tr>
          <th scope="col">Person</th>
          <th scope="col" aria-sort="ascending">Team</th>
          <th scope="col" data-forma-align="end">Days free</th>
        </tr>
      </thead>
      <tbody>
        <tr><th scope="row">Amara Okafor</th><td>Design</td><td data-forma-align="end">6</td></tr>
        <tr aria-selected="true"><th scope="row">Priya Raman</th><td>Engineering</td><td data-forma-align="end">4.5</td></tr>
        <tr><th scope="row">Tomas Berg</th><td>Engineering</td><td data-forma-align="end">8</td></tr>
        <tr><th scope="row">Lena Fischer</th><td>Support</td><td data-forma-align="end">2</td></tr>
      </tbody>
    </table>
  </div>
</forma-data-table>`
    },
    {
      id: "wide-table-scrolls",
      title: "Wide table in a scroll region",
      description: "Eight columns with long values. The region scrolls horizontally inside its own box and can be focused with the keyboard; the page does not scroll sideways.",
      html: `<forma-data-table class="forma-component-tag">
  <div class="forma-table-region" role="region" aria-labelledby="data-table-wide-table-scrolls-caption" tabindex="0">
    <table class="forma-table">
      <caption id="data-table-wide-table-scrolls-caption">Shipments awaiting customs clearance</caption>
      <thead>
        <tr>
          <th scope="col">Reference</th>
          <th scope="col">Origin</th>
          <th scope="col">Destination</th>
          <th scope="col">Carrier</th>
          <th scope="col">Declared contents</th>
          <th scope="col">Filed</th>
          <th scope="col">Hold reason</th>
          <th scope="col" data-forma-align="end">Value</th>
        </tr>
      </thead>
      <tbody>
        <tr><th scope="row">SHP-2026-0007781</th><td>Rotterdam, Netherlands</td><td>Chicago, United States</td><td>Meridian Freight</td><td>Temperature-controlled laboratory reagents</td><td>12 Nov 2026</td><td>Missing import licence for biological material</td><td data-forma-align="end">48,210.00</td></tr>
        <tr><th scope="row">SHP-2026-0007794</th><td>Shenzhen, China</td><td>Hamburg, Germany</td><td>Orient Link</td><td>Consumer electronics, assorted</td><td>14 Nov 2026</td><td>Tariff classification under review</td><td data-forma-align="end">112,904.75</td></tr>
      </tbody>
    </table>
  </div>
</forma-data-table>`
    },
    {
      id: "compact-density",
      title: "Compact density",
      description: "`data-forma-density=\"compact\"` on an ancestor shortens rows to the compact row height; in-cell links keep their own minimum target. Coarse pointers return to the comfortable height.",
      html: `<forma-data-table class="forma-component-tag">
  <section data-forma-density="compact" aria-label="Compact table">
    <div class="forma-table-region" role="region" aria-labelledby="data-table-compact-density-caption" tabindex="0">
      <table class="forma-table">
        <caption id="data-table-compact-density-caption">Recent sign-ins</caption>
        <thead>
          <tr><th scope="col">Account</th><th scope="col">Location</th><th scope="col" data-forma-align="end">Time</th></tr>
        </thead>
        <tbody>
          <tr><th scope="row">a.okafor</th><td>Lagos</td><td data-forma-align="end">09:12</td></tr>
          <tr><th scope="row">p.raman</th><td>Pune</td><td data-forma-align="end">08:47</td></tr>
          <tr><th scope="row">t.berg</th><td>Malmo</td><td data-forma-align="end">08:03</td></tr>
        </tbody>
      </table>
    </div>
  </section>
</forma-data-table>`
    },
    {
      id: "phone-long-labels",
      title: "Phone width with long labels",
      description: "A table with long, unbroken labels at phone width. Cell text breaks inside its cell and the region scrolls rather than the page.",
      mobile: {
        height: 320,
        notes: [
          "The table scrolls horizontally inside `forma-table-region`; the page never scrolls sideways. The region is focusable so keyboard users can scroll it.",
          "Cells break long words with `overflow-wrap`; headers wrap onto several lines.",
          "Keep the first column a row header so each cell still announces its row after scrolling.",
          "If a phone reader must compare many columns, offer a [[key-value-list]] per record instead of a wider table."
        ]
      },
      html: `<forma-data-table class="forma-component-tag">
  <div class="forma-table-region" role="region" aria-labelledby="data-table-phone-long-labels-caption" tabindex="0">
    <table class="forma-table">
      <caption id="data-table-phone-long-labels-caption">Document register</caption>
      <thead>
        <tr><th scope="col">Document</th><th scope="col">Owner</th><th scope="col" data-forma-align="end">Pages</th></tr>
      </thead>
      <tbody>
        <tr><th scope="row">Supercalifragilisticexpialidocious_regulatory_submission_v12_final</th><td>Compliance and regulatory affairs</td><td data-forma-align="end">214</td></tr>
        <tr><th scope="row">Annual report</th><td>Finance</td><td data-forma-align="end">96</td></tr>
      </tbody>
    </table>
  </div>
</forma-data-table>`
    }
  ],
  api: {
    attributes: [
      { name: "role", on: "div.forma-table-region", values: "region", default: "—", description: "Makes the scroller a landmark that is announced with the table's name." },
      { name: "aria-labelledby", on: "div.forma-table-region", values: "id of the caption", default: "—", description: "Names the region with the table's caption." },
      { name: "tabindex", on: "div.forma-table-region", values: "0", default: "—", description: "Lets keyboard users focus and scroll the region." },
      { name: "scope", on: "th", values: "col | row", default: "—", description: "Associates every data cell with its column and row headers." },
      { name: "aria-sort", on: "th", values: "ascending | descending", default: "—", description: "States the sort order of one column and adds an arrow after the header text. The application sorts the rows." },
      { name: "aria-selected", on: "tr", values: "true", default: "—", description: "Marks a selected row with a tint and a thick start edge." },
      { name: "aria-current", on: "tr", values: "true", default: "—", description: "Marks the row that is the current record, styled like a selected row." }
    ],
    hooks: {
      "forma-table__detail": "The `div` inside a detail row's single cell. It adds no width to the columns, so opening a row never moves them.",
      "forma-table": "The `table`: collapsed borders, tinted header, row separators, tabular numerals and logical text alignment.",
      "forma-table-region": "The scroll container: contains horizontal overflow and draws the outer border.",
      "data-forma-align": "`end` or `center` on a `th` or `td` aligns the cell's text; `end` suits numbers and flips in right-to-left writing.",
      "data-forma-striped": "On the table: tints every second body row.",
      "data-forma-narrow": "`stack` on the table: when its region is narrower than 40rem (`stack-early`: narrower than 64rem, for a table with many columns) each row becomes a stacked record and each cell shows its `data-label` beside its value (above it at very large text). Header cells that hold a control stay as a wrapping row; the others are hidden, so every cell needs a `data-label`. A cell with nothing in it is left out of the record. The region is measured, not the viewport. A word, figure or reference that fits its line is never split; a table that cannot shrink further scrolls inside its region.",
      "data-label": "On a `td` or row `th` of a table with `data-forma-narrow=\"stack\"`: the column name shown with the value when the table is stacked.",
      "data-forma-cell": "`keep` on a `th` or `td`: the cell's text stays on one line, for a reference number, a date or a code that would otherwise break at a hyphen or space. `bar` is described under meter.",
      "data-forma-row": "`detail` on the `tr` after a row: one `td` with `colspan` across the table, holding a `div.forma-table__detail`; show and hide the row with `hidden` and say so with `aria-expanded` on the button that opens it. `total` on a `tr` in `tbody` or `tfoot`: the strongest line of the table, with a heavier rule above it, larger and bolder text.",
    },
    keyboard: [
      { keys: "Tab", action: "Focuses the scroll region, then any links or buttons inside the cells." },
      { keys: "Arrow keys", action: "Scroll the focused region (native scrolling)." }
    ],
    events: []
  },
  states: [
    { name: "Default", how: "table.forma-table", description: "Header tinted, rows separated by a rule." },
    { name: "Sorted column", how: "aria-sort on th", description: "An arrow follows the header text." },
    { name: "Selected or current row", how: "aria-selected or aria-current on tr", description: "Tint plus a thick start edge." },
    { name: "Row hover", how: ":hover on tr", description: "Tint only; hover never changes layout." },
    { name: "Striped", how: "data-forma-striped", description: "Every second body row is tinted." }
  ],
  accessibility: {
    forma: [
      "Keeps the native table, so header-to-cell navigation, row and column counts and the caption are announced by assistive technology.",
      "Gives the scroll region a name and keyboard focus, so overflow content is reachable without a mouse.",
      "Marks sort order and the selected row with an arrow and a thick edge in addition to colour.",
      "Uses the paired secondary text colour on tinted rows and system colours for borders in forced-colors mode.",
      "Keeps links and buttons inside cells at a 44px minimum target (or the density target)."
    ],
    consumer: [
      "Always provide a `caption` and `scope` on every header cell.",
      "Update `aria-sort` and re-order rows together when the application sorts.",
      "Do not use a table for layout, and do not add `role=\"grid\"` unless you implement the grid keyboard model."
    ]
  },
  responsive: [
    "The table is 100% of its region's width; when its columns need more room the region scrolls horizontally.",
    "Cell text breaks long words instead of widening the column.",
    "`data-forma-density` on an ancestor controls row height; coarse pointers use the comfortable height."
  ],
  motion: [
    "No animation: hover and selection tints change instantly."
  ],
  guidance: {
    do: [
      "Put the record's name in a row header (`th scope=\"row\"`).",
      "Right-align numbers and keep units in the header."
    ],
    avoid: [
      "Hiding columns on small screens without another way to read them.",
      "Using colour alone to show status in a cell; write the status in text."
    ]
  },
  related: [
    { slug: "data-grid", note: "For sortable, selectable, keyboard-navigated grids; this entry only styles a read-mostly table." },
    { slug: "dense-ledger", note: "Fixed-row financial ledger with reconciliation marks." },
    { slug: "key-value-list", note: "The better phone alternative for one record's facts." }
  ]
};
