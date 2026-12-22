// Measures shared by the catalog squeeze sweep (tests/conformance) and the rendered gate (render-check.mjs).
// Each runs in the page and returns plain findings. `frame` is a selector for the box content is confined to
// (a column), or null for the whole page.

// A word that is on two lines although, set on one line, it needs no more than `share` of the frame's content width.
// The existing word-integrity check excuses any word wider than its nearest block. This one does not excuse a
// block the component itself squeezed: a component may spend part of its column on padding, markers and
// companions, but once a word that needs 60% of the column or less cannot sit on one line, it should have stacked.
export const splitWords = (page, frame = null, share = 0.6) => page.evaluate(({ selector, share }) => {
  const box = selector ? document.querySelector(selector) : document.documentElement;
  const style = getComputedStyle(box);
  const available = box.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
  const lines = (range) => new Set(Array.from(range.getClientRects()).filter((rect) => rect.width > 0).map((rect) => Math.round(rect.top))).size;
  const walker = document.createTreeWalker(selector ? box : document.body, NodeFilter.SHOW_TEXT);
  const texts = [];
  for (let node = walker.nextNode(); node; node = walker.nextNode()) texts.push(node);
  const describe = (element) => element.tagName.toLowerCase() + Array.from(element.classList).slice(0, 1).map((name) => "." + name).join("");
  // The width a piece of text takes on one line, in the font of the element that holds it.
  const natural = (text, piece) => {
    const probe = document.createElement("span");
    probe.style.cssText = "white-space:nowrap;position:absolute;visibility:hidden";
    probe.textContent = piece;
    text.parentElement.appendChild(probe);
    const width = probe.getBoundingClientRect().width;
    probe.remove();
    return width;
  };
  return texts
    .filter((text) => text.parentElement?.checkVisibility())
    .flatMap((text) => Array.from(text.data.matchAll(/\S+/g)).flatMap((token) => {
      // A run with no space in it (a URL, a path, a hash) that is wider than the column has to break somewhere:
      // that is containment, wherever the break lands. Hyphens and slashes are break opportunities inside a run.
      if (natural(text, token[0]) > available) return [];
      return Array.from(token[0].matchAll(/[^\-/\u2010-\u2014]{2,}/g), (match) => {
        const range = document.createRange();
        range.setStart(text, token.index + match.index);
        range.setEnd(text, token.index + match.index + match[0].length);
        if (lines(range) < 2) return null;
        const width = natural(text, match[0]);
        return width <= available * share ? `"${match[0].slice(0, 30)}" (${Math.round(width)}px) split in ${describe(text.parentElement)}, ${Math.round(available)}px available` : null;
      });
    }))
    .filter(Boolean)
    .filter((entry, index, all) => all.indexOf(entry) === index)
    .slice(0, 12);
}, { selector: frame, share });

// Boxes that reach past the frame's right edge and are not inside a scroller the component declares.
export const escapes = (page, frame = null) => page.evaluate((selector) => {
  const box = selector ? document.querySelector(selector) : document.body;
  const limit = (selector ? box.getBoundingClientRect().right : document.documentElement.clientWidth) + 1;
  const scrolls = (element) => /auto|scroll/.test(getComputedStyle(element).overflowX);
  const insideScroller = (element) => { for (let parent = element.parentElement; parent && parent !== box; parent = parent.parentElement) if (scrolls(parent)) return true; return false; };
  const describe = (element) => element.tagName.toLowerCase() + Array.from(element.classList).slice(0, 1).map((name) => "." + name).join("");
  // An overlay anchored to the viewport (a toast region, a flyout) is not in the column at all.
  const anchoredToViewport = (element) => { for (let node = element; node && node !== box; node = node.parentElement) if (getComputedStyle(node).position === "fixed") return true; return false; };
  return Array.from(box.querySelectorAll("*"))
    .filter((element) => element.checkVisibility() && !anchoredToViewport(element))
    .filter((element) => { const rect = element.getBoundingClientRect(); return rect.width > 0 && rect.height > 1 && rect.right > limit; })
    .filter((element) => !insideScroller(element))
    .filter((element, _, all) => !all.some((other) => other !== element && other.contains(element)))
    .map((element) => `${describe(element)} reaches ${Math.round(element.getBoundingClientRect().right - limit + 1)}px past the frame`)
    .filter((entry, index, all) => all.indexOf(entry) === index)
    .slice(0, 8);
}, frame);

// Text cut off by a box that hides its overflow and offers no scrolling.
export const clippedText = (page, frame = null) => page.evaluate((selector) => {
  const root = selector ? document.querySelector(selector) : document.body;
  const describe = (element) => element.tagName.toLowerCase() + Array.from(element.classList).slice(0, 1).map((name) => "." + name).join("");
  const ownText = (element) => Array.from(element.childNodes).some((node) => node.nodeType === 3 && node.data.trim() !== "");
  return Array.from(root.querySelectorAll("*"))
    .filter((element) => element.checkVisibility() && ownText(element))
    .filter((element) => element.clientWidth > 2)
    .filter((element) => {
      const style = getComputedStyle(element);
      if (!/hidden|clip/.test(style.overflowX) || style.textOverflow === "ellipsis") return false;
      // The text's own boxes, not scrollWidth: a marker or a negative margin may overhang a clipping box by design.
      const edge = element.getBoundingClientRect();
      const range = document.createRange();
      range.selectNodeContents(element);
      return Array.from(range.getClientRects()).some((rect) => rect.width > 0 && (rect.right > edge.right + 1 || rect.left < edge.left - 1));
    })
    .map((element) => `${describe(element)} cuts off "${element.textContent.trim().slice(0, 24)}" (${element.scrollWidth}px of text in ${element.clientWidth}px)`)
    .filter((entry, index, all) => all.indexOf(entry) === index)
    .slice(0, 8);
}, frame);
