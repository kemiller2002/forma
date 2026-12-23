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

// Pure. WCAG 2 relative luminance of an sRGB colour given as [r, g, b] in 0..255.
export const luminance = rgb => {
  const [r, g, b] = rgb.map(value => value / 255).map(value => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// Pure. WCAG 2 contrast ratio of two sRGB colours, 1 to 21.
export const contrastRatio = (one, other) => {
  const [light, dark] = [luminance(one), luminance(other)].sort((a, b) => b - a);
  return (light + 0.05) / (dark + 0.05);
};

// Pure. The ratio WCAG 1.4.3 asks of text this size: 3 for large text (24px, or 18.66px bold), else 4.5.
export const requiredRatio = ({ size, bold }) => (size >= 24 || (bold && size >= 18.66) ? 3 : 4.5);

// Pure. The samples whose text does not reach its required ratio.
export const failingContrast = samples => samples
  .map(sample => ({ ...sample, ratio: contrastRatio(sample.text, sample.behind), needed: requiredRatio(sample) }))
  .filter(sample => sample.ratio < sample.needed);

// Pure. The samples whose text does not reach its required ratio, as findings.
export const contrastFindings = samples => failingContrast(samples)
  .map(sample => `${sample.where} "${sample.words}" is ${sample.ratio.toFixed(2)}:1 against its background; text this size needs ${sample.needed}:1`)
  .filter((entry, index, all) => all.indexOf(entry) === index)
  .slice(0, 12);

// The colour of each visible piece of text and of what is painted behind it. The colours are composed in a
// canvas, so any CSS colour syntax and any stack of translucent backgrounds resolves to what the browser paints.
// Not measured, and so never reported: text over a background image or gradient, text in a disabled control
// (WCAG exempts it), text under an ancestor that is not fully opaque, placeholder text, and text whose colour
// is fully transparent (a component that hides a character to draw a replacement over it).
export const textColours = (page, frame = null) => page.evaluate((selector) => {
  const root = selector ? document.querySelector(selector) : document.body;
  const canvas = Object.assign(document.createElement("canvas"), { width: 1, height: 1 });
  const paint = canvas.getContext("2d", { willReadFrequently: true });
  const painted = (colours) => {
    paint.fillStyle = "#fff";
    paint.fillRect(0, 0, 1, 1);
    colours.forEach((colour) => { paint.fillStyle = colour; paint.fillRect(0, 0, 1, 1); });
    return Array.from(paint.getImageData(0, 0, 1, 1).data.slice(0, 3));
  };
  const chain = (element) => { const list = []; for (let node = element; node; node = node.parentElement) list.unshift(node); return list; };
  const describe = (element) => element.tagName.toLowerCase() + Array.from(element.classList).slice(0, 1).map((name) => "." + name).join("");
  const ownText = (element) => Array.from(element.childNodes).filter((node) => node.nodeType === 3).map((node) => node.data.trim()).filter(Boolean).join(" ");
  return Array.from(root.querySelectorAll("*"))
    .filter((element) => element.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && ownText(element) !== "")
    .filter((element) => { const rect = element.getBoundingClientRect(); return rect.width > 1 && rect.height > 1; })
    .filter((element) => !element.closest(":disabled, [aria-disabled='true'], [inert]"))
    .flatMap((element) => {
      const ancestors = chain(element).map((node) => getComputedStyle(node));
      if (ancestors.some((style) => style.backgroundImage !== "none" || Number(style.opacity) < 1)) return [];
      const style = ancestors.at(-1);
      const backgrounds = ancestors.map((entry) => entry.backgroundColor);
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = style.color;
      paint.fillRect(0, 0, 1, 1);
      if (paint.getImageData(0, 0, 1, 1).data[3] === 0) return [];
      const range = document.createRange();
      range.selectNodeContents(Array.from(element.childNodes).find((node) => node.nodeType === 3 && node.data.trim() !== ""));
      const rect = Array.from(range.getClientRects()).find((box) => box.width > 1 && box.height > 1);
      if (!rect) return [];
      return [{ where: describe(element), words: ownText(element).slice(0, 30), size: parseFloat(style.fontSize), bold: Number(style.fontWeight) >= 700,
        colour: style.color, box: { x: rect.x + scrollX, y: rect.y + scrollY, width: rect.width, height: rect.height },
        behind: painted(backgrounds), text: painted([...backgrounds, style.color]) }];
    });
}, frame);

// The colour the browser really paints behind a piece of text: the page is photographed with all text made
// transparent, and the most common colour in the text's box is taken. This sees what ancestor backgrounds do
// not: a background drawn by a pseudo-element or by a positioned sibling. Returns null where no picture can be
// taken (the text is outside the page).
const paintedBehind = async (page, sample) => {
  const shot = await page.screenshot({ fullPage: true, clip: sample.box, animations: "disabled", caret: "hide" }).catch(() => null);
  return shot && page.evaluate(async ({ image, colour }) => {
    const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
    const canvas = Object.assign(document.createElement("canvas"), { width: picture.width, height: picture.height });
    const paint = canvas.getContext("2d", { willReadFrequently: true });
    paint.drawImage(picture, 0, 0);
    const pixels = paint.getImageData(0, 0, picture.width, picture.height).data;
    const counts = new Map();
    for (let at = 0; at < pixels.length; at += 4) { const key = `${pixels[at]},${pixels[at + 1]},${pixels[at + 2]}`; counts.set(key, (counts.get(key) ?? 0) + 1); }
    const behind = [...counts.entries()].sort((a, b) => b[1] - a[1])[0][0].split(",").map(Number);
    const one = Object.assign(document.createElement("canvas"), { width: 1, height: 1 }).getContext("2d");
    one.fillStyle = `rgb(${behind.join(" ")})`;
    one.fillRect(0, 0, 1, 1);
    one.fillStyle = colour;
    one.fillRect(0, 0, 1, 1);
    return { behind, text: Array.from(one.getImageData(0, 0, 1, 1).data.slice(0, 3)) };
  }, { image: shot.toString("base64"), colour: sample.colour });
};

const HIDE_TEXT = "*, *::before, *::after { color: transparent !important; -webkit-text-fill-color: transparent !important; text-shadow: none !important; transition: none !important; animation: none !important; }";

// Low-contrast text as findings. Text is first judged against its ancestors' backgrounds; each piece that fails
// is then judged again against the colour really painted behind it, so that a background drawn another way is
// not reported as a failure.
export const lowContrast = async (page, frame = null) => {
  const suspects = failingContrast(await textColours(page, frame)).slice(0, 40);
  if (suspects.length === 0) return [];
  const hide = await page.addStyleTag({ content: HIDE_TEXT });
  const confirmed = await suspects.reduce(async (earlier, sample) => {
    const done = await earlier;
    const seen = await paintedBehind(page, sample);
    return seen ? [...done, { ...sample, ...seen }] : done;
  }, Promise.resolve([]));
  await hide.evaluate(node => node.remove());
  return contrastFindings(confirmed);
};
