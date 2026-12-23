# Task: service health overview

A dashboard for one service. The engine drives it (see Behaviour).

## Design intent

The four headline numbers are read first, then the trend, then the table. Numbers
are the content: large, aligned, with their unit and their change against the
previous period. Direction of change is never shown by colour alone. On a wide
screen the headline numbers sit in one row; on a phone they stack or pair. The
chart has a text or table equivalent for people who cannot see it.

## What the screen has

- Page heading "Service health" and the sentence from `period`.
- A time range choice: "24 hours", "7 days", "30 days" (`health:range-24h`,
  `health:range-7d`, `health:range-30d`). The current one comes from
  `range24h`, `range7d`, `range30d` and is exposed as selected.
- A "Refresh" action (`health:refresh`), unavailable while `loading`. The sentence
  from `updated` says when the data was last refreshed.
- Headline numbers, from the list `metrics`: `label`, `value`, `unit`, `change`,
  `direction` (a word: "up", "down" or "no change"), and `status` (a word: "good",
  "warning" or "problem"). While a metric's `unavailable` is true, show `reason`
  instead of the value and change.
- "Requests per day": a chart of the list `series` (`day`, `requests`, and `share`,
  the day's value as a percentage of the largest day, 0 to 100), with an equivalent
  that gives every day's exact number.
- "Slowest endpoints": a table of the list `endpoints`: `path`, `requests`,
  `p95` (milliseconds), `errorRate` (percent). Numeric columns align. Paths are long
  and must not widen the page.
- States: `loading` (say that data is loading; do not show stale numbers as
  current); `failed` (the message from `failureMessage` and "Try again",
  `health:retry`); `ready`. `partial` can be true together with `ready`: then show
  the notice from `partialMessage` above the numbers.
- A polite live region with `announcement`.
