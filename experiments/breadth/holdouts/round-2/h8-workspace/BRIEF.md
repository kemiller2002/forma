# Task: incident queue

A working screen for an on-call engineer: a queue of incidents and an inspector for
the selected one. The engine drives it (see Behaviour).

## Design intent

Built for repeated use over a long shift: dense but calm, with the queue scannable
in one pass (severity, title, age). On a wide screen the queue and the inspector sit
side by side and both stay visible. On a phone only one of them shows at a time: the
queue when nothing is selected, the inspector when something is. Severity is never
colour alone. Destructive or final actions ask for confirmation in place. A
service-wide alert is impossible to miss but does not push the work off the screen.

## What the screen has

- Page heading "Incidents".
- While `alertActive`: an alert with `alertMessage` and "Acknowledge" (`ops:ack`).
- Three views of the queue: "Open" (`ops:tab-open`), "Mine" (`ops:tab-mine`),
  "Resolved" (`ops:tab-resolved`), each with its count (`countOpen`, `countMine`,
  `countResolved`). The current one comes from `tabOpen`, `tabMine`, `tabResolved`
  and is exposed as current.
- The queue, one entry per item of `incidents`: `iRef`, `iTitle`, `iService`,
  `iSeverity` (a word: "Critical", "High", "Medium" or "Low"), `iAge`, `iOwner`, and
  "New" while `iUnread`. Choosing an entry sends `ops:select`. The entry with
  `iSelected` true is exposed as the current one. While `queueEmpty`: "No incidents
  here."
- While `noSelection`: "Select an incident to see its details." (wide screens only;
  on a phone the queue is enough).
- While `hasSelection`, the inspector: "Back to queue" (`ops:back`, needed on a
  phone); `dRef` and heading `dTitle`; the facts "Severity" `dSeverity`, "Service"
  `dService`, "Started" `dStarted`, "Owner" `dOwner`; the paragraph `dSummary`;
  "Timeline", one entry per item of `timeline` (`tlTime`, `tlWho`, `tlText`), oldest
  first; the actions "Assign to me" (`ops:assign`, unavailable while `dMine`),
  "Escalate" (`ops:escalate`) and "Resolve" (`ops:resolve`).
- While `confirmingResolve`: a confirmation, "Resolve this incident?", with a form
  (`ops:resolve-confirm`) holding a multi-line field "Resolution note (required)"
  (`resolveNote`; while `resolveNoteInvalid` it is exposed as invalid and shows
  `resolveNoteError`), "Resolve incident" and "Cancel" (`ops:resolve-cancel`).
- A polite live region with `announcement`.
