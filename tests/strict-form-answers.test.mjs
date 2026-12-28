// The strict form library after its first attack (2026-12-27): 66 of 93 hostile sources compiled, and many of
// those pages lost an answer, hid a message or sent a person to the wrong field. What was found is refused here
// by the rule written for it (tools/Presentation/FormAnswers.fs), and what could not be said now can.
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { compile, refused, registry, replace, root, run } from "./strict-profile.shared.mjs";

const LIBRARY = readFileSync(path.join(root, "compositions/form-sectioned.forma"), "utf8");
const read = name => readFileSync(path.join(root, `experiments/strict/form/source/${name}.forma`), "utf8");
const [REQUEST, VISIT] = ["request", "visit"].map(read);
const VIEW = readFileSync(path.join(root, "experiments/strict/form/form.view.json"), "utf8");
const bound = { library: LIBRARY, extra: { "form.view.json": VIEW }, policy: { viewContract: "form.view.json" } };
const request = change => ({ ...bound, source: change(REQUEST) });
const visit = change => ({ ...bound, source: change(VISIT) });
const same = text => text;
const page = options => { const built = compile(options); assert.equal(built.code, 0, built.text); return readFileSync(path.join(built.dir, "out/index.html"), "utf8"); };
// One more thing at the end of the first section of the request.
const also = markup => request(replace('<form-field id="since"', `${markup}<form-field id="since"`));

