# Task: bus punctuality overview

A service controller at a bus operator checks how punctual the network was. The engine
drives it (see Behaviour).

## Design intent

The four headline figures are read first, then the pattern across the day, then the
routes, then the disruptions. Each headline figure is a large number with its unit,
how it compares with the period before, and a verdict against target. The verdict, and
whether a change is up or down, is said in words, never by colour or an arrow alone;
where colour is used it follows the tone key. A long number never breaks across lines.
The pattern across the day is a chart that can be read at a glance, shows where the
target sits, and has an equivalent giving each hour's exact figure. In the routes
table numbers line up on the right, the on-time share is also drawn as a bar, and a
long route name wraps without widening the page. On a wide screen the headline figures
sit in one row; on a phone they stack and nothing scrolls sideways.

## What the screen has

- Page heading "Punctuality", the network from `network` and the period from
  `periodLabel`.
- "Period": one choice from the list `periods` (`peLabel`; the current one has
  `peSelected` true; choosing sends `bus:period`).
- "Refresh figures" (`bus:refresh`), unavailable while `refreshing`, which also says
  "Refreshing" in words while `refreshing`; and the sentence `updated`.
- Exactly one of `loading`, `failed`, `ready` is true. Loading: say that figures are
  loading. Failed: `failureMessage` and "Try again" (`bus:retry`).
- While `ready`:
  - While `stale`: a notice with `staleMessage`, above the headline figures.
  - The headline figures, one per item of `kpis`: `kLabel`; while `kAvailable`:
    `kValue` with `kUnit`, `kChange`, the direction word `kDirection` and the verdict
    `kStatus`, whose tone is `kTone` (one of ok, attention, blocked, unknown); while
    `kUnavailable`: `kReason` in their place.
  - "On time by hour": the sentence `targetLabel`. While `hasHours`: a chart of the
    list `hours` (`hLabel`; `hValue`, the percentage on time as shown; `hShare`, the
    same figure as a number from 0 to 100; `hTrips`; the verdict `hStatus` with tone
    `hTone`), with the target drawn at `targetShare` (a number from 0 to 100), and an
    equivalent with every hour's exact figures. While `noHours`: "No journeys ran in
    this period."
  - "Routes": while `hasRoutes`, a table of the list `routes` with the columns "Route"
    (`rNumber` and `rName`), "Journeys" (`rTrips`), "On time" (`rOnTime`, also drawn
    as a bar from `rOnTimeShare`, a number from 0 to 100), "Average delay" (`rLate`),
    "Cancelled" (`rCancelled`) and "Status" (`rStatus`, tone `rTone`). While
    `noRoutes`: "No routes ran in this period."
  - "Disruptions": while `hasAlerts`, one entry per item of `alerts`: `aTitle`,
    `aDetail`, `aSince`, and the state `aStatus` with tone `aTone`. While `noAlerts`:
    "No disruptions reported."
- A polite live region with `announcement`.
