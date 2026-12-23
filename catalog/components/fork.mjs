const branch = ([condition, to]) => `      <li class="forma-fork__branch">
        <p class="forma-fork__condition">${condition}</p>
        <div class="forma-fork__to">${to}</div>
      </li>`;

const fork = (label, from, branches) => `<div class="forma-fork" role="group" aria-label="${label}">
    <p class="forma-fork__from">${from}</p>
    <ul class="forma-fork__branches">
${branches.map(branch).join("\n")}
    </ul>
  </div>`;

const remote = [
  ["If remote", "<p>Post the laptop and a welcome pack to their home address.</p>"],
  ["If on site", "<p>Prepare a desk, two monitors and a door pass.</p>"]
];

export default {
  name: "Fork",
  category: "workflow",
  behavior: "Native HTML",
  summary: "A drawn decision point: one box joined by lines to two or more outcome boxes, with no coordinates in the markup.",
  owns: ["forma-fork"],
  purpose: {
    description: "A fork shows where a path divides. The markup is a paragraph for the question or step and a list with one item per branch; each branch has its condition and a box for what follows. Forma draws the connecting lines from the structure: a stem down from the first box, a rail across, and a drop to each branch. Nothing is positioned by the page, so any number of branches lays out by itself. When the fork is narrower than 30rem the branches stack under the first box on a rail at the start edge, like an outline. A branch's box can hold another fork.",
    useWhen: [
      "A procedure divides on a condition and the reader should see both ways at once.",
      "A checklist has one decision whose branches rejoin later.",
      "Explaining which of a few outcomes applies to the reader."
    ],
    avoidWhen: [
      "A path with no branches: use [[path-summary]], [[steps]] or [[timeline]].",
      "A graph with joins, loops or crossing lines: use [[diagram]], which takes coordinates.",
      "The user must choose a branch: use [[choice-group]]; the fork only shows the structure."
    ],
    characteristics: [
      "The lines come from borders on the list and its items; there is no SVG and no inline style.",
      "Branches share the width equally and may hold any content.",
      "The condition is text above each branch, so the fork reads correctly as a plain list."
    ]
  },
  examples: [
    {
      id: "two-branches",
      title: "A decision with two branches",
      description: "One question, two conditions, two outcomes side by side.",
      html: `<forma-fork class="forma-component-tag">
  ${fork("Workplace", "Will they work remotely?", remote)}
</forma-fork>`
    },
    {
      id: "three-branches",
      title: "Three branches",
      description: "A third branch needs no change to the markup beyond another list item.",
      html: `<forma-fork class="forma-component-tag">
  ${fork("Order size", "How many plants are in the order?", [
    ["Up to 5", "<p>Courier, next working day.</p>"],
    ["6 to 30", "<p>Our van, on the weekly round.</p>"],
    ["More than 30", "<p>Pallet delivery; we phone to agree a day.</p>"]
  ])}
</forma-fork>`
    },
    {
      id: "phone-fork",
      title: "On a phone",
      description: "Under 30rem the branches stack on a rail under the question.",
      mobile: {
        height: 360,
        notes: [
          "The fork measures its own width, so it also stacks inside a narrow column on a wide screen.",
          "Each branch keeps its condition directly above its box.",
          "Nothing here is a control. If a box contains a link or button, it keeps its own 44px target."
        ]
      },
      html: `<forma-fork class="forma-component-tag">
  ${fork("Workplace on a phone", "Will they work remotely?", remote)}
</forma-fork>`
    }
  ],
  api: {
    attributes: [],
    hooks: {
      "forma-fork": "The container. It is a size container: its own width decides whether branches sit side by side.",
      "forma-fork__join": "Optional last child of the fork: the step where the ways come back together, joined to the branches by a line.",
      "forma-fork__from": "The box the branches leave from: the question or step.",
      "forma-fork__branches": "A `ul` with one item per branch. Draws the stem and holds the rail.",
      "forma-fork__branch": "One `li`: draws its part of the rail and the drop to its box.",
      "forma-fork__condition": "The text that says when this branch applies.",
      "forma-fork__to": "The box for what follows on this branch. It can hold another fork."
    },
    keyboard: [],
    events: []
  },
  states: [
    { name: "Side by side", how: "the fork is 30rem wide or more", description: "Branches in equal columns under a horizontal rail." },
    { name: "Stacked", how: "the fork is narrower than 30rem", description: "Branches in a column on a rail at the start edge." }
  ],
  accessibility: {
    forma: [
      "Uses a paragraph and a list, so the question, the number of branches and each condition are announced in order.",
      "Draws the lines with borders at 3:1 or more, which remain in forced-colors mode.",
      "Stacks instead of scrolling when narrow or at 200% text."
    ],
    consumer: [
      "Write each condition so it makes sense read alone (\"If remote\"), not as an arrow label.",
      "Give the fork a name with `role=\"group\"` and `aria-label` when the page has more than one.",
      "Say in the following text where the branches rejoin; the fork does not draw a join."
    ]
  },
  responsive: [
    "Container query on the fork: 30rem or more side by side, less stacked.",
    "Branch columns are equal and may shrink to their content."
  ],
  motion: [
    "No animation."
  ],
  guidance: {
    do: [
      "Keep to two to four branches at one level.",
      "Keep each box short; link to detail elsewhere."
    ],
    avoid: [
      "Nesting more than two levels: the columns become too narrow.",
      "Using a fork to draw an organisation chart or a network."
    ]
  },
  related: [
    { slug: "path-summary", note: "A straight path with no branches." },
    { slug: "diagram", note: "Any graph, positioned by coordinates." },
    { slug: "timeline", note: "Steps in order, with kinds told apart by marker shape." }
  ]
};
