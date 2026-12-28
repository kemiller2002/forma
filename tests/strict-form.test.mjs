// The second strict family: a sectioned form (compositions/form-sectioned.forma, contracts/layouts/LAY-FORM-SECTIONED).
// It tests whether Forma's own form components can be authored under the strict profile, and the features the
// compiler needed for that: parameters that take one of a list, flags, attributes kept only when a parameter is
// given, a grammar for a select's options, regions inside a region, and a rule for where a form is sent.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { compile, refused, replace, root, run } from "./strict-profile.shared.mjs";
import { VALUES } from "./strict-form.values.mjs";

const LIBRARY = readFileSync(path.join(root, "compositions/form-sectioned.forma"), "utf8");
const SOURCE = readFileSync(path.join(root, "experiments/strict/form/source/index.forma"), "utf8");
const VIEW = readFileSync(path.join(root, "experiments/strict/form/form.view.json"), "utf8");
// The form's behaviour is the application's, so every workspace names the Limen view contract its bindings are checked against.
const bound = { extra: { "form.view.json": VIEW }, policy: { viewContract: "form.view.json" } };
const page = change => ({ library: LIBRARY, source: change(SOURCE), ...bound });
const REQUEST = readFileSync(path.join(root, "experiments/strict/form/source/request.forma"), "utf8");
const request = change => ({ library: LIBRARY, source: change(REQUEST), ...bound });
const same = text => text;

