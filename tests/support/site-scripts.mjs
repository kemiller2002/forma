// The documentation site's script allowance, shared by the site tests.
// Every page loads exactly one audited runtime diagnostic (DF-FORMA-2026-0002).
// A page may additionally load the site-only demonstration script
// (site/demo.js -> assets/demo.js, DF-FORMA-2026-0003) once, and only when it
// renders an example marked data-demo. Nothing else may execute.
export const RUNTIME_SCRIPT = /\s*<script type="module" src="[^"]*assets\/runtime\.js"><\/script>/g;
export const DEMO_SCRIPT = /\s*<script type="module" src="[^"]*assets\/demo\.js"><\/script>/g;

export const hasDemoExamples = html => /\sdata-demo(?=[\s>])/.test(html);

// The page with its allowed scripts removed: runtime always, demo only where
// the page actually has demo examples.
export const stripAllowedScripts = html => {
  const withoutRuntime = html.replace(RUNTIME_SCRIPT, "");
  return hasDemoExamples(html) ? withoutRuntime.replace(DEMO_SCRIPT, "") : withoutRuntime;
};

// Problems with a page's scripts; empty when the page follows the allowance.
export const scriptProblems = html => {
  const runtime = html.match(RUNTIME_SCRIPT) ?? [];
  const demo = html.match(DEMO_SCRIPT) ?? [];
  return [
    runtime.length !== 1 && `loads the runtime diagnostic ${runtime.length} times (expected exactly once)`,
    demo.length > 1 && `loads the demo script ${demo.length} times`,
    demo.length === 1 && !hasDemoExamples(html) && "loads the demo script but renders no data-demo example",
    demo.length === 0 && hasDemoExamples(html) && "renders a data-demo example without loading the demo script",
    /<script\b/i.test(stripAllowedScripts(html)) && "contains a script other than the runtime diagnostic and the site-only demo script"
  ].filter(Boolean);
};
