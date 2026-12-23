# Task: document review

A reviewer reads a contract page by page, reads and answers comments, and gives a
decision. The engine drives it (see Behaviour).

## Design intent

The page being reviewed is the largest thing on the screen and keeps its own
proportions (portrait, 850 by 1100). Page navigation and zoom sit together next to
the page. Comments for the current page sit beside the page on a wide screen and
below it on a phone. Each comment quotes the text it is about; a numbered marker
placed on the page image at the quoted text would be ideal (the engine can supply
positions later; say in your notes whether Forma could place such markers). Resolved
comments are visibly settled, in more than colour. The decision is separate from the
commenting tools.

## What the screen has

- Page heading from `documentTitle`.
- Page navigation: "Previous page" (`doc:previous`, unavailable while `firstPage`),
  the sentence `pageLabel`, "Next page" (`doc:next`, unavailable while `lastPage`);
  a form (`doc:goto`) with a number field "Go to page" (`pageNumber`) and "Go".
- Zoom: "Zoom out" (`doc:zoom-out`, unavailable while `zoomAtMinimum`), the value
  `zoomLabel`, "Zoom in" (`doc:zoom-in`, unavailable while `zoomAtMaximum`).
- Exactly one of `pageLoading`, `pageFailed`, `pageReady` is true. Loading: say that
  the page is loading. Failed: `pageFailedMessage` and "Try again" (`doc:retry`).
  Ready: the page image (`pageImage`, alternative text `pageAlt`).
- "Pages": one thumbnail per item of `pages` (`pgThumb`, `pgAlt`, 170 by 220), with
  `pgNumber` and `pgComments`; choosing one sends `doc:page`; the one with
  `pgCurrent` true is exposed as the current page.
- "Comments": the sentence `commentSummary`; a checkbox "Show resolved comments"
  (`showResolved`; changing it sends `doc:toggle-resolved`). One entry per item of
  `annotations`: `anNumber`, `anAuthor`, `anTime`, the quoted text `anQuote` marked
  as a quotation, and `anBody`. While `anOpen`: "Resolve" (`doc:resolve`). While
  `anResolved`: the word "Resolved" and "Reopen" (`doc:reopen`). The entry with
  `anSelected` true is exposed as the current one. While `noComments`: "No comments
  on this page."
- "Add a comment": a form (`doc:comment`) with a multi-line field "Comment"
  (`commentDraft`; while `commentInvalid` it is exposed as invalid and shows
  `commentError`) and "Add comment".
- "Decision": "Approve document" (`doc:approve`), unavailable while `cannotApprove`,
  with the reason from `approveReason`; and "Request changes" (`doc:request`).
- A polite live region with `announcement`.
