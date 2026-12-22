// Region queries. A Forma component restacks through `@media (width < N)`, which reads the viewport. A component
// in a grid cell, a sidebar half or a pane is narrow while the viewport is wide, so the rule never fires and a
// fluid track collapses. Forma's layout slots are query containers named `forma-region`; this module gives every
// plain viewport-width block a twin that reads the region instead, placed directly after it so the cascade order
// is unchanged. A block opts out by carrying `forma:viewport-only` on its opening line (overlays sized in
// viewport units, for example). Pure functions; the build applies them to dist/components.css.

const OPENING = /^(\s*)@media \(width < ([0-9.]+rem)\) \{/;
const depthChange = line => (line.match(/\{/g) ?? []).length - (line.match(/\}/g) ?? []).length;

// Splits the lines into runs: { kind: "text" | "block", lines, width }.
const runs = lines => lines.reduce(({ done, open }, line) => {
  if (open) {
    const depth = open.depth + depthChange(line);
    const grown = { ...open, depth, lines: [...open.lines, line] };
    return depth === 0 ? { done: [...done, grown], open: null } : { done, open: grown };
  }
  const match = OPENING.exec(line);
  if (match) {
    const block = { kind: "block", width: match[2], depth: depthChange(line), lines: [line] };
    return block.depth === 0 ? { done: [...done, block], open: null } : { done, open: block };
  }
  const last = done.at(-1);
  return last?.kind === "text"
    ? { done: [...done.slice(0, -1), { ...last, lines: [...last.lines, line] }], open: null }
    : { done: [...done, { kind: "text", lines: [line] }], open: null };
}, { done: [], open: null });

const viewportOnly = block => /forma:viewport-only/.test(block.lines.slice(0, 2).join("\n"));

const twin = block => [block.lines[0].replace(`@media (width < ${block.width})`, `@container forma-region (width < ${block.width})`), ...block.lines.slice(1)];

export const regionBlocks = css => {
  const { done, open } = runs(css.split("\n"));
  if (open) throw new Error(`Unclosed @media block at "${open.lines[0].trim()}".`);
  return done.filter(run => run.kind === "block" && !viewportOnly(run));
};

export const withRegionQueries = css => {
  const { done, open } = runs(css.split("\n"));
  if (open) throw new Error(`Unclosed @media block at "${open.lines[0].trim()}".`);
  return done
    .flatMap(run => (run.kind === "block" && !viewportOnly(run) ? [...run.lines, ...twin(run)] : run.lines))
    .join("\n");
};
