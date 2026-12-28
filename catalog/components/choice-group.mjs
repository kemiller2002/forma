export default {
  name: "Choice group",
  category: "selection",
  behavior: "Native HTML",
  summary: "Semantic single-choice option cards with a bold primary label and optional supporting text, backed by native radios.",
  owns: ["forma-choice-group", "forma-choice"],
  purpose: {
    description: "A choice group asks one question and offers a short list of mutually exclusive answers, each shown as a full-width card with a label and an optional description. It is a native `fieldset` with a `legend` and one `input type=\"radio\"` per `forma-choice` label; all radios share a `name`. Forma hides the native radio visually, draws its own round indicator, and fills the selected card. The browser owns selection, arrow keys, required validation, submission and reset. The same `forma-choice` card is reused with checkboxes by [[multi-choice]] and with media by [[image-choice]].",
    useWhen: [
      "One answer must be picked from two to about seven options.",
      "Each option benefits from a sentence of explanation.",
      "The question is part of a form, survey or setup flow where options should be compared in a vertical list."
    ],
    avoidWhen: [
      "The options are short modes that fit side by side: use [[segmented-control]].",
      "Several answers may be picked: use [[multi-choice]].",
      "The options are ordered agreement, frequency or rating steps: use [[ordinal-scale]].",
      "The answer is yes/no and Unanswered must stay distinct: use [[binary-choice]].",
      "There are many options or they come from data: use [[select]] or [[combobox]]."
    ],
    characteristics: [
      "Each card is the whole hit target and is at least 3.25rem tall.",
      "Selection is shown by a filled dot in the indicator plus an accent border and surface change, not by color alone.",
      "The native radio stays in the card, topmost for hit-testing, and carries focus, name and state.",
      "Cards stack vertically at every width; long text wraps inside the card. Cards grow with wrapped text after resizing or text enlargement, keeping the marker centered beside the whole content block."
    ]
  },
  examples: [
    {
      id: "validation-error",
      title: "Validation error",
      description: "The user tried to continue without answering. The application renders a [[validation-message]] after the options and links it to the fieldset with aria-describedby, so it is announced with the group. Forma does not detect the error; the native required constraint and the application's message do.",
      html: `<forma-choice-group class="forma-component-tag">
  <fieldset class="forma-choice-group" aria-describedby="choice-group-validation-error-message">
    <legend class="forma-choice-group__legend">How should we contact you about this order?</legend>
    <label class="forma-choice">
      <input type="radio" name="choice-group-validation-error-contact" value="email" required aria-labelledby="choice-group-validation-error-contact-email-label" aria-describedby="choice-group-validation-error-contact-email-description">
      <span class="forma-choice__content"><strong id="choice-group-validation-error-contact-email-label">Email</strong><span id="choice-group-validation-error-contact-email-description">Order updates to the address on your account.</span></span>
    </label>
    <label class="forma-choice">
      <input type="radio" name="choice-group-validation-error-contact" value="sms" aria-labelledby="choice-group-validation-error-contact-sms-label" aria-describedby="choice-group-validation-error-contact-sms-description">
      <span class="forma-choice__content"><strong id="choice-group-validation-error-contact-sms-label">Text message</strong><span id="choice-group-validation-error-contact-sms-description">Delivery-day updates only. Carrier rates may apply.</span></span>
    </label>
    <label class="forma-choice">
      <input type="radio" name="choice-group-validation-error-contact" value="none" aria-labelledby="choice-group-validation-error-contact-none-label" aria-describedby="choice-group-validation-error-contact-none-description">
      <span class="forma-choice__content"><strong id="choice-group-validation-error-contact-none-label">No updates</strong><span id="choice-group-validation-error-contact-none-description">Check the order page yourself.</span></span>
    </label>
    <p class="forma-validation-message" id="choice-group-validation-error-message">
      <span class="forma-validation-message__mark" aria-hidden="true">!</span>
      Choose how we should contact you before continuing.
    </p>
  </fieldset>
</forma-choice-group>`
    },
    {
      id: "unavailable-option",
      title: "Selected plan with an unavailable option",
      description: "The current plan is preselected, and one option is natively disabled because the application has decided it is not available for this account. The card dims and shows a not-allowed cursor, and its description says why.",
      html: `<forma-choice-group class="forma-component-tag">
  <fieldset class="forma-choice-group">
    <legend class="forma-choice-group__legend">Support plan</legend>
    <label class="forma-choice">
      <input type="radio" name="choice-group-unavailable-option-plan" value="standard" checked aria-labelledby="choice-group-unavailable-option-plan-standard-label" aria-describedby="choice-group-unavailable-option-plan-standard-description">
      <span class="forma-choice__content"><strong id="choice-group-unavailable-option-plan-standard-label">Standard</strong><span id="choice-group-unavailable-option-plan-standard-description">Business-hours response within one working day.</span></span>
    </label>
    <label class="forma-choice">
      <input type="radio" name="choice-group-unavailable-option-plan" value="priority" aria-labelledby="choice-group-unavailable-option-plan-priority-label" aria-describedby="choice-group-unavailable-option-plan-priority-description">
      <span class="forma-choice__content"><strong id="choice-group-unavailable-option-plan-priority-label">Priority</strong><span id="choice-group-unavailable-option-plan-priority-description">Response within four hours, every day.</span></span>
    </label>
    <label class="forma-choice">
      <input type="radio" name="choice-group-unavailable-option-plan" value="dedicated" disabled aria-labelledby="choice-group-unavailable-option-plan-dedicated-label" aria-describedby="choice-group-unavailable-option-plan-dedicated-description">
      <span class="forma-choice__content"><strong id="choice-group-unavailable-option-plan-dedicated-label">Dedicated engineer</strong><span id="choice-group-unavailable-option-plan-dedicated-description">Unavailable: requires an Enterprise contract.</span></span>
    </label>
  </fieldset>
</forma-choice-group>`
    },
    {
      id: "mobile-long-options",
      title: "Long options on a phone",
      description: "A consent-style question with long primary labels and descriptions at phone width. Every card spans the width and grows taller as its text wraps.",
      mobile: {
        height: 440,
        notes: [
          "Cards are full-width grid rows; text wraps inside the card and the card grows in height, so nothing overflows at 320px.",
          "The indicator stays vertically centred at the inline start of each card, beside the wrapped text.",
          "Each card is a large touch target (at least 3.25rem tall, full width); tapping anywhere on it selects the option.",
          "There are no breakpoints: the vertical list is already the narrow layout, and portrait or landscape only changes line lengths."
        ]
      },
      html: `<forma-choice-group class="forma-component-tag">
  <fieldset class="forma-choice-group">
    <legend class="forma-choice-group__legend">What should happen to your shared files when you leave the workspace?</legend>
    <label class="forma-choice">
      <input type="radio" name="choice-group-mobile-long-options-files" value="transfer" aria-labelledby="choice-group-mobile-long-options-files-transfer-label" aria-describedby="choice-group-mobile-long-options-files-transfer-description">
      <span class="forma-choice__content"><strong id="choice-group-mobile-long-options-files-transfer-label">Transfer ownership to the workspace administrator</strong><span id="choice-group-mobile-long-options-files-transfer-description">Collaborators keep access. You lose access on your last day.</span></span>
    </label>
    <label class="forma-choice">
      <input type="radio" name="choice-group-mobile-long-options-files" value="export" aria-labelledby="choice-group-mobile-long-options-files-export-label" aria-describedby="choice-group-mobile-long-options-files-export-description">
      <span class="forma-choice__content"><strong id="choice-group-mobile-long-options-files-export-label">Export a copy to my personal account, then delete</strong><span id="choice-group-mobile-long-options-files-export-description">Collaborators lose access after 30 days.</span></span>
    </label>
  </fieldset>
</forma-choice-group>`
    }
  ],
  api: {
    attributes: [
      { name: "type", on: "input", values: "radio", default: "—", description: "Single choice uses radios. (Checkbox cards are documented on [[multi-choice]].)" },
      { name: "name", on: "input", values: "string", default: "—", description: "Shared by every radio in the group; unique per group on the page." },
      { name: "value", on: "input", values: "string", default: "\"on\"", description: "Submitted value for the chosen option." },
      { name: "required", on: "input", values: "boolean", default: "absent", description: "Native constraint on the group; set it on one radio." },
      { name: "checked", on: "input", values: "boolean", default: "absent", description: "Initial selection." },
      { name: "disabled", on: "input", values: "boolean", default: "absent", description: "Makes an option unselectable and dims its card." },
      { name: "aria-labelledby", on: "input", values: "id of the primary label", default: "—", description: "Names an option that has supporting text by its primary label alone. The card is one `<label>`, so without this the supporting text is read as part of the name." },
      { name: "aria-describedby", on: "input", values: "id of the supporting text", default: "—", description: "Has the supporting text read as the option's description." },
      { name: "aria-describedby", on: "fieldset", values: "id", default: "—", description: "Links guidance or a validation message to the whole group." }
    ],
    hooks: {
      "aria-required": "Set to `true` where the application, not the browser, checks that there is an answer: the question is marked like a required one in a form with `data-forma-required`, and the form is not held.",
      "forma-choice-group": "The fieldset: border and padding reset, options stacked in a grid with a small gap.",
      "forma-choice-group__legend": "The question, set in bold at body size above the options.",
      "forma-choice": "One option card (a label): bordered, padded to make room for the drawn indicator, whole card clickable. Checked cards get an accent border and secondary surface.",
      "forma-choice__content": "Grid holding the bold primary label and the optional supporting text.",
      "forma-choice__media": "Media frame used by the `forma-choice--media` variant; see [[image-choice]].",
      "forma-choice--exclusive": "Dashed card border marking an exclusive option such as \"None of these\" in a checkbox set; see [[multi-choice]]. The application enforces exclusivity.",
      "forma-choice--media": "Two-column card with a 4:3 media frame beside the text, and no drawn indicator; stacks below 48rem. See [[image-choice]]."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves into the group (to the checked option, or the first) and out of it; the group is one tab stop." },
      { keys: "Arrow Down / Arrow Right", action: "Selects the next enabled option, wrapping at the end (native radio behavior)." },
      { keys: "Arrow Up / Arrow Left", action: "Selects the previous enabled option." },
      { keys: "Space", action: "Selects the focused option when none is selected." }
    ],
    events: [
      { name: "input / change", description: "Native events from the newly selected radio." },
      { name: "invalid", description: "Native event fired on a required radio when the form is submitted with no selection." }
    ],
    form: "Submits the selected option's name=value. `required` blocks submission until one option is chosen; form reset restores the initial selection."
  },
  states: [
    { name: "Unselected", how: "no checked attribute", description: "Empty round indicator and primary surface." },
    { name: "Selected", how: ":checked", description: "Filled dot in the indicator, accent border and secondary surface. Forced-colors mode uses Highlight and HighlightText." },
    { name: "Focus", how: ":focus-visible on the radio", description: "Two-tone focus ring around the card." },
    { name: "Disabled", how: "disabled attribute", description: "Card at reduced opacity with a not-allowed cursor; skipped by arrow keys." },
    { name: "Invalid (native)", how: "`forma-validation-message--when-invalid` on a message inside the group", description: "Hidden until the browser marks a required radio invalid at submit, then shown; hidden again once an option is chosen." },
    { name: "Invalid (application)", how: "validation message linked with aria-describedby", description: "Forma has no invalid styling on the group; the application renders the message." }
  ],
  accessibility: {
    forma: [
      "Keeps native radios in each card, so role, group, position and arrow-key selection come from the platform.",
      "Makes the entire card the label, so the whole card is the click and touch target.",
      "Shows selection with a shape change (filled dot) in addition to border and surface color.",
      "Uses Highlight/HighlightText for the selected card in forced-colors mode and restates inner colors so text stays legible."
    ],
    consumer: [
      "Write the question in the legend; keep option labels short and put detail in the supporting text.",
      "Link validation or guidance to the fieldset with aria-describedby.",
      "Where an option has supporting text, point the input's aria-labelledby at the primary label and its aria-describedby at the supporting text, as the pattern does.",
      "Explain disabled options in their description.",
      "Keep option order meaningful but never let position imply a score or recommendation."
    ]
  },
  responsive: [
    "The group is a single-column grid at every width; cards fill the available width.",
    "Primary and supporting text wrap inside the card; cards grow in height and never force horizontal overflow.",
    "No breakpoints for plain cards. The `forma-choice--media` variant collapses from two columns to one below 48rem."
  ],
  motion: [
    "Card background, border and text color change by perceptual interpolation (`--forma-motion-perceptual-duration`, about 120ms). Nothing moves, and the selected state is applied immediately.",
    "Under `prefers-reduced-motion: reduce` the global reduction shortens the color transition to effectively instant."
  ],
  guidance: {
    do: [
      "Use a question in the legend and answers as parallel phrases.",
      "Preselect only when a safe default exists; otherwise leave all unchecked and use required."
    ],
    avoid: [
      "Nesting interactive elements such as links or buttons inside an option card; the whole card is a label.",
      "Relying on the accent color alone to show the selected option in custom themes."
    ]
  },
  related: [
    { slug: "multi-choice", note: "Same card with checkboxes, plus minimum/maximum and exclusive-option guidance." },
    { slug: "image-choice", note: "Same card with a media frame beside the text." },
    { slug: "segmented-control", note: "Use for short modes that fit side by side." },
    { slug: "ordinal-scale", note: "Use for ordered rating or agreement steps." },
    { slug: "binary-choice", note: "Use for yes/no answers where Unanswered stays distinct." }
  ]
};
