export default {
  name: "Checkbox",
  category: "forms",
  behavior: "Native HTML",
  summary: "A native checkbox with a delegated touch target, non-color checked cue, and physics-derived CSS state motion.",
  purpose: {
    description: "A checkbox records an independent yes-or-not-selected choice that usually takes effect when a form is submitted: agreeing to terms, including an option, or selecting items. Forma keeps the native `input type=\"checkbox\"` as the focusable, form-owning element, stretches it invisibly over the whole row so the label is the touch target, and draws a box with a check mark that appears on `:checked`.",
    useWhen: [
      "The user confirms or opts in to one thing, such as consent or \"Include archived items\".",
      "Several independent options can each be on or off, grouped in a fieldset.",
      "The choice applies when a form is submitted rather than immediately."
    ],
    avoidWhen: [
      "The control is a setting that takes effect immediately: use [[switch]].",
      "The user answers a yes/no question that can also be unanswered: use [[binary-choice]].",
      "Only one option in a set may be chosen: use [[choice-group]] or [[segmented-control]].",
      "The options are rich assessment answers with extra context: use [[multi-choice]], which uses the `.forma-choice` card presentation."
    ],
    characteristics: [
      "The whole row, including the label and description, toggles the checkbox.",
      "A check mark glyph, not only fill color, shows the checked state.",
      "Motion never delays the checked value; the mark animates after the state has changed."
    ]
  },
  examples: [
    {
      id: "terms-consent",
      interaction: {
        kind: "live",
        demo: true,
        actions: [
          { role: "button", name: "Create account", expect: { announce: "Demo 1: the browser blocked submission: 1 field needs attention (I agree to the data processing terms (required) You can read the terms at example.com/dpa before continuing.). Nothing was sent." } }
        ]
      },
      title: "Required consent",
      description: "A required agreement before creating an account. The native required constraint blocks submission while unchecked; the label names what is being agreed to and links the document.",
      html: `<forma-checkbox class="forma-component-tag">
  <form class="forma-stack" action="/signup" method="post">
    <label class="forma-checkbox">
      <input class="forma-checkbox__input" type="checkbox" name="accept-terms" value="yes" required aria-labelledby="checkbox-terms-consent-label" aria-describedby="checkbox-terms-consent-description">
      <span class="forma-checkbox__box" aria-hidden="true"></span>
      <span class="forma-checkbox__text">
        <span class="forma-checkbox__label" id="checkbox-terms-consent-label">I agree to the data processing terms (required)</span>
        <span class="forma-checkbox__description" id="checkbox-terms-consent-description">You can read the terms at example.com/dpa before continuing.</span>
      </span>
    </label>
    <button type="submit">Create account</button>
  </form>
</forma-checkbox>`
    },
    {
      id: "export-options",
      title: "Export options",
      description: "Independent options grouped in a fieldset with a legend. One starts checked, and one is disabled with the reason in its description.",
      html: `<forma-checkbox class="forma-component-tag">
  <fieldset class="forma-stack" data-density="compact">
    <legend>Include in export</legend>
    <label class="forma-checkbox">
      <input class="forma-checkbox__input" type="checkbox" name="export-include" value="comments" checked>
      <span class="forma-checkbox__box" aria-hidden="true"></span>
      <span class="forma-checkbox__text"><span class="forma-checkbox__label">Comments</span></span>
    </label>
    <label class="forma-checkbox">
      <input class="forma-checkbox__input" type="checkbox" name="export-include" value="attachments">
      <span class="forma-checkbox__box" aria-hidden="true"></span>
      <span class="forma-checkbox__text"><span class="forma-checkbox__label">Attachments</span></span>
    </label>
    <label class="forma-checkbox">
      <input class="forma-checkbox__input" type="checkbox" name="export-include" value="audit" disabled aria-labelledby="checkbox-export-audit-label" aria-describedby="checkbox-export-audit-description">
      <span class="forma-checkbox__box" aria-hidden="true"></span>
      <span class="forma-checkbox__text">
        <span class="forma-checkbox__label" id="checkbox-export-audit-label">Audit history</span>
        <span class="forma-checkbox__description" id="checkbox-export-audit-description">Only workspace owners can export audit history.</span>
      </span>
    </label>
  </fieldset>
</forma-checkbox>`
    },
    {
      id: "light-weight-long-label",
      title: "Light motion weight with a long label",
      description: "A light presentation weight gives the check mark a quicker settle. The long translated label wraps beside the box; the box stays aligned to the row.",
      html: `<forma-checkbox class="forma-component-tag">
  <label class="forma-checkbox" data-forma-motion-weight="light">
    <input class="forma-checkbox__input" type="checkbox" name="notify-subscribers" value="yes">
    <span class="forma-checkbox__box" aria-hidden="true"></span>
    <span class="forma-checkbox__text">
      <span class="forma-checkbox__label">Benachrichtigen Sie alle Abonnenten dieses Projekts per E-Mail, wenn sich der Veröffentlichungsstatus ändert</span>
    </span>
  </label>
</forma-checkbox>`
    },
    {
      id: "mobile-filter-list",
      title: "Mobile filter list",
      description: "Status filters in a narrow panel. Every row is a full-width touch target and labels wrap instead of truncating.",
      mobile: {
        height: 340,
        notes: [
          "The box column is a fixed 1.25rem; the text column takes the remaining width and wraps long labels.",
          "Each row keeps a 44px minimum height and the whole row, not only the box, toggles the checkbox on tap.",
          "Nothing scrolls horizontally at 320px.",
          "Orientation changes only reflow the text column."
        ]
      },
      html: `<forma-checkbox class="forma-component-tag">
  <fieldset class="forma-stack" data-density="compact">
    <legend>Status</legend>
    <label class="forma-checkbox">
      <input class="forma-checkbox__input" type="checkbox" name="mobile-status" value="open" checked>
      <span class="forma-checkbox__box" aria-hidden="true"></span>
      <span class="forma-checkbox__text"><span class="forma-checkbox__label">Open</span></span>
    </label>
    <label class="forma-checkbox">
      <input class="forma-checkbox__input" type="checkbox" name="mobile-status" value="waiting">
      <span class="forma-checkbox__box" aria-hidden="true"></span>
      <span class="forma-checkbox__text"><span class="forma-checkbox__label">Waiting on customer response</span></span>
    </label>
    <label class="forma-checkbox">
      <input class="forma-checkbox__input" type="checkbox" name="mobile-status" value="resolved">
      <span class="forma-checkbox__box" aria-hidden="true"></span>
      <span class="forma-checkbox__text"><span class="forma-checkbox__label">Resolved in the last 7 days</span></span>
    </label>
  </fieldset>
</forma-checkbox>`
    }
  ],
  api: {
    attributes: [
      { name: "type", on: "input", values: "checkbox", default: "—", description: "Required. The control is a native checkbox." },
      { name: "name", on: "input", values: "string", default: "—", description: "Form field name. Checkboxes in a set can share a name to submit several values." },
      { name: "value", on: "input", values: "string", default: "\"on\"", description: "Submitted value when checked." },
      { name: "checked", on: "input", values: "boolean", default: "absent", description: "Initial checked state. The live state is the browser-owned checked property." },
      { name: "required", on: "input", values: "boolean", default: "absent", description: "The form will not submit until this checkbox is checked. Say \"required\" in the label." },
      { name: "disabled", on: "input", values: "boolean", default: "absent", description: "Removes the checkbox from focus and submission and dims the whole row." },
      { name: "aria-describedby", on: "input", values: "id of .forma-checkbox__description", default: "—", description: "Links the supporting description." }
    ],
    hooks: {
      "aria-required": "Set to `true` where the application, not the browser, checks that there is an answer: the question is marked like a required one in a form with `data-forma-required`, and the form is not held.",
      "forma-checkbox": "Root label element: an inline grid of box and text that makes the whole row the hit target, at least 44px tall.",
      "data-forma-mixed": "On the input: present with any value but `false` draws the partly selected state, a dash in a filled box, for a \"select all\" that stands for some of its rows. Takes a true/false value directly. The input's `indeterminate` property draws the same and also tells assistive technology; set it where the application can, and say the count in the label either way.",
      "forma-checkbox__input": "The native checkbox, transparent and stretched over the row.",
      "forma-checkbox__box": "Decorative 1.25rem box; its ::after draws the check mark. Mark it aria-hidden=\"true\".",
      "forma-checkbox__text": "Label and description column that shrinks and wraps.",
      "forma-checkbox__label": "Visible accessible name.",
      "forma-checkbox__description": "Optional supporting text referenced by aria-describedby.",
      "data-forma-motion-weight": "Presentation-only perceived mass for the check-mark settle: light, standard (default) or heavy. Never encodes importance or risk."
    },
    keyboard: [
      { keys: "Tab / Shift+Tab", action: "Moves focus to and from the checkbox (skipped when disabled)." },
      { keys: "Space", action: "Toggles the checkbox (native)." }
    ],
    events: [
      { name: "input / change", description: "Native events when the user toggles the checkbox. Forma adds none." }
    ],
    form: "A native checkbox: submits name=value only when checked, supports required, restores its initial checked attribute on reset and is excluded when disabled."
  },
  states: [
    { name: "Unchecked", how: "no checked attribute", description: "Empty box with a functional border." },
    { name: "Checked", how: "checked / :checked", description: "Box fills with the active control color and a ✓ mark appears, so the state does not rely on color." },
    { name: "Focus", how: ":focus-visible on the input", description: "Two-tone focus ring drawn around the box." },
    { name: "Pressed", how: ":active on the input", description: "The box scales down slightly while pressed; the hit target does not move." },
    { name: "Disabled", how: "disabled attribute", description: "Whole row at reduced opacity with a not-allowed cursor." }
  ],
  accessibility: {
    forma: [
      "The native checkbox stays the focusable, labelled element, so role, state and Space activation come from the platform.",
      "The label wraps the input and the input covers the row, giving a large touch target of at least 44px height.",
      "The ✓ glyph is a non-color checked cue, and the focus ring is drawn on the visible box.",
      "Colors come from semantic tokens that project to system colors in forced-colors mode."
    ],
    consumer: [
      "Group related checkboxes in a fieldset with a legend.",
      "Say \"required\" in the label of a required checkbox and explain disabled ones in the description.",
      "Indeterminate (mixed) state can only be set from script and has no Forma styling; the application must render and announce it if needed."
    ]
  },
  responsive: [
    "Inline-grid with a fixed box column and a `minmax(0, 1fr)` text column; long labels wrap and never widen the page.",
    "Each row keeps a 44px minimum block size at every width.",
    "No breakpoints; stack rows in a fieldset or [[stack]] for full-width lists on phones."
  ],
  motion: [
    "The check mark fades in and settles with the shared inertial spring (scale and a small rotation), so checking reads as a physical mark being placed.",
    "The box fill and border change with perceptual interpolation, independent of mass.",
    "Pressing compresses the box briefly with a damped press response; the checked value changes immediately and is never delayed by motion.",
    "`data-forma-motion-weight` light, standard or heavy changes only perceived mass of the mark's settle.",
    "Under `prefers-reduced-motion: reduce` durations become effectively zero, press compression is removed, and the mark still appears."
  ],
  guidance: {
    do: [
      "Write labels as positive statements that are true when checked.",
      "Use one checkbox per independent option and a fieldset for sets."
    ],
    avoid: [
      "Using a checkbox for a setting that applies immediately; use a switch.",
      "Pre-checking consent or marketing opt-ins.",
      "Changing importance or risk through motion weight."
    ]
  },
  related: [
    { slug: "switch", note: "For on/off settings that take effect immediately." },
    { slug: "multi-choice", note: "Card-style multiple selection for assessment answers." },
    { slug: "binary-choice", note: "For yes/no answers where Unanswered must stay distinct from No." },
    { slug: "choice-group", note: "For a single choice from several options." }
  ]
};