test("two answers the engine could not tell apart are refused", () => {
  const blank = '<option value="">اختر…</option>';
  const boxes = (name, event) => `<form-checkbox-group id="other" legend="And these?"><form-checkbox id="o1" event="${event}" name="${name}" value="a" label="A"></form-checkbox><form-checkbox id="o2" event="${event}" name="${name}" value="b" label="B"></form-checkbox></form-checkbox-group>`;
  const second = 'id="topic-billing" event="request:topic" name="topic" value="billing"';
  const kinds = '<form-radio-group id="other" legend="And this?"><form-radio id="o1" event="request:since" name="topic" value="a" label="A"></form-radio><form-radio id="o2" event="request:since" name="topic" value="b" label="B"></form-radio></form-radio-group>';
  assert.deepEqual(refused([
    ["two questions with one radio name", "FORMA-P029", /Two questions of this form name their radios 'topic'/, request(replace('<form-textarea id="details"', `${kinds}<form-textarea id="details"`))],
    ["two radios chosen", "FORMA-P029", /Two radios of one question are marked/, request(text => text.replace(' required></form-radio>', ' required checked></form-radio>').replace('refunds."', 'refunds." checked'))],
    ["two fields with one event", "FORMA-P039", /2 controls of this form send 'request:details'/, request(replace('event="request:since"', 'event="request:details"'))],
    ["a field with the form's event", "FORMA-P039", /the form's own event/, request(replace('event="request:since"', 'event="request:send"'))],
    ["two radios with one value", "FORMA-P039", /with the value 'access'/, request(replace(second, second.replace('"billing"', '"access"')))],
    ["the radios of one question with two events", "FORMA-P039", /'request:topic', 'request:since'/, request(replace(second, second.replace("request:topic", "request:since")))],
    ["two boxes with one event and no value", "FORMA-P039", /with the value 'on'/, request(text => text.replace('event="request:channel-phone"', 'event="request:channel-email"').replace(' value="email"', "").replace(' value="phone"', ""))],
    ["two boxes with one name and value", "FORMA-P039", /Two boxes named 'channel'/, request(replace('value="phone"', 'value="email"'))],
    ["two options with one value", "FORMA-P039", /2 options of this select/, visit(replace('value="south"', 'value="north"'))],
    ["two unnamed submits", "FORMA-P039", /Two buttons submit this form/, request(replace("<form-cancel", '<form-submit label="Send and close"></form-submit><form-cancel'))],
    ["the boxes of two questions with one name", "FORMA-P039", /name their boxes 'channel'/, request(replace('<form-field id="since"', `${boxes("channel", "request:other")}<form-field id="since"`))],
    ["a box alone with a group's name", "FORMA-P039", /name their boxes 'channel'/, request(replace('<form-field id="since"', '<form-consent id="agree" event="request:agree" name="channel" value="agreed" label="I agree"></form-consent><form-field id="since"'))],
    ["two questions with one event and different answers", "FORMA-P039", /Two questions of this form send 'request:channel-email'/, request(replace('<form-field id="since"', `${boxes("other", "request:channel-email")}<form-field id="since"`))],
    ["two options a browser reads as one", "FORMA-P039", /2 options of this select have the value 'New York'/, visit(replace(blank, `${blank}<option>New York</option><option value="New York">New\n  York</option>`))],
    ["a field that takes the form's own part", "FORMA-P053", /'reportValidity' takes the place/, request(replace('name="since"', 'name="reportValidity"'))]
  ]), []);
  // The same event on both boxes is well formed when their values tell them apart, and so are two named buttons.
  assert.equal(compile(request(replace('event="request:channel-phone"', 'event="request:channel-email"'))).code, 0);
  assert.equal(compile(request(text => text.replace('label="Send request"', 'name="send" label="Send request"').replace("<form-cancel", '<form-submit name="close" label="Send and close"></form-submit><form-cancel'))).code, 0);
});

test("a question that cannot be answered as asked is refused", () => {
  const blank = '<option value="">اختر…</option>';
  assert.deepEqual(refused([
    ["a required select that begins with an answer", "FORMA-P052", /first option has a value/, visit(replace(blank, ""))],
    ["the same with a prompt that has no value of its own", "FORMA-P052", /first option has a value/, visit(replace(blank, "<option>اختر…</option>"))],
    ["a required select with only its prompt", "FORMA-P052", /every option is empty/, visit(text => text.replace(/<option value="north[\s\S]*<\/option>/, ""))],
    ["a select with no options", "FORMA-P052", /nothing to choose from/, visit(text => text.replace(/<option[\s\S]*<\/option>/, ""))],
    ["two options selected", "FORMA-P052", /Two options are marked/, visit(text => text.replace('value="north"', 'value="north" selected').replace('value="south"', 'value="south" selected'))],
    ["a group with no choices", "FORMA-P052", /no choices/, also('<form-radio-group id="none" legend="Which?"></form-radio-group>')],
    ["a section with nothing in it", "FORMA-P052", /nothing under it/, request(replace('<form-section id="contact"', '<form-section id="empty" heading="Empty"></form-section><form-section id="contact"'))]
  ]), []);
});

test("a message that could never be read is refused, never dropped", () => {
  const refusal = 'error-when="detailsRefused" error-from="detailsMessage" required';
  assert.deepEqual(refused([
    ["a browser message on a field that takes anything", "FORMA-P050", /it never will/, request(replace(refusal, refusal.replace(" required", "")))],
    ["a browser message on radios none of which is required", "FORMA-P050", /it never will/, request(replace(' required></form-radio>', "></form-radio>"))],
    ["a browser message on radios that begin with an answer", "FORMA-P050", /it never will/, request(replace(' required></form-radio>', ' required checked></form-radio>'))],
    ["words with no state that shows them", "FORMA-P050", /Nothing says when this message shows/, request(replace(refusal, 'error-from="detailsMessage" required'))],
    ["a state with no words", "FORMA-P023", /'details-refused'/, request(replace(refusal, 'error-when="detailsRefused" required'))],
    ["a consent refused with no state", "FORMA-P050", /Nothing says when/, visit(replace('name="visit-consent"', 'name="visit-consent" error-from="message"'))],
    ["a summary with nothing in it", "FORMA-P050", /links to no field/, request(text => text.replace(/<form-summary-item[\s\S]*<\/form-summary-item>/, ""))]
  ]), []);
  // A field the browser can refuse without `required` keeps its message.
  assert.equal(compile(also('<form-field id="reply" event="settings:email" name="reply" type="email" label="Reply to" error="Enter an address such as name@example.org."></form-field>')).code, 0);
});

test("a summary's link leads to the field it is about", () => {
  const item = (target, key) => `for="${target}" when-from="${key}"`;
  assert.deepEqual(refused([
    ["the wrong field", "FORMA-P051", /shows for 'detailsRefused' and leads to 'channel-email', whose own message shows for 'channelRefused'/, request(replace(item("details", "detailsRefused"), item("channel-email", "detailsRefused")))],
    ["a field that is never refused", "FORMA-P051", /never says it was refused/, request(replace(item("details", "detailsRefused"), item("since", "detailsRefused")))],
    ["a group, not a control", "FORMA-P051", /'topic', which is not a field/, request(replace('for="topic-access"', 'for="topic"'))],
    ["a section", "FORMA-P051", /'request', which is not a field/, request(replace('for="details"', 'for="request"'))],
    ["the summary itself", "FORMA-P051", /'request-problems', which is not a field/, request(replace('for="details"', 'for="request-problems"'))],
    ["another field's words", "FORMA-P051", /says 'topicMessage' and leads to 'details', whose own message says 'detailsMessage'/, request(replace('when-from="detailsRefused" text-from="detailsMessage"></form-summary-item>', 'when-from="detailsRefused" text-from="topicMessage"></form-summary-item>'))],
    ["a refused field with no item", "FORMA-P051", /'detailsRefused'\) and the form's summary has no item/, request(text => text.replace(/<form-summary-item for="details"[\s\S]*?<\/form-summary-item>/, ""))],
    ["a summary that shows for one field only", "FORMA-P051", /stays hidden when only another is refused/, request(replace('when-from="requestRefused"', 'when-from="topicRefused"'))],
    ["one state for two fields", "FORMA-P051", /Two fields show their message for 'topicRefused'/, request(text => text.replaceAll("detailsRefused", "topicRefused"))]
  ]), []);
});

test("what a common form needs can be said: consent, a note, a link, one-time codes, times and direction", () => {
  const html = page(visit(same));
  assert.match(html, /<html lang="ar" dir="rtl">/);
  assert.match(html, /<input class="forma-checkbox__input" type="checkbox" id="visit-consent" name="visit-consent" data-event="visit:consent" value="agreed" required aria-labelledby="visit-consent-label" aria-describedby="visit-consent-description visit-consent-error">/);
  assert.match(html, /inputmode="numeric" id="visitor-code"[^>]*autocomplete="one-time-code"/);
  assert.match(html, /<input type="month" id="visit-month"/);
  assert.match(html, /<input type="time" id="visit-time"/);
  assert.match(html, /<form class="forma-form forma-stack" data-forma-required="marked"/);
  assert.deepEqual(refused([
    ["no language", "FORMA-C004", /needs 'lang'/, visit(replace(' lang="ar"', ""))],
    ["a direction that is not one", "FORMA-C011", /'dir' on <form-sectioned>/, visit(replace('dir="rtl"', 'dir="auto"'))],
    // Firefox and Safari keep such a value, as text; Chromium empties it.
    ["a month in the wrong form", "FORMA-P028", /not a month written yyyy-mm/, visit(replace('"2027-04"', '"04/2027"'))],
    ["a token no browser fills", "FORMA-C011", /'autocomplete'/, visit(replace("address-line1", "street"))]
  ]), []);
  // The mark is drawn, in no language, and has an empty alternative: `required` already says it.
  const css = readFileSync(path.join(root, "src/styles/components.css"), "utf8");
  assert.match(css, /\)::after \{ content: "\\a0\*"; content: "\\a0\*" \/ ""; \}/);
});

test("a page laid out against its language, and a number field that asks for a code, are refused", () => {
  assert.deepEqual(refused([
    ["Arabic from left to right", "FORMA-P054", /laid out from left to right/, visit(replace(' dir="rtl"', ""))],
    ["a postal code as a number", "FORMA-P055", /'postal-code', which is not a quantity/, also('<form-field id="post" event="settings:email" name="post" type="number" autocomplete="postal-code" label="Postal code"></form-field>')]
  ]), []);
  // Said aloud, or in Latin letters, the direction is the author's choice.
  assert.equal(compile(visit(replace('dir="rtl"', 'dir="ltr"'))).code, 0);
});

// A page written by hand may know what a rule cannot see, so there the same findings warn, and these say nothing.
test("ordinary HTML with Limen's lists, controls outside a form and radios that are events of their own draws no finding", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "forma-answers-"));
  const check = body => {
    writeFileSync(path.join(dir, "index.html"), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>T</title></head><body>${body}</body></html>`);
    writeFileSync(path.join(dir, "policy.json"), JSON.stringify({ schema: "forma.presentation-policy/1", registry: {}, stylesheets: [], scripts: [], exceptions: [] }));
    return run(dir, "check", "index.html").diagnostics.filter(d => /FORMA-P0(28|29|38|39|5\d)/.test(d.id)).map(d => `${d.severity} ${d.id}`);
  };
  const box = (attributes, words) => `<label><input ${attributes}>${words}</label>`;
  const [quiet, loud] = [[
    `<form data-event="save"><ul><template data-each="rows" data-key="id"><li>${box('type="checkbox" data-event="pick"', "Pick")}${box('type="text" data-event="name"', "Name")}</li></template></ul></form>`,
    `${box('type="text" data-event="find"', "Find")}${box('type="text" data-event="find"', "Find again")}`,
    `<form data-event="a">${box('type="text" data-event="q"', "Q")}</form><form data-event="b">${box('type="text" data-event="q"', "Q")}</form>`,
    `<form data-event="save"><template data-if="x">${box('type="text" data-event="q"', "Q")}</template><template data-if="y">${box('type="text" data-event="q"', "Q")}</template></form>`,
    `<form data-event="save">${box('type="radio" name="m" data-event="mode:fix"', "Fix")}${box('type="radio" name="m" data-event="mode:mark"', "Mark")}</form>`,
    `<form data-event="save"><div class="forma-field"><label for="p">P</label><input id="p" required><template data-if="bad"><p class="forma-validation-message">Differ.</p></template></div><div class="forma-field"><label for="r">R</label><input id="r" required><template data-if="bad"><p class="forma-validation-message">Differ.</p></template></div></form>`,
    // A browser reads a space as the T between a date and a time, and a follow-up question may sit inside a group.
    '<label>When<input type="datetime-local" value="2026-01-02 10:00"></label>',
    `<div role="radiogroup" aria-label="Q">${box('type="radio" name="q" value="a"', "A")}${box('type="radio" name="q" value="b"', "B")}<div role="radiogroup" aria-label="More">${box('type="radio" name="r" value="a"', "A")}${box('type="radio" name="r" value="b"', "B")}</div></div>`,
    // One question in two groups; a button that only closes the dialog; a button of another form.
    `<form><fieldset role="radiogroup"><legend>Plan</legend>${["ab", "cd"].map(set => `<fieldset class="forma-choice-group"><legend>${set}</legend>${[...set].map(v => box(`type="radio" name="plan" value="${v}"`, v)).join("")}</fieldset>`).join("")}</fieldset></form>`,
    '<form data-event="save"><button>Save</button><button formmethod="dialog">Cancel</button><button form="other">Send</button></form>',
    // A script may fill a select, and a hidden field is not typed into.
    '<label for="s">S</label><select id="s"></select><form data-event="save"><input type="hidden" name="csrf" value="x"></form>',
    '<label for="s">S</label><select id="s" required data-bind-value="chosen"><option value="a">A</option></select>'
  ], [
    [`<form data-event="save">${box('type="text" data-event="q"', "A")}${box('type="text" data-event="q"', "B")}</form>`, ["warning FORMA-P039"]],
    ['<label for="s">S</label><select id="s" required><option value="a">A</option></select>', ["warning FORMA-P052"]]
  ]];
  assert.ok(registry);
  assert.deepEqual(quiet.map(check), quiet.map(() => []));
  loud.forEach(([body, expected]) => assert.deepEqual(check(body), expected));
  const arabic = body => {
    writeFileSync(path.join(dir, "index.html"), `<!doctype html><html lang="ar"><head><meta charset="utf-8"><title>T</title></head>${body}</html>`);
    return run(dir, "check", "index.html").diagnostics.filter(d => d.id === "FORMA-P054").length;
  };
  assert.deepEqual(['<body dir="rtl"><h1>x</h1></body>', "<body><h1>x</h1></body>"].map(arabic), [0, 1]);
});
