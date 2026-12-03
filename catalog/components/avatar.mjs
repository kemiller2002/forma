// A placeholder portrait as a data URI, so examples need no network image.
const portrait = (background, figure) => `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80'%3E%3Crect width='100%25' height='100%25' fill='%23${background}'/%3E%3Ccircle cx='40' cy='32' r='14' fill='%23${figure}'/%3E%3Cellipse cx='40' cy='74' rx='26' ry='20' fill='%23${figure}'/%3E%3C/svg%3E`;

export default {
  name: "Avatar",
  category: "data",
  behavior: "Native HTML",
  summary: "A small round picture or initials that identifies a person, or a rounded square for a team or organisation, with sizes and an overlapping group.",
  owns: ["forma-avatar", "forma-avatar-group"],
  purpose: {
    description: "An avatar identifies who did, owns or is assigned something. It is a `span.forma-avatar` holding either an `img.forma-avatar__image` or one or two initials. A standalone avatar must have a name: the image's `alt`, or `role=\"img\"` with an `aria-label` on an initials avatar. When the person's name is written next to it, the avatar repeats that name and is hidden (`alt=\"\"`, or `aria-hidden=\"true\"` on initials). A rounded square (`data-forma-shape=\"square\"`) stands for a team, organisation or service, so the shape tells people and things apart without colour. `ul.forma-avatar-group` overlaps several avatars and can end with a count of the rest. Forma draws the picture; the application chooses the image, works out the initials and supplies any presence or status as text.",
    useWhen: [
      "Showing who owns, is assigned to, or last changed a record, beside or instead of the name.",
      "Showing the people on a shared item as an overlapping group with a count of the rest.",
      "Identifying the signed-in account in an application header."
    ],
    avoidWhen: [
      "The image is content, such as a product photo or a profile picture shown large: use [[frame]].",
      "A short status or label about a record: use a [[badge]] or [[status-lozenge]].",
      "A decorative glyph or a symbol for an action: use an [[icon]]."
    ],
    characteristics: [
      "Three sizes in rem (1.5, 2.5 and 4rem), so an avatar grows with the reader's text size; initials scale with the box.",
      "Initials sit on the secondary surface with its paired text colour, and a 3:1 border outlines every avatar against the page.",
      "The image fills and is cropped to the shape with `object-fit: cover`, so any aspect ratio works.",
      "Group members overlap with a ring in the page colour; the group wraps onto new lines when it does not fit."
    ]
  },
  examples: [
    {
      id: "assignee-row",
      title: "Assignees beside their names",
      description: "Each avatar sits next to the person's written name, so the avatar repeats the name and is hidden from assistive technology: an empty `alt` on the image and `aria-hidden` on the initials.",
      html: `<forma-avatar class="forma-component-tag">
  <ul class="forma-stack" aria-label="Assignees">
    <li class="forma-cluster"><span class="forma-avatar" data-forma-size="small"><img class="forma-avatar__image" src="${portrait("8fa3b8", "e8edf2")}" alt=""></span> Priya Raman</li>
    <li class="forma-cluster"><span class="forma-avatar" data-forma-size="small" aria-hidden="true">MO</span> Marcus Okafor</li>
    <li class="forma-cluster"><span class="forma-avatar" data-forma-size="small" data-forma-shape="square" aria-hidden="true">BS</span> Billing service</li>
  </ul>
</forma-avatar>`
    },
    {
      id: "reviewer-group",
      title: "Reviewers with a count of the rest",
      description: "A group of four reviewers shown as three avatars and a count. Each avatar is named, and the count says how many more there are in words.",
      html: `<forma-avatar class="forma-component-tag">
  <ul class="forma-avatar-group" aria-label="Reviewers">
    <li><span class="forma-avatar"><img class="forma-avatar__image" src="${portrait("8fa3b8", "e8edf2")}" alt="Priya Raman"></span></li>
    <li><span class="forma-avatar" role="img" aria-label="Marcus Okafor">MO</span></li>
    <li><span class="forma-avatar"><img class="forma-avatar__image" src="${portrait("b8a58f", "f2ede8")}" alt="Lena Fischer"></span></li>
    <li><span class="forma-avatar" role="img" aria-label="5 more reviewers">+5</span></li>
  </ul>
</forma-avatar>`
    },
    {
      id: "sizes-and-shapes",
      title: "Sizes and shapes",
      description: "Small, default and large avatars for a person, and the rounded square used for an organisation. The large size suits a profile header.",
      html: `<forma-avatar class="forma-component-tag">
  <div class="forma-cluster">
    <span class="forma-avatar" data-forma-size="small" role="img" aria-label="Ana Lima">AL</span>
    <span class="forma-avatar" role="img" aria-label="Ana Lima">AL</span>
    <span class="forma-avatar" data-forma-size="large" role="img" aria-label="Ana Lima">AL</span>
    <span class="forma-avatar" data-forma-size="large" data-forma-shape="square" role="img" aria-label="Contoso Logistics">CL</span>
  </div>
</forma-avatar>`
    },
    {
      id: "phone-comment",
      title: "Comment author on a phone",
      description: "A comment header at phone width: the avatar, a long author name and the time.",
      mobile: {
        height: 220,
        notes: [
          "The avatar keeps its size and never shrinks; the name beside it wraps.",
          "The avatar is not a target, so it needs no 44px size; if it opens a profile, the link around the avatar and name is the target.",
          "Overlapping groups wrap onto a second line rather than scrolling sideways.",
          "Orientation changes only how much of the name fits on one line."
        ]
      },
      html: `<forma-avatar class="forma-component-tag">
  <article class="forma-stack" aria-labelledby="avatar-phone-comment-author">
    <header class="forma-cluster">
      <span class="forma-avatar" aria-hidden="true">AK</span>
      <span class="forma-stack">
        <strong id="avatar-phone-comment-author">Dr. Anastasia Konstantinopoulou-Papadimitriou</strong>
        <time datetime="2026-12-02T14:05">2 December, 14:05</time>
      </span>
    </header>
    <p>The revised schedule works for the clinical team.</p>
  </article>
</forma-avatar>`
    }
  ],
  api: {
    attributes: [
      { name: "alt", on: "img.forma-avatar__image", values: "string | empty", default: "—", description: "The person's name for a standalone avatar; empty when the name is written next to it." },
      { name: "role", on: "span.forma-avatar (initials)", values: "img", default: "—", description: "Exposes a standalone initials avatar as one image, named by `aria-label`." },
      { name: "aria-label", on: "span.forma-avatar (initials), ul.forma-avatar-group", values: "string", default: "—", description: "The full name for an initials avatar (never just the initials), a count in words (\"5 more reviewers\"), or the group's name." },
      { name: "aria-hidden", on: "span.forma-avatar (initials)", values: "true", default: "absent", description: "Hides an initials avatar whose name is written beside it." }
    ],
    hooks: {
      "forma-avatar": "The round box: a fixed square in rem with a 1px border, the secondary surface behind initials, and clipped content.",
      "forma-avatar-group": "An unstyled wrapping `ul` whose avatars overlap, each with a ring in the page colour.",
      "forma-avatar__image": "The picture: fills the box and is cropped with `object-fit: cover`.",
      "--forma-avatar-size": "The width and height of the avatar (2.5rem by default; 1.5rem small, 4rem large). Initials are 40% of it.",
      "data-forma-size": "`small` (1.5rem) or `large` (4rem); absent is the 2.5rem default.",
      "data-forma-shape": "`square` draws a rounded square for a team, organisation or service instead of a circle."
    },
    keyboard: [
      { keys: "—", action: "Not focusable and not interactive. When an avatar opens a profile, wrap it with the name in a link." }
    ],
    events: [],
    form: "An avatar does not take part in forms."
  },
  states: [
    { name: "Image", how: "img.forma-avatar__image", description: "The picture, cropped to the shape." },
    { name: "Initials", how: "text inside span.forma-avatar", description: "One or two letters on the secondary surface." },
    { name: "Organisation", how: "data-forma-shape=\"square\"", description: "A rounded square instead of a circle." },
    { name: "Grouped", how: "li inside ul.forma-avatar-group", description: "Overlapping, each with a ring in the page colour." }
  ],
  accessibility: {
    forma: [
      "Outlines every avatar with a border that meets 3:1 against the page, in every theme, and with a system colour in forced-colors mode.",
      "Paints initials with the validated secondary-surface text pairing, so they meet 4.5:1.",
      "Tells people and organisations apart by shape, not colour.",
      "Sizes avatars in rem, so they grow with the reader's text size."
    ],
    consumer: [
      "Name every standalone avatar with the person's full name, in `alt` or in `aria-label` with `role=\"img\"`; never only the initials.",
      "Hide an avatar whose name is written beside it, so the name is not read twice.",
      "Write a count avatar's label in words (\"5 more reviewers\") and give the group a name.",
      "Show presence or availability as text; Forma has no colour-only status dot.",
      "Replace a broken image with initials in the application; CSS cannot detect a failed image."
    ]
  },
  responsive: [
    "An avatar never shrinks (`flex: none`); text beside it wraps instead.",
    "Groups wrap onto new lines; there are no breakpoints."
  ],
  motion: [
    "No animation: an avatar and a group render in their final state, and nothing changes on hover."
  ],
  guidance: {
    do: [
      "Use two initials at most, from the name the person uses.",
      "Use the square shape for anything that is not a person, such as a team, a company or an automated service."
    ],
    avoid: [
      "Showing an avatar without the name anywhere the reader needs to know who it is.",
      "Using colour alone to mean something about the person."
    ]
  },
  related: [
    { slug: "frame", note: "Shows an image as content at a declared aspect ratio." },
    { slug: "badge", note: "A short text label about a record, not about a person." },
    { slug: "icon", note: "A symbol for an action or category, not an identity." }
  ]
};
