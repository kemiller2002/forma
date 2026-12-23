export default {
  name: "Segmented control",
  category: "selection",
  behavior: "Native HTML",
  summary: "Radio-backed compact selection with visible selected and focus states; where supported, one light-inertial selection indicator travels between segments without delaying native selection.",
  owns: ["forma-segmented", "forma-segment"],
  purpose: {
    description: "A segmented control shows two to five short, mutually exclusive options side by side, with the chosen one filled. It is a native radio group: each `forma-segment` is a `label` wrapping a visually hidden `input type=\"radio\"`, and all radios share one `name`. The browser owns selection, arrow-key movement, form submission and reset. Forma draws the bordered track, the filled selected segment and the focus ring, and in browsers with CSS anchor positioning one indicator travels to the newly selected segment. The selection itself is always immediate.",
    useWhen: [
      "Users switch between a few short, mutually exclusive modes or views: density, units, list/board, day/week/month.",
      "All options should be visible at once and fit on one or two lines.",
      "The choice applies immediately or is submitted with a form as one value."
    ],
    avoidWhen: [
      "Options need descriptions or long labels: use [[choice-group]].",
      "More than about five options, or options that change often: use [[select]].",
      "Several options can be chosen together: use [[multi-choice]] or checkboxes; this control is single-select only.",
      "The segments switch between panels of content with tab semantics: use [[tabs]].",
      "The setting is on/off: use [[switch]]."
    ],
    characteristics: [
      "Selection is native radio state; `:checked` drives the filled segment.",
      "Each segment is at least 44px tall and the whole label is the hit target.",
      "The selected segment is shown by an inverse fill, not by color hue alone, and by system Highlight in forced-colors mode.",
      "On narrow screens (below 48rem) the control fills the width and segments wrap instead of shrinking."
    ]
  },
  examples: [
    {
      id: "calendar-range",
      title: "Calendar range picker",
      description: "Four short options with Week preselected. The fieldset legend names the choice, so screen readers announce \"Show, radio group\" and each option as \"Week, radio button, 2 of 4, checked\".",
      html: `<forma-segmented-control class="forma-component-tag">
  <fieldset class="forma-field">
    <legend class="forma-field__label">Show</legend>
    <div class="forma-segmented">
      <label class="forma-segment"><input type="radio" name="segmented-control-calendar-range" value="day"><span>Day</span></label>
      <label class="forma-segment"><input type="radio" name="segmented-control-calendar-range" value="week" checked><span>Week</span></label>
      <label class="forma-segment"><input type="radio" name="segmented-control-calendar-range" value="month"><span>Month</span></label>
      <label class="forma-segment"><input type="radio" name="segmented-control-calendar-range" value="year"><span>Year</span></label>
    </div>
  </fieldset>
</forma-segmented-control>`
    },
    {
      id: "no-default-heavy",
      title: "No default selection, heavier indicator",
      description: "A required choice with nothing preselected, so the user must decide. With no checked radio there is no indicator and no filled segment. `data-forma-motion-weight=\"heavy\"` gives the indicator a slower, more settled travel once a choice is made; weight is presentation only and says nothing about the options.",
      html: `<forma-segmented-control class="forma-component-tag">
  <fieldset class="forma-field">
    <legend class="forma-field__label">Billing cycle</legend>
    <p class="forma-field__description" id="segmented-control-no-default-heavy-help">Required. You can change this before your first invoice.</p>
    <div class="forma-segmented" data-forma-motion-weight="heavy">
      <label class="forma-segment"><input type="radio" name="segmented-control-no-default-heavy" value="monthly" required aria-describedby="segmented-control-no-default-heavy-help"><span>Monthly</span></label>
      <label class="forma-segment"><input type="radio" name="segmented-control-no-default-heavy" value="annual" aria-describedby="segmented-control-no-default-heavy-help"><span>Annual</span></label>
    </div>
  </fieldset>
</forma-segmented-control>`
    },
    {
      id: "mobile-wrapping-segments",
      title: "Wrapping segments on a phone",
      description: "Five options, one with a long label, at phone width. The control stretches to the full width and segments that do not fit move to a second row rather than shrinking below a usable size.",
      mobile: {
        height: 260,
        notes: [
          "Below 48rem `forma-segmented` takes the full inline size and each segment flexes from a `min(10rem, 100%)` basis, so segments share the width evenly.",
          "When the options do not fit on one row they wrap to further rows; nothing scrolls horizontally at 320px.",
          "Every segment keeps its 44px minimum height, and the whole segment label is the tap target.",
          "Wrapping changes only the visual rows. Arrow-key order and the radio group's order stay in source order."
        ]
      },
      html: `<forma-segmented-control class="forma-component-tag">
  <fieldset class="forma-field">
    <legend class="forma-field__label">Distance unit</legend>
    <div class="forma-segmented">
      <label class="forma-segment"><input type="radio" name="segmented-control-mobile-wrapping-segments" value="m" checked><span>Metres</span></label>
      <label class="forma-segment"><input type="radio" name="segmented-control-mobile-wrapping-segments" value="km"><span>Kilometres</span></label>
      <label class="forma-segment"><input type="radio" name="segmented-control-mobile-wrapping-segments" value="ft"><span>Feet</span></label>
      <label class="forma-segment"><input type="radio" name="segmented-control-mobile-wrapping-segments" value="mi"><span>Miles</span></label>
      <label class="forma-segment"><input type="radio" name="segmented-control-mobile-wrapping-segments" value="nmi"><span>Nautical miles</span></label>
    </div>
  </fieldset>
</forma-segmented-control>`
    }
  ],
  api: {
    attributes: [
      { name: "type", on: "input", values: "radio", default: "—", description: "Required. Each segment is a native radio." },
      { name: "name", on: "input", values: "string", default: "—", description: "Required and shared by every radio in one control; it makes them one exclusive group and is the submitted field name. Unique per control on the page." },
      { name: "value", on: "input", values: "string", default: "\"on\"", description: "Submitted value of the selected segment." },
      { name: "checked", on: "input", values: "boolean", default: "absent", description: "Initial selection. Omit on all radios when the user must make an active choice." },
      { name: "required", on: "input", values: "boolean", default: "absent", description: "Native constraint: the form cannot submit until one segment is selected. Put it on one radio of the group." },
      { name: "aria-describedby", on: "input", values: "id", default: "—", description: "Links help text to the options." },
      { name: "data-forma-motion-weight", on: ".forma-segmented", values: "light | standard | heavy", default: "light", description: "Perceived mass of the travelling indicator." }
    ],
    hooks: {
      "data-forma-variant": "`quiet` on the track: no border or fill; the options are plain text and the chosen one is bold with a rule under it. A light single-choice control for a minimal page.",
      "forma-segmented": "The track: an inline flex row with a functional border, secondary surface and a 2px inner gap. Also the anchor scope and host of the travelling indicator (`::before`).",
      "forma-segment": "One option: a label containing the radio and a text span. At least 44px tall; filled with the inverse surface when its radio is checked.",
      "data-forma-motion-weight": "Presentation-only perceived mass for the selection indicator: light (default for this control), standard or heavy. Never encodes importance or preference."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves focus into the group (to the checked segment, or the first when none is checked) and out of it. The group is one tab stop." },
      { keys: "Arrow Right / Arrow Down", action: "Moves to and selects the next segment, wrapping to the first (native radio behavior)." },
      { keys: "Arrow Left / Arrow Up", action: "Moves to and selects the previous segment, wrapping to the last." },
      { keys: "Space", action: "Selects the focused segment when none is selected yet." }
    ],
    events: [
      { name: "input / change", description: "Native events fired by the newly selected radio. Listen on the fieldset for change to apply a view or setting." }
    ],
    form: "Submits one name=value pair for the selected segment, nothing when none is selected. Supports required and native validity; form reset restores the initially checked segment."
  },
  states: [
    { name: "Unselected", how: "no checked radio", description: "Transparent segment on the secondary surface. With no checked radio in the group, no indicator is drawn." },
    { name: "Selected", how: ":checked radio", description: "Inverse (dark) surface with inverse text. With anchor positioning the fill is the travelling indicator; otherwise it is the segment's own background." },
    { name: "Focus", how: ":focus-visible on the radio", description: "Two-tone focus ring around the focused segment." },
    { name: "Pressed", how: ":active on the radio", description: "The label text scales to 97% while pressed; the segment (hit target) does not move." },
    { name: "Disabled", how: "disabled on a radio", description: "Native: cannot be selected or focused. No distinct visual treatment is provided." }
  ],
  accessibility: {
    forma: [
      "Keeps native radios as the focusable, labelled elements, so group semantics, position in set and arrow-key selection come from the platform.",
      "Keeps the radio topmost in the segment for direct and assistive hit-testing.",
      "Shows selection with a fill contrast (inverse surface) and, in forced-colors mode, Highlight/HighlightText with the indicator removed.",
      "Draws a visible focus ring on the segment that contains the focused radio."
    ],
    consumer: [
      "Wrap the control in a fieldset with a legend (or give the group an accessible name).",
      "Use short, parallel labels; move long explanations to help text linked with aria-describedby.",
      "Explain disabled options in text, since they are not visually distinct.",
      "If selecting a segment changes content elsewhere, make that change discoverable (for example a heading update or live region)."
    ]
  },
  responsive: [
    "From 48rem the control is inline-sized to its content (`display: inline-flex`, `max-inline-size: 100%`) and wraps if the container is narrower.",
    "Below 48rem it takes the full width and segments flex evenly from a `min(10rem, 100%)` basis, wrapping into additional rows.",
    "Segments never shrink below their 44px height and labels wrap instead of being truncated.",
    "Equal-width versus content-sized modes, icon segments and a horizontal-overflow strategy are not provided."
  ],
  motion: [
    "Where CSS anchor positioning with `anchor-scope` is supported, one indicator (`::before`) travels to the selected segment using the light inertial duration and damped easing (no overshoot), so it never implies a neighbouring option.",
    "`data-forma-motion-weight` changes the indicator's perceived mass; light is the default for this control.",
    "Segment background and text color change by perceptual interpolation; pressing compresses only the label text layer, never the hit target.",
    "Native selection is immediate. The indicator is presentation that follows the checked state and can be interrupted by the next selection.",
    "Without anchor positioning, under `prefers-reduced-motion: reduce`, and in forced-colors mode the indicator is removed and the checked segment's own fill is the complete presentation; press compression is also removed under reduced motion."
  ],
  guidance: {
    do: [
      "Keep labels to one or two words and roughly equal length.",
      "Preselect a sensible default only when one exists; leave all unchecked when the user must decide."
    ],
    avoid: [
      "Using a segmented control for navigation between pages or panels without tab semantics.",
      "Putting more options in than fit on two rows at 320px.",
      "Using motion weight to suggest one option is more important."
    ]
  },
  related: [
    { slug: "choice-group", note: "Use for single choices that need descriptions or longer labels." },
    { slug: "tabs", note: "Use when the options switch between panels of content." },
    { slug: "select", note: "Use for many options or options that change." },
    { slug: "switch", note: "Use for a single on/off setting." },
    { slug: "multi-choice", note: "Use when several options can be chosen together." }
  ]
};
