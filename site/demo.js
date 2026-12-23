// Forma documentation site: demonstration behavior for catalog examples.
//
// SITE-ONLY. This file is copied to site-dist/assets/demo.js by
// tools/build-site.mjs and is never part of the published package: Forma
// ships no component JavaScript (requirements/QUALITY-AND-DISTRIBUTION.md
// QD-002, §8 "documentation playground"). tests/demo-isolation.test.mjs fails
// if it, or anything that looks like it, reaches dist/ or the npm pack.
//
// It runs only inside elements the site build marks with `data-demo` (an
// example canvas, a motion-weight block or a frame document's body) and only
// for examples whose catalog entry declares `interaction.demo: true`. Each
// demonstration is honest (DF-FORMA-2026-0003):
//   - native behavior (details, popover, dialog invokers, reset, in-page
//     links, constraint validation) is left to the browser;
//   - local presentation state changes for real (tab selection, pressed
//     state, sorting a table, moving or removing a list item);
//   - application actions are not faked: the demo log says the action was
//     activated and that nothing was sent or saved.
// It makes no network request, never navigates, and stores nothing.

const ACTIONS = "a[href], button, summary, input[type=submit], input[type=button], input[type=reset], input[type=image], [role=button], [role=link], [role=switch], [role=tab], [role=menuitem], [role=menuitemcheckbox], [role=menuitemradio]";

const squash = value => value.replace(/\s+/g, " ").trim();

// Visible text without aria-hidden decoration (an "×" glyph, an icon).
const textOf = node => {
  if (!node) return "";
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE || node.getAttribute("aria-hidden") === "true" || node.hidden) return "";
  return [...node.childNodes].map(textOf).join(node.matches("kbd, br") ? " " : "");
};

const nameOf = element => {
  const label = element.getAttribute("aria-label");
  if (label) return squash(label);
  const ids = element.getAttribute("aria-labelledby");
  if (ids) return squash(ids.split(/\s+/).map(id => textOf(element.ownerDocument.getElementById(id))).join(" "));
  if (element.tagName === "INPUT") return squash(element.value || element.getAttribute("alt") || "");
  return squash(textOf(element));
};

const fieldName = field =>
  squash(field.getAttribute("aria-label") ?? (field.labels?.[0] ? textOf(field.labels[0]) : "") ?? "") || field.name || field.id || field.type;

const quote = value => `“${value}”`;

// One log per demo root: a polite status region whose text is the outcome
// the site's interaction tests assert (catalog-interactions.spec.mjs).
const createLog = root => {
  const log = root.ownerDocument.createElement("p");
  log.className = "demo-log";
  log.setAttribute("role", "status");
  log.setAttribute("aria-label", "Demo result");
  log.dataset.demoLog = "";
  log.textContent = "Demo: no action yet.";
  root.append(log);
  let count = 0;
  return message => { count += 1; log.textContent = `Demo ${count}: ${message}`; };
};

const isDisabled = element => element.matches(":disabled") || element.getAttribute("aria-disabled") === "true";

const isNative = (control, documentRef) => {
  if (control.tagName === "SUMMARY") return true;
  if (control.hasAttribute("popovertarget") || control.hasAttribute("commandfor")) return true;
  if (control.closest("form[method=dialog]")) return true;
  if (control.type === "reset") return true;
  if (control.tagName === "A") {
    const href = control.getAttribute("href") ?? "";
    return href.startsWith("#") && href.length > 1 && Boolean(documentRef.getElementById(decodeURIComponent(href.slice(1))));
  }
  return false;
};

const submits = control => control.form && (control.type === "submit" || control.type === "image") && !control.closest("form[method=dialog]");

const selectTab = (tab, announce) => {
  const list = tab.closest("[role=tablist]") ?? tab.parentElement;
  for (const other of list.querySelectorAll("[role=tab]")) {
    const selected = other === tab;
    other.setAttribute("aria-selected", String(selected));
    if (other.hasAttribute("tabindex") || selected) other.setAttribute("tabindex", selected ? "0" : "-1");
    const panel = other.getAttribute("aria-controls") && tab.ownerDocument.getElementById(other.getAttribute("aria-controls"));
    if (panel) panel.hidden = !selected;
  }
  announce(`selected the ${quote(nameOf(tab))} tab and showed its panel.`);
};

const togglePressed = (control, announce) => {
  const pressed = control.getAttribute("aria-pressed") !== "true";
  control.setAttribute("aria-pressed", String(pressed));
  announce(`${quote(nameOf(control))} is now ${pressed ? "pressed" : "not pressed"}. Only this page's copy changed.`);
};

