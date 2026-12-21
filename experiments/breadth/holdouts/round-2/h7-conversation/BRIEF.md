# Task: research assistant conversation

A conversation between one person and an AI assistant that can also propose changes
for approval. The engine drives it (see Behaviour).

## Design intent

It reads as a conversation: who said what is obvious without relying on colour or on
which side a message sits. The newest turn and the composer are what the eye lands
on. The composer stays within reach. Long links and code never widen the page. When
the assistant is working, the person can see what it is doing and can stop it. A
proposed change is unmistakably a decision waiting for the person, not another
message.

## What the screen has

- Page heading "Billing retirement".
- While `emptyConversation`: "Ask a question to begin." and one button per item of
  `suggestions` (`sgLabel`; `chat:suggest`).
- While `hasTurns`: the conversation, one entry per item of `turns`, oldest first:
  `tAuthor`, `tTime`, `tBody`. `tFromUser` is true for the person's turns. While
  `tPending` is true the turn is not finished: show `tProgress` in place of a body.
  While `tFailed` is true show `tError` and "Try again" (`chat:retry`).
- While `hasReferences`: "Sources for the latest answer", a numbered list from
  `references`: `rfNumber`, `rfTitle` as a link to `rfHref`, and `rfSource`.
- While `working`: "Working", with one entry per item of `steps`: `stLabel` and
  `stState` (a word: "done", "running" or "waiting"), and "Stop" (`chat:stop`).
- While `reviewNeeded`: "Review needed", with `reviewTitle`, `reviewSummary`, one
  entry per item of `changes` (`chFile`, `chSummary`), "Approve" (`chat:approve`)
  and "Reject" (`chat:reject`).
- The composer: a form (`chat:send`) with a multi-line field labelled "Message"
  (`draft`) and "Send". While `sending` or `working`, "Send" is unavailable.
- A polite live region with `announcement`.