test("the sectioned form compiles under the strict profile, verifies, and is written as Forma's components", () => {
  const built = compile(page(same));
  assert.equal(built.code, 0, built.text);
  assert.equal(run(built.dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict").code, 0);
  const html = readFileSync(path.join(built.dir, "out/index.html"), "utf8");
  // A flag is written bare, or not at all; an optional type is left to the browser's default.
  assert.match(html, /<input id="first-name" name="first-name" data-event="settings:first-name" autocomplete="given-name" required aria-describedby="first-name-error">/);
  assert.match(html, /<input type="password" id="current-password" name="current-password" data-event="settings:current-password" autocomplete="current-password">/);
  // A reference is written only for what the field has: a description, a message, a refusal the engine projects.
  assert.match(html, /id="email-description">[^<]+<\/span><input type="email"[^>]* aria-describedby="email-description email-error email-refused" data-bind-aria-invalid="emailRefused">/);
  assert.match(html, /<p class="forma-validation-message forma-validation-message--when-invalid" id="email-error"><span class="forma-validation-message__mark" aria-hidden="true">!<\/span>Enter an email address such as name@example\.org\.<\/p>/);
  assert.match(html, /<template data-if="emailRefused"><p class="forma-validation-message" id="email-refused">.*?<span data-text="emailMessage"><\/span><\/p><\/template>/);
  assert.doesNotMatch(html, /current-password-error|data-bind-aria-invalid="[^e]/);
  assert.doesNotMatch(html, /first-name-description/);
  assert.match(html, /<option value="eu" selected>Europe<\/option>/);
  // The form and its submit are the application's: an event, and a state the engine projects.
  assert.match(html, /<form class="forma-form forma-stack" data-forma-required="marked" method="post" data-event="settings:save">/);
  assert.match(html, /<button type="submit" data-forma-variant="primary" data-bind-disabled="saving">Save changes<\/button>/);
  assert.match(html, /<template data-if="refused"><div class="forma-alert" data-state="blocked" role="alert" tabindex="-1" data-focus-target="refused">/);
  assert.match(html, /<template data-if="saved"><div class="forma-alert" data-state="ok" role="status" tabindex="-1" data-focus-target="saved">/);
});

test("a control comes from a composition, and a parameter takes only what the composition lists", () => {
  const field = '<form-field id="first-name"';
  const select = '<form-select id="region"';
  const inSection = text => page(replace(field, `${text}${field}`));
  const onField = text => page(replace(field, `${field} ${text}`));
  assert.deepEqual(refused([
    ["a native input", "FORMA-S001", /<input> is not allowed/, inSection('<input name="x">')],
    ["a native button", "FORMA-S001", /<button> is not allowed/, inSection('<button type="submit">Go</button>')],
    ["a paragraph among fields", "FORMA-S001", /<p> is not allowed/, inSection("<p>Note</p>")],
    ["a hidden field", "FORMA-C011", /'type' on <form-field> is 'hidden'/, onField('type="hidden"')],
    ["a file upload", "FORMA-C011", /is 'file'/, onField('type="file"')],
    ["a type in capitals", "FORMA-C011", /is 'PASSWORD'/, onField('type="PASSWORD"')],
    ["a flag given a value", "FORMA-C011", /'required' on <form-field> is a flag/, page(replace('error="Enter your first name." required', 'error="Enter your first name." required="no"'))],
    ["an autocomplete value not listed", "FORMA-C011", /'autocomplete' on <form-field>/, page(replace('autocomplete="given-name"', 'autocomplete="impp"'))],
    ["a handler on a field", "FORMA-C003", /'onfocus' is not a parameter/, onField('onfocus="x()"')],
    ["a binding on a field", "FORMA-S003", /'data-event' may not be set/, onField('data-event="save"')],
    ["a field outside a section", "FORMA-S001", /<form-field> is not a composition/, page(replace("<form-actions>", '<form-field id="x" label="X" name="x" event="settings:email"></form-field><form-actions>'))],
    ["a submit outside the actions", "FORMA-S001", /<form-submit> is not a composition/, inSection('<form-submit label="Go"></form-submit>')]
  ]), []);
});

test("a select's choices are options that hold words, and nothing else", () => {
  const option = '<option value="na">North America</option>';
  const choices = text => page(replace(option, text));
  assert.deepEqual(refused([
    ["an option with a handler", "FORMA-S003", /'onclick' is not an attribute <option> may carry/, choices('<option value="na" onclick="x()">North America</option>')],
    ["an element inside an option", "FORMA-S001", /<b> is not allowed/, choices("<option><b>North</b> America</option>")],
    ["a group of options", "FORMA-S001", /<optgroup> is not allowed/, choices(`<optgroup label="West">${option}</optgroup>`)],
    ["loose words among options", "FORMA-S001", /Loose text is not allowed/, choices(`or ${option}`)],
    ["a composition among options", "FORMA-S001", /is a composition/, choices('<form-submit label="Go"></form-submit>')],
    ["an option among fields", "FORMA-S001", /<option> is not allowed/, page(replace('<form-field id="first-name"', '<option>x</option><form-field id="first-name"'))]
  ]), []);
});

test("a form's behaviour is the application's: every event is declared, and every control has one", () => {
  const library = change => ({ library: change(LIBRARY), pinned: change(LIBRARY), source: SOURCE, ...bound });
  assert.deepEqual(refused([
    ["no view contract", "FORMA-P035", /names no view contract/, { library: LIBRARY, source: SOURCE }],
    ["an event the application does not declare", "FORMA-P034", /Event 'settings:delete' is not in the view contract/, page(replace('event="settings:save"', 'event="settings:delete"'))],
    ["a field event the application does not declare", "FORMA-P034", /Event 'settings:nickname'/, page(replace('event="settings:first-name"', 'event="settings:nickname"'))],
    ["a state the application does not project", "FORMA-P034", /Projection key 'busy'/, page(replace('pending-from="saving"', 'pending-from="busy"'))],
    ["a field with no event", "FORMA-C004", /<form-field> needs 'event'/, page(replace(' event="settings:first-name"', ""))],
    ["a library whose control has no event", "FORMA-P038", /never reaches the engine/, library(replace('type="checkbox" id="{id}" name="{name}" data-event="{event}"', 'type="checkbox" id="{id}" name="{name}"'))],
    ["a library that also sends the form by address", "FORMA-P008", /where a form sends what was typed/, library(replace('method="post" data-event="{event}"', 'method="post" action="mailto:a@example.org" data-event="{event}"'))],
    ["the same over http", "FORMA-P008", /where a form sends what was typed/, library(replace('method="post" data-event="{event}"', 'method="post" action="http://example.org/save" data-event="{event}"'))]
  ]), []);
});

// Limen's own tooling, from the installed package, judges the page Forma compiled.
test("Limen's view-contract check passes the compiled form, and its contract parses", async () => {
  const { parseViewContract, checkPage } = await import("@echelon-foundry/limen/dist/tooling/view-contract.js").catch(() => import(path.join(root, "node_modules/@echelon-foundry/limen/dist/tooling/view-contract.js")));
  const parsed = parseViewContract(JSON.parse(VIEW));
  assert.equal(parsed.ok, true, JSON.stringify(parsed.errors));
  ["index", "saved", "request"].forEach(name => {
    const html = readFileSync(path.join(root, `experiments/strict/form/out/${name}.html`), "utf8");
    assert.deepEqual(checkPage(`${name}.html`, html, parsed.contract), []);
  });
  // The earlier application fixtures, whose sign-in field once had no event and whose contracts used kinds
  // Limen does not define.
  // The earlier application fixtures: the sign-in field once had no event, and both contracts used kinds Limen
  // does not define. Only what is kept in the repository is read; their compiled copies are built, not kept.
  ["experiments/FCR-001/fixtures/f2/signin.view.json", "experiments/FCR-002/helixnote-auth.view.json"].forEach(view => {
    const contract = parseViewContract(JSON.parse(readFileSync(path.join(root, view), "utf8")));
    assert.equal(contract.ok, true, `${view}: ${JSON.stringify(contract.errors)}`);
  });
  const signIn = parseViewContract(JSON.parse(readFileSync(path.join(root, "experiments/FCR-001/fixtures/f2/signin.view.json"), "utf8")));
  const canonical = readFileSync(path.join(root, "experiments/FCR-001/fixtures/f2/canonical/index.html"), "utf8");
  assert.deepEqual(checkPage("canonical/index.html", canonical, signIn.contract), []);
  assert.match(canonical, /<input type="email"[^>]* data-event="signin:email"/);
});

test("the family's contract holds the form's own regions: sections that open with a heading, then one group of actions", () => {
  const library = change => ({ library: change(LIBRARY), pinned: change(LIBRARY), source: SOURCE, ...bound });
  const actions = SOURCE.slice(SOURCE.indexOf("<form-actions>"), SOURCE.indexOf("</form-actions>") + "</form-actions>".length);
  assert.deepEqual(refused([
    ["no actions", "FORMA-P062", /0 'actions' region/, page(text => text.replace(actions, ""))],
    ["two groups of actions", "FORMA-P062", /2 'actions' region/, page(text => text.replace(actions, actions + actions))],
    ["actions before the sections", "FORMA-P062", /'actions' region must come last/, page(text => text.replace(actions, "").replace("<form-section ", `${actions}<form-section `))],
    ["actions with no button", "FORMA-P062", /holds 0 <button>/, page(replace('<form-submit pending-from="saving" label="Save changes"></form-submit>', ""))],
    ["no section", "FORMA-P062", /0 'section' region/, page(text => text.slice(0, text.indexOf("<form-section ")) + actions + "</form-sectioned>")],
    ["a library whose section has no heading", "FORMA-P064", /'section' region has no heading/, library(replace('<h2 id="{id}">{heading}</h2>', '<p id="{id}">{heading}</p>'))],
    ["a library that puts a stranger in the form", "FORMA-P063", /<p> is not a region of LAY-FORM-SECTIONED in the 'form' region/, library(replace('<slot content="components" allow="form-alert form-summary form-outcome form-section form-actions"></slot>', '<p>Note</p><slot content="components" allow="form-alert form-summary form-outcome form-section form-actions"></slot>'))],
    ["the same message twice", "FORMA-P050", /Two messages of this form show for 'refused'/, page(text => text.replace(/(<form-alert [^>]*><\/form-alert>)/, "$1$1"))],
    ["an outcome among the actions", "FORMA-S001", /<form-outcome> is not a composition/, page(replace("<form-actions>", '<form-actions><form-outcome when-from="saved" title="Saved" text-from="savedMessage"></form-outcome>'))],
    ["an alert after the sections", "FORMA-P062", /'message' region must come first/, page(text => { const alert = text.match(/<form-alert [^>]*><\/form-alert>/)[0]; return text.replace(alert, "").replace("<form-actions>", `${alert}<form-actions>`); })],
    ["a library with a second form", "FORMA-P062", /2 'form' region/, library(replace("</form>\n</div>", "</form><form></form>\n</div>"))]
  ]), []);
});

// Found by rendering this form: Forma's select, checkbox and switch patterns wrapped the description in the
// control's own label, so it was read as part of the name. The patterns now name the control by the label's
// words, and the checker refuses the old shape (FORMA-P027).
test("a control is named by its label's words, not by a description written inside the label", () => {
  const library = change => ({ library: change(LIBRARY), pinned: change(LIBRARY), source: SOURCE, ...bound });
  assert.deepEqual(refused([
    ["a checkbox named by label and description together", "FORMA-P027", /is named by a label that also holds its description/, library(replace(' aria-labelledby="{id}-label"', ""))],
    ["the same with a description nothing refers to", "FORMA-P027", /is named by a label that also holds its description/, library(text => replace(' aria-labelledby="{id}-label"', "")(text).replace(' aria-describedby="{id}-description" when-aria-describedby="description"><span class="forma-checkbox__box"', '><span class="forma-checkbox__box"'))]
  ]), []);
  ["select", "checkbox", "switch"].forEach(name => {
    const pattern = readFileSync(path.join(root, `patterns/${name}.html`), "utf8");
    const described = [...pattern.matchAll(/<(?:input|select)\b[^>]*aria-describedby="[^"]+"[^>]*>/gs)].map(match => match[0]);
    assert.ok(described.length > 0 && described.every(control => /aria-labelledby="[^"]+"/.test(control)), `${name}: ${described.join("\n")}`);
  });
});

// A browser changes a value that is not in its field type's format and says nothing; measured in Chromium,
// Firefox and WebKit on 2026-12-23 (tests/browser/control-names.spec.mjs holds the same list against real browsers).
test("a written value is one its field type keeps, and a password is never written into the page", () => {
  const field = (type, value) => page(replace('<form-field id="first-name" event="settings:first-name" label="First name" name="first-name" autocomplete="given-name" error="Enter your first name." required>', `<form-field id="first-name" event="settings:first-name" label="First name" name="first-name" type="${type}" value="${value}">`));
  assert.deepEqual(refused(VALUES.filter(([, , kept]) => !kept).map(([type, value]) => [`${type} ${value}`, "FORMA-P028", /a browser/, field(type, value)])), []);
  assert.deepEqual(VALUES.filter(([, , kept]) => kept).map(([type, value]) => [type, value, compile(field(type, value)).code]).filter(([, , code]) => code !== 0), []);
  assert.deepEqual(refused([
    ["a password in the page", "FORMA-P028", /password written into the page/, field("password", "hunter2")],
    ["a line break in a one-line field", "FORMA-P028", /line break/, field("text", "a&#10;b")]
  ]), []);
});

// A field's message is the field's: what it says is authored, where it stands and what refers to it are the library's.
test("a field's message belongs to the field: its words are authored, and a refusal is shown only from a key the contract declares", () => {
  const email = 'error-when="emailRefused" error-from="emailMessage"';
  assert.deepEqual(refused([
    ["a refusal from a key the contract does not declare", "FORMA-P034", /nobodyDeclared/, page(replace(email, 'error-when="nobodyDeclared" error-from="emailMessage"'))],
    ["a refusal whose words come from an undeclared key", "FORMA-P034", /noSuchWords/, page(replace(email, 'error-when="emailRefused" error-from="noSuchWords"'))],
    ["an outcome from an undeclared key", "FORMA-P034", /neverSaved/, page(replace('<form-outcome when-from="saved"', '<form-outcome when-from="neverSaved"'))],
    ["a message written by hand in a section", "FORMA-S001", /<p> is not allowed/, page(replace('<form-field id="email"', '<p class="forma-validation-message">Wrong.</p><form-field id="email"'))]
  ]), []);
  // Markup given as a message is written as words, never as elements.
  const html = readFileSync(path.join(compile(page(replace('error="Enter your first name."', 'error="&lt;b&gt;Enter&lt;/b&gt;"'))).dir, "out/index.html"), "utf8");
  assert.match(html, /id="first-name-error">.*?&lt;b&gt;Enter&lt;\/b&gt;<\/p>/);
  assert.doesNotMatch(html, /<b>Enter/);
});

test("a radio group, a text area, a checkbox group and a summary are written as Forma's components", () => {
  const built = compile(request(same));
  assert.equal(built.code, 0, built.text);
  assert.equal(run(built.dir, "verify", "--manifest", "out/forma.build.json", "--profile", "strict").code, 0);
  const html = readFileSync(path.join(built.dir, "out/index.html"), "utf8");
  assert.match(html, /<fieldset class="forma-choice-group" role="radiogroup" id="topic" aria-labelledby="topic-legend" aria-describedby="topic-description topic-error topic-refused" data-bind-aria-invalid="topicRefused">/);
  // An option is named by its label's words and described by its supporting text; one with none refers to none.
  assert.match(html, /<input type="radio" id="topic-access" name="topic" data-event="request:topic" value="access" required aria-labelledby="topic-access-label" aria-describedby="topic-access-description">/);
  assert.match(html, /<input type="radio" id="topic-fault" name="topic" data-event="request:topic" value="fault" aria-labelledby="topic-fault-label">/);
  assert.match(html, /<textarea id="details" name="details" data-event="request:details" rows="6" required aria-describedby="details-description details-error details-refused" data-bind-aria-invalid="detailsRefused"><\/textarea>/);
  // aria-invalid is not a state of a plain group, so the checkbox group carries its refusal in words alone.
  assert.match(html, /<fieldset class="forma-choice-group" id="channel" aria-describedby="channel-description channel-refused">/);
  assert.match(html, /<template data-if="detailsRefused"><li><a href="#details"><span data-text="detailsMessage"><\/span><\/a><\/li><\/template>/);
  const { fields, groups } = { fields: [...html.matchAll(/id="([\w-]+)-refused"/g)].map(match => match[1]), groups: [...html.matchAll(/data-if="(\w+Refused)"/g)].map(match => match[1]) };
  assert.deepEqual(fields.sort(), ["channel", "details", "topic"]);
  assert.equal(groups.filter(key => key === "topicRefused").length, 2, "the summary and the field share one key");
});

test("the new fields take only what their compositions list, and a summary points only at what is on the page", () => {
  const radio = '<form-radio id="topic-billing"';
  assert.deepEqual(refused([
    ["a radio among fields", "FORMA-S001", /<form-radio> is not a composition/, request(replace('<form-textarea id="details"', '<form-radio id="x" name="x" event="request:topic" value="x" label="X"></form-radio><form-textarea id="details"'))],
    ["a checkbox among radios", "FORMA-S001", /<form-checkbox> is not a composition/, request(replace(radio, `<form-checkbox id="x" name="x" event="request:topic" label="X"></form-checkbox>${radio}`))],
    ["a radio among checkboxes", "FORMA-S001", /<form-radio> is not a composition/, request(replace('<form-checkbox id="channel-phone"', '<form-radio id="x" name="x" event="request:topic" value="x" label="X"></form-radio><form-checkbox id="channel-phone"'))],
    ["a radio with no event", "FORMA-C004", /<form-radio> needs 'event'/, request(replace(`${radio} event="request:topic"`, radio))],
    ["a radio with no value", "FORMA-C004", /<form-radio> needs 'value'/, request(replace(' value="billing"', ""))],
    ["a text area's rows not listed", "FORMA-C011", /'rows' on <form-textarea> is '900'/, request(replace('rows="6"', 'rows="900"'))],
    ["a text area whose value starts with a line break", "FORMA-S001", /begins with a line break/, request(replace('rows="6"', 'rows="6" value="&#10;first"'))],
    ["a message for the browser on a group it never checks", "FORMA-C003", /'error' is not a parameter of <form-checkbox-group>/, request(replace('<form-checkbox-group id="channel"', '<form-checkbox-group id="channel" error="Choose one."'))],
    ["a summary that names no field on the page", "FORMA-P023", /'nowhere', which does not exist/, request(replace('for="details"', 'for="nowhere"'))],
    ["a summary fed by an undeclared key", "FORMA-P034", /nobodyDeclared/, request(replace('for="details" when-from="detailsRefused"', 'for="details" when-from="nobodyDeclared"'))],
    ["a summary item written by hand", "FORMA-S001", /<li> is not allowed/, request(replace('<form-summary-item for="details"', '<li>Details</li><form-summary-item for="details"'))],
    ["a summary among the fields", "FORMA-S001", /<form-summary> is not a composition/, request(replace('<form-textarea id="details"', '<form-summary id="s" when-from="requestRefused" title="S"></form-summary><form-textarea id="details"'))]
  ]), []);
  // What a text area is given is words, never the end of the text area.
  const html = readFileSync(path.join(compile(request(replace('rows="6"', 'rows="6" value="&lt;/textarea&gt;&lt;b&gt;x&lt;/b&gt; &amp;amp; y"'))).dir, "out/index.html"), "utf8");
  assert.match(html, /<textarea [^>]*>&lt;\/textarea&gt;&lt;b&gt;x&lt;\/b&gt; &amp;amp; y<\/textarea>/);
});
