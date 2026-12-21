## Behaviour

This page has no script of its own. An application engine drives it through Limen
bindings in the markup:

- `data-text="key"` sets an element's text from the view.
- `data-bind-<attribute>="key"` sets an attribute or property (for example
  `data-bind-disabled`, `data-bind-href`, `data-bind-value`, `data-bind-checked`,
  `data-bind-aria-sort`, `data-bind-aria-current`, `data-bind-hidden`).
- `<template data-if="key">` renders its single root element while the key is true.
- `<template data-each="list" data-key="field">` renders its single root element once
  per item; inside it, keys are the item's fields.
- `data-event="name"` on a button, link or form sends that event to the engine.

`view.json` in this directory is the engine's contract: the only keys and events
that exist. `states/*.json` are example projections, one per state the page must
show correctly. The checker refuses any key or event that is not in the contract.
You may not change `view.json` or the state files.
