# Task: building energy overview

A facilities manager checks how much energy one building used. The engine drives it (see Behaviour).

## Design intent

The four totals are read first, then the daily pattern, then the meters. Each total
is a large number with its unit and how it compares with the previous period.
Whether a change is up or down, and whether a total is on or over target, is said in
words, never by colour or an arrow alone. A long number never breaks across lines.
The daily pattern is a chart that someone can read at a glance, with an equivalent
that gives each day's exact figure. On a wide screen the totals sit in one row.

## What the screen has

- Page heading "Energy use", the building from `building` and the period from
  `periodLabel`.
- "Period": one choice from the list `periods` (`peLabel`; the current one has
  `peSelected` true; choosing sends `energy:period`).
- "Refresh readings" (`energy:refresh`), unavailable while `refreshing`, and the
  sentence `updated`.
- Exactly one of `loading`, `failed`, `ready` is true. Loading: say that readings
  are loading. Failed: `failureMessage` and "Try again" (`energy:retry`).
- While `ready`:
  - While `partial`: a notice with `partialMessage`, above the totals.
  - The totals, one per item of `kpis`: `kLabel`; while `kAvailable`: `kValue` with
    `kUnit`, `kChange`, the direction word `kDirection` and the target word
    `kStatus`; while `kUnavailable`: `kReason` in their place.
  - "Daily electricity": a chart of the list `days` (`dDay`, `dUse` in kWh, and
    `dShare`, the day as a percentage of the highest day), and an equivalent with
    every day's exact figure.
  - "Meters": a table of the list `meters`: `mName`, `mUse` (kWh), `mShare` (percent
    of the total), `mState`. Numbers align. Long meter names must not widen the page.
- A polite live region with `announcement`.
