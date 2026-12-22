# The strict component-first profile

FCR-R125 to R130 of `RQ-FORMA-2026-A005`; decision `DF-FORMA-2026-0006` (accepted 2026-12-22). Rules FORMA-S001 to S007. Status: implemented in the presentation tool for one family, the editorial narrative. Nothing is certified, and no consumer uses it.

## Two profiles

| | Compatibility | Strict (`forma-strict-source/1`) |
| --- | --- | --- |
| What is judged | Finished HTML | Page source, then the HTML compiled from it |
| Command | `check` | `compile`, then `verify --profile strict` |
| What a pass says | Registered classes and attributes, live actions, valid references, policy assets | All of that, and: every governed structure came from an approved, pinned composition |
| Raw `div`, `button`, `table`, `nav` | Accepted | Refused outside a slot that admits them |

Every result names its profile, on the first line of text output and in the `profile` field of JSON output. `check --profile strict` always fails (FORMA-S007): a checker of finished HTML cannot know where the HTML came from.

## Claiming it

A consumer's policy claims the profile and pins its libraries:

```json
{
  "schema": "forma.presentation-policy/1",
  "profile": "forma-strict-source/1",
  "registry": { "forma": "2.0.0", "sha256": "…" },
  "libraries": [ { "href": "compositions/editorial-narrative.forma", "sha256": "…" } ]
}
```

A strict page is a `.forma` source made of compositions:

```html
<editorial-narrative lang="en" title="How the canal was drained" summary="An account in three parts.">
  <narrative-section heading="The survey">
    <p>The first survey ran for <em>six weeks</em>.</p>
  </narrative-section>
  <narrative-figure src="lock.svg" alt="The lower lock, empty" caption="The lower lock after draining."></narrative-figure>
  <narrative-closing><p>Sources: the 1894 survey.</p></narrative-closing>
</editorial-narrative>
```

## Slot grammars

A composition declares what each slot takes with `<slot content="…">`. A slot with no declaration, or an unknown one, fails closed.

| Grammar | Admits | Why |
| --- | --- | --- |
| `text` | `a abbr b br cite code em i kbd q s small strong sub sup time` | Words and their emphasis |
| `prose` | `text` and `p ul ol li dl dt dd blockquote pre hr` | Paragraphs and lists of words |
| `subheadings` | `h3 h4 h5 h6` | Headings below the one the composition writes |
| `table` | `table caption thead tbody tfoot tr th td` | A table of data, where the composition allows one |
| `components` | Compositions only | Structure comes from the library |

Never admitted as native elements, in any slot: `div`, `span`, `section`, `article`, `nav`, `header`, `footer`, `main`, `aside`, `form`, `input`, `button`, `select`, `textarea`, `label`, `details`, `dialog`, `img`, `h1`, `h2` and anything not listed above. These come from compositions.

Attributes in prose are limited to `id`, `lang`, `dir`, `title` and a few per element (`href`, `hreflang`, `rel` on a link; `datetime`; `cite`; `start`, `reversed`; `scope`, `colspan`, `rowspan`). A link in prose can therefore carry no event binding, role, class or style: it is a link and cannot be made a control. Inside a paragraph, a heading or an inline element, only `text` is admitted.

An invocation may carry its declared parameters, `id`, `hidden`, `aria-*` and Limen `data-*` bindings. It may not carry `class`, `data-forma-*` or a layout claim.

## Rules

| Rule | Refuses |
| --- | --- |
| FORMA-S001 | A native element, a composition or loose text where the slot does not admit it, including anything outside every composition |
| FORMA-S002 | A library slot with no content grammar, or an unknown one |
| FORMA-S003 | An attribute prose may not carry, or a class, Forma attribute or layout claim set on an invocation |
| FORMA-S005 | A strict page with no layout claim, more than one, a claim with no version, or a claim not produced by a library |
| FORMA-S006 | A library the policy does not pin, a pinned library that is missing or changed, a strict requirement against a permissive policy, an unknown profile |
| FORMA-S007 | The compatibility checker offered as strict evidence, or a manifest built under another profile |

The existing rules still apply to the compiled page: the family contract (FORMA-P060 to P067), the registry and policy rules, and the manifest rules that refuse edited, foreign or stale output (FORMA-P042, P043).

## Evidence

`tests/strict-profile.test.mjs`: one strict page compiles and verifies; 41 adversarial cases are each refused by the rule written for them, and three ways of offering a compatibility result as strict are refused (native controls, card grids, list navigation, layout tables, nested and mixed content, styled or bound prose, hand-added claims, unapproved, edited and shadowing libraries, unclassified slots, forged, edited, stale and foreign output, the compatibility checker used as strict). Markup passed through a parameter is written as text. The compatibility tests run unchanged.

## What this does not do

- It does not detect that a page looks like a component. It enforces a grammar of structure and origin.
- It is not an HTML sanitizer.
- The adversarial cases were written by the author of the rules. The independent agent trials FCR-R130 asks for have not been run.
- One library, four compositions. Sectioned forms, navigation and application patterns have none.
- Library approval is a digest in the policy. There is no approver, expiry or revocation record for a library yet, as presentation extensions have.
- No rendered check, second brand or cross-browser run of a strict page; no consumer build, CI gate or Studio export uses it (FCR-R129, R131, R132).
- An agent with write access to the compiler, registry, policy or pipeline can defeat it.
