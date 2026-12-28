const still = { kind: "static", reasons: ["application-behavior"] };

export default {
  name: "Print-only content",
  category: "utilities",
  behavior: "Native CSS",
  summary: "A block that is left out of the screen and is the whole document on paper.",
  purpose: {
    description: "Some screens have a printed form that is not the screen: a report, a letter, a receipt. Put that form in the page as a `forma-print-only` block. On screen it is not shown and is not read. When the page is printed or saved as PDF, the block is all that prints: the navigation, header and controls around it are left out, and the boxes that hold it give up their size, padding and paint. Opening the print dialog is the application's part, usually `window.print()` from a button. For page headers, page numbers and paged layout, put a document from a print library inside the block.",
    useWhen: [
      "The paper copy differs from the screen: a generated report, a letter, a receipt or a referral.",
      "Printing the screen would also print navigation and controls that mean nothing on paper."
    ],
    avoidWhen: [
      "The screen itself prints well: add nothing. Forma's components already print without fixed heights.",
      "The text is for screen reader users: use [[visually-hidden]]. A print-only block is not read out on screen.",
      "The person must see the content before printing it: show it on the page and let the page print."
    ],
    characteristics: [
      "Not shown on screen and not in the accessibility tree there.",
      "In print, everything outside the block is left out. With several blocks in the page, all of them print, in source order.",
      "A block that is `hidden`, or inside something `hidden`, changes nothing: the page prints as usual."
    ]
  },
  basicInteraction: still,
  examples: [
    {
      id: "print-a-letter",
      interaction: still,
      title: "A letter behind a button",
      description: "The screen names the letter and offers the print command. Print this page to see only the letter.",
      html: `<forma-print-only class="forma-component-tag">
  <div class="forma-stack">
    <p>The referral letter is ready.</p>
    <div class="forma-actions"><button type="button">Print letter</button></div>
    <section class="forma-print-only" aria-label="Referral letter">
      <h2>Referral to neurology</h2>
      <p>Dear Dr Okafor,</p>
      <p>Please see this patient for recurring headaches.</p>
    </section>
  </div>
</forma-print-only>`
    },
    {
      id: "report-in-a-shell",
      interaction: still,
      title: "A generated report inside an application",
      description: "The block sits deep inside a surface. On paper the surface gives up its padding, border and color, so the report starts at the page margin.",
      html: `<forma-print-only class="forma-component-tag">
  <section class="forma-surface forma-stack" aria-labelledby="print-only-report-title">
    <h2 id="print-only-report-title">Generated report</h2>
    <p>Prepared for Dr Okafor.</p>
    <div class="forma-actions"><button type="button">Print or save as PDF</button><button type="button">Generate another report</button></div>
    <article class="forma-print-only">
      <h3>Visit report</h3>
      <pre class="forma-preserved-text">SUMMARY

A moderate headache since 1 September 2026.</pre>
    </article>
  </section>
</forma-print-only>`
    },
    {
      id: "receipt-on-a-phone",
      interaction: still,
      title: "A receipt that is not ready",
      description: "The block is `hidden` until the payment is confirmed. Until then the page prints as it looks, so a person never prints an empty receipt.",
      mobile: {
        notes: [
          "Phones print and save PDFs too; the paper size decides the layout, not the screen.",
          "The block takes no room on the small screen and is not read out."
        ]
      },
      html: `<forma-print-only class="forma-component-tag">
  <div class="forma-stack">
    <p role="status">Payment is being confirmed.</p>
    <section class="forma-print-only" aria-label="Receipt" hidden>
      <h2>Receipt</h2>
      <p>Amount paid: 84.00</p>
    </section>
  </div>
</forma-print-only>`
    }
  ],
  api: {
    attributes: [
      { name: "hidden", on: ".forma-print-only, or a parent", values: "boolean", default: "absent", description: "Takes the block out of the print too, so the page prints as usual." }
    ],
    hooks: {
      "forma-print-only": "The block that prints instead of the page. Use it on any flow element, near the end of the part of the page it belongs to."
    },
    keyboard: [
      { keys: "Ctrl+P / Cmd+P", action: "Native: the browser's own print command prints the block, not the screen." }
    ],
    events: [],
    form: "Does not participate in forms."
  },
  states: [
    { name: "On screen", how: "any medium but print", description: "Not displayed." },
    { name: "In print", how: "@media print", description: "Displayed as its own element displays; the rest of the page is not." },
    { name: "Not in use", how: "hidden, or removed by the application", description: "The page prints as usual." }
  ],
  accessibility: {
    forma: [
      "Keeps the block out of the accessibility tree on screen, so nothing is announced twice."
    ],
    consumer: [
      "Give the block real headings and lists: they carry the structure into a tagged PDF.",
      "Keep the same facts on screen. Nobody should have to print to learn something.",
      "Take the block away, or hide it, on screens that should print as they look."
    ]
  },
  responsive: ["Paper has its own width; the block follows it. Viewport width does not matter."],
  motion: ["None."],
  guidance: {
    do: ["Place one block per document, and name the document in its heading."],
    avoid: ["Leaving a block in the page on every screen: each screen would then print the block and not itself."]
  },
  related: [
    { slug: "visually-hidden", note: "Read by assistive technology, not seen." },
    { slug: "text-roles", note: "`forma-preserved-text` keeps the line breaks of a generated text." }
  ]
};
