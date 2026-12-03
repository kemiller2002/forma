// The ring is an SVG projection of the value: the application writes the arc's
// stroke-dasharray ("<percent> 100") from the same value it gives <progress>.
const ring = (percent) => `<svg class="forma-progress-circle__ring" viewBox="0 0 40 40" aria-hidden="true" focusable="false">
      <circle class="forma-progress-circle__track" cx="20" cy="20" r="16" pathLength="100"/>
      <circle class="forma-progress-circle__arc" cx="20" cy="20" r="16" pathLength="100"${percent === null ? "" : ` stroke-dasharray="${percent} 100"`}/>
    </svg>`;

export default {
  name: "Progress circle",
  category: "feedback",
  behavior: "Native HTML",
  summary: "Determinate progress drawn as a ring beside a label and a textual value, backed by a native progress element; the indeterminate form is a dashed ring with explicit text.",
  owns: ["forma-progress-circle"],
  purpose: {
    description: "A progress circle shows how far a task has got in a compact, square space, such as a card, a list row or a toolbar. A visually hidden native `progress` element carries the role, value and range, exactly as in [[progress-bar]]. The ring beside the text is a decorative SVG drawn from the same authoritative value: the application writes the arc's `stroke-dasharray` as the percentage followed by 100, against `pathLength=\"100\"`. Forma never sets the dash array and declares no transition, so the ring shows what the application reported, never more. The arc is twice as thick as the track, so its extent is visible without colour, and the visible value states the amount in words. Without a `value` the native element is indeterminate: the arc is hidden, the track is dashed and the text says the total is not known; nothing spins.",
    useWhen: [
      "Progress belongs in a compact square space, such as a card corner, a list row or beside an upload thumbnail.",
      "Several items progress at once and each needs its own small indicator.",
      "A completion score is better read as a share of a whole, such as profile setup completion."
    ],
    avoidWhen: [
      "There is room for a full-width bar: use [[progress-bar]], which shows small increments more precisely.",
      "Nothing is known about the amount of work and activity matters: use [[spinner]].",
      "The value is a measurement in a range, such as storage used: use [[measure]].",
      "Progress through named steps: use [[steps]]."
    ],
    characteristics: [
      "The native `progress` element is the accessible progressbar; the ring is hidden from assistive technology.",
      "The ring starts at the top and fills clockwise; a value of 0 draws no arc, and the cap is square so the arc never extends past the value.",
      "The visible value is text (\"420 of 1,000 messages\"), so the amount is available without reading the ring.",
      "Two sizes: 2.5rem by default and 4rem with `data-forma-size=\"large\"`, both in rem so they grow with text size."
    ]
  },
  examples: [
    {
      id: "upload-list",
      title: "Uploads in a list",
      description: "Three files uploading at once, each with its own circle: finished, in progress, and waiting at zero. Each native element is named by its row's label.",
      html: `<forma-progress-circle class="forma-component-tag">
  <ul class="forma-stack" aria-label="Uploads">
    <li class="forma-progress-circle">
    ${ring(100)}
      <div class="forma-progress-circle__text">
        <span class="forma-progress-circle__label" id="progress-circle-upload-list-a">site-plan.pdf</span>
        <span class="forma-progress-circle__value">Complete: 2.4 of 2.4 MB</span>
      </div>
      <progress class="forma-progress-circle__native" value="2.4" max="2.4" aria-labelledby="progress-circle-upload-list-a">100%</progress>
    </li>
    <li class="forma-progress-circle">
    ${ring(37)}
      <div class="forma-progress-circle__text">
        <span class="forma-progress-circle__label" id="progress-circle-upload-list-b">survey-photos.zip</span>
        <span class="forma-progress-circle__value">31 of 84 MB</span>
      </div>
      <progress class="forma-progress-circle__native" value="31" max="84" aria-labelledby="progress-circle-upload-list-b">37%</progress>
    </li>
    <li class="forma-progress-circle">
    ${ring(0)}
      <div class="forma-progress-circle__text">
        <span class="forma-progress-circle__label" id="progress-circle-upload-list-c">contract-signed.pdf</span>
        <span class="forma-progress-circle__value">Waiting</span>
      </div>
      <progress class="forma-progress-circle__native" value="0" max="1" aria-labelledby="progress-circle-upload-list-c">Waiting</progress>
    </li>
  </ul>
</forma-progress-circle>`
    },
    {
      id: "total-unknown",
      title: "Total not yet known",
      description: "The native element has no `value`, so it is indeterminate. The arc is hidden and the track is dashed; the text states that the total is not yet known. When the total arrives, the application adds `value` and the arc's dash array.",
      html: `<forma-progress-circle class="forma-component-tag">
  <div class="forma-progress-circle">
    ${ring(null)}
    <div class="forma-progress-circle__text">
      <span class="forma-progress-circle__label" id="progress-circle-total-unknown-label">Scanning archive</span>
      <span class="forma-progress-circle__value">Total not yet known</span>
    </div>
    <progress class="forma-progress-circle__native" aria-labelledby="progress-circle-total-unknown-label">Scanning</progress>
  </div>
</forma-progress-circle>`
    },
    {
      id: "large-setup",
      title: "Large: account setup",
      description: "The large size beside a card heading. The value is written as steps, which is the user's unit, and the ring shows the share completed.",
      html: `<forma-progress-circle class="forma-component-tag">
  <div class="forma-progress-circle" data-forma-size="large">
    ${ring(60)}
    <div class="forma-progress-circle__text">
      <span class="forma-progress-circle__label" id="progress-circle-large-setup-label">Account setup</span>
      <span class="forma-progress-circle__value">3 of 5 steps done</span>
    </div>
    <progress class="forma-progress-circle__native" value="3" max="5" aria-labelledby="progress-circle-large-setup-label">60%</progress>
  </div>
</forma-progress-circle>`
    },
    {
      id: "phone-sync",
      title: "Sync on a phone",
      description: "A long label and value at phone width.",
      mobile: {
        height: 200,
        notes: [
          "The ring keeps its size and never shrinks; the label and value wrap beside it.",
          "Nothing scrolls sideways at 320px.",
          "The circle has no touch interaction; Pause or Cancel is a separate button.",
          "Orientation changes only how much text fits on a line."
        ]
      },
      html: `<forma-progress-circle class="forma-component-tag">
  <div class="forma-progress-circle">
    ${ring(68)}
    <div class="forma-progress-circle__text">
      <span class="forma-progress-circle__label" id="progress-circle-phone-sync-label">Syncing the shared regional finance mailbox</span>
      <span class="forma-progress-circle__value">6,812 of 10,000 messages</span>
    </div>
    <progress class="forma-progress-circle__native" value="6812" max="10000" aria-labelledby="progress-circle-phone-sync-label">68%</progress>
  </div>
</forma-progress-circle>`
    }
  ],
  api: {
    attributes: [
      { name: "value", on: "progress.forma-progress-circle__native", values: "number from 0 to max", default: "absent (indeterminate)", description: "The authoritative amount done. Omit it for the indeterminate state." },
      { name: "max", on: "progress.forma-progress-circle__native", values: "positive number", default: "1", description: "The total, in the real unit." },
      { name: "aria-labelledby", on: "progress.forma-progress-circle__native", values: "id of .forma-progress-circle__label", default: "—", description: "Names the progressbar from the visible label." },
      { name: "stroke-dasharray", on: "circle.forma-progress-circle__arc", values: "\"<percent> 100\"", default: "—", description: "The ring's projection of value/max as a percentage. Both circles carry `pathLength=\"100\"`, so the dash array is a share of the circumference. Written by the application with `value`; omitted when indeterminate." },
      { name: "aria-hidden", on: "svg.forma-progress-circle__ring", values: "true", default: "—", description: "Hides the decorative ring; the native element carries the value." }
    ],
    hooks: {
      "forma-progress-circle": "Root flex row: the ring, then the text, with the native element hidden.",
      "forma-progress-circle__ring": "The SVG ring, a fixed square in rem, rotated so the arc starts at the top.",
      "forma-progress-circle__track": "The full circle behind the arc: thin, in the subtle border colour; dashed when indeterminate.",
      "forma-progress-circle__arc": "The filled part: twice the track's thickness, in the active control colour, with square ends.",
      "forma-progress-circle__text": "Label above value; wraps beside the ring.",
      "forma-progress-circle__label": "Bold label naming the task; referenced by the native element.",
      "forma-progress-circle__value": "Secondary, monospace text stating the amount.",
      "forma-progress-circle__native": "The native `progress` element, visually hidden; it is the accessible progressbar.",
      "--forma-progress-circle-size": "Width and height of the ring (2.5rem; 4rem when large).",
      "data-forma-size": "`large` draws a 4rem ring; absent is 2.5rem."
    },
    keyboard: [
      { keys: "—", action: "Not focusable and not interactive. Screen readers expose the native progressbar with its value." }
    ],
    events: [
      { name: "—", description: "None. The application sets `value` and the arc's dash array together as updates arrive." }
    ],
    form: "The progress element does not submit a value or take part in form validation."
  },
  states: [
    { name: "Determinate", how: "value and max on progress; stroke-dasharray on the arc", description: "The arc fills to the reported share at once, with no interpolation." },
    { name: "Empty", how: "value=\"0\"; stroke-dasharray=\"0 100\"", description: "Only the track; determinate, not indeterminate." },
    { name: "Complete", how: "value equals max; stroke-dasharray=\"100 100\"", description: "A full ring. State completion in the value text too." },
    { name: "Indeterminate", how: "no value attribute", description: "Arc hidden, dashed track, and text saying the total is not known." }
  ],
  accessibility: {
    forma: [
      "Uses a native `progress` element for role, value and range, and hides the decorative ring.",
      "Makes the arc twice as thick as the track, so its extent is visible without colour; arc colours meet 3:1 against the track and the page in every theme.",
      "Draws track and arc in system colours in forced-colors mode.",
      "Never animates the ring, so it cannot show more progress than was reported."
    ],
    consumer: [
      "Label every native element through `aria-labelledby`.",
      "Write `value`, the arc's dash array and the value text together, so they never disagree.",
      "Only set a complete value when the application has confirmed completion.",
      "Announce milestones in a separate `role=\"status\"` region at sensible intervals; the circle is not a live region."
    ]
  },
  responsive: [
    "The ring keeps its size; the text beside it wraps.",
    "No breakpoints; place several circles in a [[stack]] for parallel work."
  ],
  motion: [
    "No animation: each new value is drawn immediately, so the ring cannot lag or overshoot.",
    "The indeterminate state is static by design; use [[spinner]] when activity must be visible.",
    "Reduced-motion preferences therefore need no special handling."
  ],
  guidance: {
    do: [
      "State the amount in the user's unit in the value text.",
      "Switch from indeterminate to determinate as soon as the total is known."
    ],
    avoid: [
      "Adding a CSS transition to the arc, which could show more progress than has happened.",
      "A rounded line cap, which draws past the value and shows a dot at zero."
    ]
  },
  related: [
    { slug: "progress-bar", note: "The same contract as a full-width bar; more precise for small increments." },
    { slug: "spinner", note: "Activity with no amount at all." },
    { slug: "measure", note: "A value within a range, not task completion." },
    { slug: "steps", note: "Named, ordered steps rather than a share." }
  ]
};
