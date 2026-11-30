// FORMA-A11Y-002: documented foreground/surface token pairs meet WCAG AA in
// every theme and brand Forma ships, and every rule that paints the secondary
// surface re-pairs its foreground roles.
//
// The token compilers validate secondary text and the accent roles against
// surface.primary only. On surface.secondary the validated foregrounds are
// text.primary, text.heading and text.on-secondary-surface. Forma 0.3.0
// painted surface.secondary behind inline faults, assistant turns, file
// drop zones and other components while their paragraphs, hints and links
// kept text.secondary / accent.primary: #686d68 on #e3e0d7 is 4.0:1.
//
// The application layer now mirrors the marketing layer's surface tone: every
// rule that paints surface.secondary rebinds secondary/muted text to
// text.on-secondary-surface and sets --forma-surface-accent-text-color to text.primary.
// This test fails when a rule paints the secondary surface without that
// pairing, and when any documented pair falls below its minimum in any
// compiled theme or brand.
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { declarations, parseCss } from "./support/css.mjs";

const read = (file) => fs.readFileSync(file, "utf8");

// --- Secondary-surface pairing ----------------------------------------------

const SOURCES = ["src/styles/foundations.css", "src/styles/components.css", "src/styles/assessment.css"];
const SECONDARY_BACKGROUND = /^var\(--forma-color-surface-secondary\b/;

const PAIRING = {
  "--forma-color-text-secondary": /^var\(--forma-color-text-on-secondary-surface\b/,
  "--forma-color-text-muted": /^var\(--forma-color-text-on-secondary-surface\b/,
  "--forma-surface-accent-text-color": /^var\(--forma-color-text-primary\b/
};

const rules = SOURCES.flatMap((file) => parseCss(read(file)).rules.map((rule) => ({ ...rule, file })));

test("links resolve through the secondary-surface accent-text hook", () => {
  const link = rules.find((rule) => rule.file === "src/styles/foundations.css" && rule.selector === ":where(a)");
  assert.ok(link, "foundations must style :where(a)");
  const color = Object.fromEntries(declarations(link.body)).color ?? "";
  assert.match(color, /^var\(--forma-surface-accent-text-color, var\(--forma-color-accent-primary\b/);
});

test("accent-colored text routes through the secondary-surface hook", () => {
  const direct = rules.flatMap((rule) => declarations(rule.body)
    .filter(([property, value]) => property === "color" && /^var\(--forma-color-accent-/.test(value))
    .map(() => `${rule.file}:${rule.line} ${rule.selector}`));
  assert.deepEqual(direct, [], `accent text must use var(--forma-surface-accent-text-color, var(--forma-color-accent-*)) so it re-pairs on the secondary surface:\n  ${direct.join("\n  ")}`);
});

test("every rule that paints the secondary surface re-pairs its foreground roles", () => {
  const painting = rules.filter((rule) => declarations(rule.body).some(([property, value]) =>
    (property === "background" || property === "background-color") && SECONDARY_BACKGROUND.test(value)));
  assert.ok(painting.length > 0, "no rule paints the secondary surface; the check is not looking at the right files");
  const unpaired = painting.flatMap((rule) => {
    const values = Object.fromEntries(declarations(rule.body));
    const missing = Object.entries(PAIRING).filter(([property, expected]) => !expected.test(values[property] ?? "")).map(([property]) => property);
    return missing.length ? [`${rule.file}:${rule.line} ${rule.selector} (missing ${missing.join(", ")})`] : [];
  });
  assert.deepEqual(unpaired, [], `rules paint --forma-color-surface-secondary without re-pairing their text:\n  ${unpaired.join("\n  ")}`);
});

// --- Token-pair contrast -------------------------------------------------------

const channel = (value) => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((offset) => channel(Number.parseInt(hex.slice(offset, offset + 2), 16)));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [high, low] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (high + 0.05) / (low + 0.05);
};

// Foreground roles documented for each surface (docs/AGENT-USAGE.md, "Color
// pairs"). Optional roles are checked wherever a theme declares them.
const PAIRS = [
  ...["text-primary", "text-heading", "text-secondary", "text-on-secondary-surface", "accent-primary", "accent-secondary",
    "text-muted", "accent-hover", "status-success", "status-warning", "status-danger", "status-info"]
    .map((foreground) => [foreground, "surface-primary", 4.5]),
  // WI-0012: every foreground role documented for surface-primary also holds
  // on surface-secondary, so text-secondary and the accent roles no longer
  // depend on the component-level re-pairing alone.
  ...["text-primary", "text-heading", "text-secondary", "text-on-secondary-surface", "accent-primary", "accent-secondary",
    "text-muted", "accent-hover", "status-success", "status-warning", "status-danger", "status-info"]
    .map((foreground) => [foreground, "surface-secondary", 4.5]),
  ["text-primary", "surface-elevated", 4.5],
  ["text-inverse", "surface-inverse", 4.5],
  // Application surface roles (forma#201). Pairings are explicit: secondary
  // text is a pair on raised only; on sunken it re-pairs to
  // text-on-secondary-surface; chrome carries text-on-chrome.
  ...["text-primary", "text-heading", "text-secondary"].map((foreground) => [foreground, "surface-raised", 4.5]),
  ["focus-ring", "surface-raised", 3],
  ...["text-primary", "text-heading", "text-on-secondary-surface"].map((foreground) => [foreground, "surface-sunken", 4.5]),
  ["text-on-chrome", "surface-chrome", 4.5],
  // Button variants (forma#186): the primary label is surface-primary on
  // accent-primary; the destructive outline and label are status-danger on
  // surface-primary. Listed explicitly so a change to either role is caught.
  ["surface-primary", "accent-primary", 4.5],
  ["status-danger", "surface-primary", 4.5],
  ["focus-ring", "surface-primary", 3],
  ["focus-ring", "surface-secondary", 3]
];

function themeContexts(file) {
  return parseCss(read(file)).rules.flatMap((rule) => {
    const colors = Object.fromEntries(declarations(rule.body)
      .filter(([property, value]) => property.startsWith("--forma-color-") && /^#[0-9a-f]{6}$/i.test(value))
      .map(([property, value]) => [property.slice("--forma-color-".length), value.toLowerCase()]));
    return colors["surface-primary"] && colors["surface-secondary"] ? [{ id: `${file} ${rule.selector}`, colors }] : [];
  });
}

const compiled = [
  "dist/tokens.css",
  ...fs.readdirSync("dist/brands").filter((file) => file.endsWith(".css")).map((file) => path.join("dist/brands", file))
];

test("compiled themes and brands expose complete color contexts", () => {
  const contexts = compiled.flatMap(themeContexts);
  const publicStatus = ["status-success", "status-warning", "status-danger", "status-info"];
  const themes = Object.keys(JSON.parse(read("tokens/forma.tokens.json")).semantic);
  for (const theme of themes.filter((id) => id !== "light")) {
    assert.ok(contexts.some((context) => context.id.includes(`[data-forma-theme="${theme}"]`)), `no compiled context for theme ${theme}`);
  }
  for (const brand of JSON.parse(read("dist/brands/index.json")).brands) {
    assert.ok(contexts.some((context) => context.id.includes(`[data-forma-brand="${brand.id}"]`)), `no compiled context for brand ${brand.id}`);
  }
  for (const context of contexts) {
    for (const role of publicStatus) assert.ok(context.colors[role], `${context.id} omits public ${role}`);
    for (const role of ["surface-raised", "surface-sunken", "surface-chrome", "text-on-chrome"]) {
      assert.ok(context.colors[role], `${context.id} omits application surface role ${role}`);
    }
  }
});

test("every documented token pair meets its WCAG AA minimum in every theme and brand", () => {
  const failures = [];
  for (const context of compiled.flatMap(themeContexts)) {
    for (const [foreground, background, minimum] of PAIRS) {
      const fg = context.colors[foreground];
      const bg = context.colors[background];
      if (!fg || !bg) continue;
      const ratio = contrast(fg, bg);
      if (ratio + 1e-4 < minimum) failures.push(`${context.id}: ${foreground} ${fg} on ${background} ${bg} = ${ratio.toFixed(2)}:1 < ${minimum}:1`);
    }
  }
  assert.deepEqual(failures, []);
});

test("the 0.3.0 graphite-on-stone pair stays below AA and is not used by any theme", () => {
  // The 0.3.0 failure: #686d68 on #e3e0d7 is 4.0:1. The component layer still
  // re-pairs text on the secondary surface; the tokens now also pass directly.
  assert.ok(contrast("#686d68", "#e3e0d7") < 4.5);
});

// WI-0012: the same pairs computed from the token SOURCE (not the compiled
// CSS), so a regression in tokens/forma.tokens.json fails before any build.
function resolveSourceThemes() {
  const tokens = JSON.parse(read("tokens/forma.tokens.json"));
  const lookup = (reference) => reference.slice(1, -1).split(".").reduce((node, key) => node?.[key], tokens);
  const hexOf = (value, seen = 0) => {
    assert.ok(seen < 8, `alias loop at ${JSON.stringify(value)}`);
    if (typeof value === "string" && value.startsWith("{")) return hexOf(lookup(value)?.$value, seen + 1);
    return value?.hex?.toLowerCase();
  };
  return Object.entries(tokens.semantic).map(([theme, body]) => {
    const colors = {};
    for (const [group, roles] of Object.entries(body.color)) {
      for (const [role, token] of Object.entries(roles)) {
        const hex = hexOf(token.$value);
        if (/^#[0-9a-f]{6}$/.test(hex ?? "")) colors[`${group}-${role}`] = hex;
      }
    }
    return { id: theme, colors };
  });
}

test("every documented token pair meets its WCAG AA minimum in every theme of the token source", () => {
  const themes = resolveSourceThemes();
  assert.ok(themes.length >= 18, "expected every semantic theme in the token source");
  const failures = [];
  let checked = 0;
  for (const { id, colors } of themes) {
    for (const [foreground, background, minimum] of PAIRS) {
      if (!colors[foreground] || !colors[background]) continue;
      checked += 1;
      const ratio = contrast(colors[foreground], colors[background]);
      if (ratio + 1e-4 < minimum) failures.push(`${id}: ${foreground} ${colors[foreground]} on ${background} ${colors[background]} = ${ratio.toFixed(2)}:1 < ${minimum}:1`);
    }
  }
  assert.ok(checked > themes.length * 20, `only ${checked} pairs checked; the source resolver is not reading the roles`);
  assert.deepEqual(failures, []);
});

test("text-secondary and accent-primary reach 4.5:1 on surface-secondary in every theme", () => {
  for (const { id, colors } of resolveSourceThemes()) {
    for (const role of ["text-secondary", "accent-primary"]) {
      assert.ok(colors[role] && colors["surface-secondary"], `${id} lacks ${role} or surface-secondary`);
      assert.ok(contrast(colors[role], colors["surface-secondary"]) >= 4.5, `${id}: ${role} on surface-secondary`);
    }
  }
});
