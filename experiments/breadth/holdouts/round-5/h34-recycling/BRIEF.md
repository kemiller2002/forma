# Task: household recycling overview

A waste officer at a district council checks how much household waste was recycled and what it
was made of. The engine drives it (see Behaviour).

## Design intent

The four headline figures are read first, then the recycling rate over time, then the materials.
Each headline figure is a large number with its unit, how it compares with the period before,
and a verdict against target. The verdict, and whether a change is up or down, is said in words,
never by colour or an arrow alone; where colour is used it follows the tone key. A long number
never breaks across lines. The rate over time is a chart that can be read at a glance, shows
where the target sits, and has an equivalent giving each point's exact figure. In the materials
table numbers line up on the right, each material's share of all waste is also drawn as a bar,
the "All waste" row reads as a total, and a long material name wraps without widening the page.
On a wide screen the headline figures sit in one row; on a phone they stack and nothing scrolls
sideways.

## What the screen has

- Page heading "Recycling", the district from `district` and the period from `periodLabel`.
- "Period": one choice from the list `periods` (`peLabel`; the current one has `peSelected`
  true; choosing sends `rec:period`).
- A button labelled from `refreshLabel` (`rec:refresh`), unavailable while `refreshing`; and the
  sentence `updated`.
- Exactly one of `loading`, `failed`, `empty`, `ready` is true. Loading: "Loading figures".
  Failed: `failureMessage` and "Try again" (`rec:retry`). Empty: "No collections were recorded
  in this period." and "Show last month" (`rec:last-month`).
- While `ready`:
  - While `stale`: a notice with `staleMessage`, whose tone is `staleTone`, above the headline
    figures.
  - The headline figures, one per item of `kpis`: `kLabel`; while `kAvailable`: `kValue` with
    `kUnit`, `kChange`, the direction word `kDirection` and the verdict `kStatus`, whose tone is
    `kTone`; while `kUnavailable`: `kReason` in their place. Every tone key on this screen is
    one of ok, attention, blocked, unknown.
  - A section headed from `seriesHeading`: the sentence `targetLabel`; a chart of the list
    `points` (`ptLabel`; `ptValue`, the recycling rate as shown; `ptShare`, the same figure as a
    number from 0 to 100; `ptWeight`; the verdict `ptStatus` with tone `ptTone`), with the
    target drawn at `targetShare` (a number from 0 to 100), and an equivalent with every point's
    exact figures.
  - "What was collected": a table of the list `materials` with the columns "Material" (`mName`),
    "Collected" (`mWeight`), "Share of all waste" (`mShareText`, also drawn as a bar from
    `mShare`, a number from 0 to 100), "Change" (`mChange` with the direction word `mDirection`)
    and "Status" (`mStatus`, tone `mTone`); then a last row "All waste" with `totalWeight` and
    `totalShareText`.
- A polite live region with `announcement`.