const sortTable = (control, header, announce) => {
  const table = header.closest("table");
  const column = header.cellIndex;
  const direction = header.getAttribute("aria-sort") === "ascending" ? "descending" : "ascending";
  for (const other of header.parentElement.children) if (other !== header && other.hasAttribute("aria-sort")) other.setAttribute("aria-sort", "none");
  header.setAttribute("aria-sort", direction);
  for (const body of table?.tBodies ?? []) {
    const rows = [...body.rows];
    const key = row => squash(textOf(row.cells[column]));
    rows.sort((a, b) => key(a).localeCompare(key(b), undefined, { numeric: true, sensitivity: "base" }) * (direction === "ascending" ? 1 : -1));
    body.append(...rows);
  }
  control.focus();
  announce(`sorted the rows by ${quote(nameOf(control))}, ${direction}. Only this page's copy of the table changed.`);
};

const moveItem = (control, label, direction, announce) => {
  const item = control.closest("li");
  const sibling = direction === "up" ? item?.previousElementSibling : item?.nextElementSibling;
  if (!item || !sibling) {
    announce(`${quote(label)} is already ${direction === "up" ? "first" : "last"}; nothing moved.`);
    return;
  }
  if (direction === "up") sibling.before(item); else sibling.after(item);
  control.focus();
  const items = [...item.parentElement.children];
  announce(`moved ${quote(label)} ${direction} to position ${items.indexOf(item) + 1} of ${items.length}. Nothing was saved.`);
};

// The item a remove or dismiss control belongs to: its nearest list item,
// row or rule clause (a clause can be the only one in its group, beside a
// nested group, and is still the item), else its nearest ancestor repeated beside a sibling of the same kind
// (a rule clause, a filter chip), else the whole example (a notification).
const sameKind = (a, b) => a.tagName === b.tagName && a.className === b.className;
const removableItem = (control, root) => {
  const listed = control.closest("li, tr, [role=row], .forma-rule-clause");
  if (listed && root.contains(listed)) return listed;
  for (let node = control.parentElement; node && node !== root; node = node.parentElement) {
    if ([...node.parentElement.children].some(sibling => sibling !== node && sameKind(sibling, node))) return node;
  }
  return [...root.children].find(child => child.contains(control));
};

const removeItem = (control, root, announce) => {
  const item = removableItem(control, root);
  if (item) item.hidden = true;
  announce(`${quote(nameOf(control))} removed this item from the page. Reload to restore it; nothing was saved.`);
};

const MOVE = /^move (.+) (up|down)$/i;
const REMOVE = /^(?:dismiss|remove)\b/i;

const activate = (control, root, announce, event) => {
  const name = nameOf(control);
  if (control.tagName === "A") {
    event.preventDefault();
    announce(`${quote(name)} links to a placeholder destination (${control.getAttribute("href") || "no address"}) that does not exist on this site, so it was not followed.`);
    return;
  }
  if (control.getAttribute("role") === "tab") return selectTab(control, announce);
  if (control.hasAttribute("aria-pressed")) return togglePressed(control, announce);
  const header = control.closest("th");
  if (header) return sortTable(control, header, announce);
  const move = MOVE.exec(name);
  if (move) return moveItem(control, move[1], move[2].toLowerCase(), announce);
  if (REMOVE.test(name) && !control.closest("dialog, [popover]")) return removeItem(control, root, announce);
  announce(`${quote(name)} activated. The consuming application performs this action; this page sent nothing and saved nothing.`);
};

const wire = root => {
  const announce = createLog(root);
  let submitter = null;
  let invalid = [];

  root.addEventListener("click", event => {
    const control = event.target.closest?.(ACTIONS);
    if (!control || !root.contains(control) || isDisabled(control) || isNative(control, root.ownerDocument)) return;
    if (submits(control)) { submitter = control; invalid = []; return; }
    activate(control, root, announce, event);
  });

  // Native constraint validation runs before `submit`; each invalid field
  // fires a non-bubbling `invalid` event, so listen in the capture phase.
  root.addEventListener("invalid", event => {
    invalid.push(event.target);
    if (invalid.length === 1) {
      setTimeout(() => {
        const names = invalid.map(fieldName);
        announce(`the browser blocked submission: ${names.length} ${names.length === 1 ? "field needs" : "fields need"} attention (${names.join(", ")}). Nothing was sent.`);
        invalid = [];
      });
    }
  }, true);

  root.addEventListener("submit", event => {
    if (event.target.getAttribute("method") === "dialog") return;
    event.preventDefault();
    const by = event.submitter ?? submitter;
    announce(`the form passed the browser's validation${by ? ` and ${quote(nameOf(by))} would submit it` : ""}. The consuming application handles submission; nothing was sent.`);
    submitter = null;
  });
};

for (const marked of document.querySelectorAll("[data-demo]")) {
  const samples = marked.querySelectorAll(".motion-weight-sample");
  // A page-level Basic example renders in its own frame document, which is
  // wired there; its outer canvas holds only the iframe.
  for (const root of samples.length ? samples : [marked]) if (root.querySelector(ACTIONS)) wire(root);
}
