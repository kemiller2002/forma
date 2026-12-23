# Task: public lecture series

The programme page for a series of public talks. The engine drives it (see Behaviour).

## Visual direction: minimal

As little as possible on the screen. One narrow column, a restrained type scale,
almost no borders, boxes or fills. The featured talk is only slightly more prominent
than the rest; its image is small. Talks are short entries: title, speaker, date and
the action; the summary and the remaining facts may sit behind a disclosure if Forma
has one. Plenty of empty space. Nothing decorative.
You choose the Forma components, layout, tones, density and type treatment that
express this direction. You may set `data-forma-theme` and `data-forma-type` on the
root element and `data-forma-density` where a component supports it, using only
values Forma ships. The content and functions below are the same in every
direction and must all be present.

## What the screen has

- Page heading from `seriesTitle` and the paragraph `intro`.
- The next talk, featured: `fTitle`, `fSpeaker`, `fRole`, `fWhen`, `fPlace`,
  `fSummary`, the image (`fImage`, alternative text `fAlt`, 1200 by 800) and "Reserve
  a seat" (`talks:reserve-featured`).
- "Theme": one choice from the list `themes` (`thLabel`; the current one has
  `thSelected` true; changing it sends `talks:theme`); the sentence `listSummary`.
- "All talks": one entry per item of `talks`: `tkTitle`, `tkSpeaker`, `tkDate`,
  `tkTime`, `tkPlace`, `tkTheme`, `tkSummary`, `tkSeats`. While `tkOpen`: "Reserve a
  seat" (`talks:reserve`). While `tkFull`: "Join the waiting list" (`talks:wait`).
  Each action is named so that it is distinguishable from the others. While
  `noTalks`: "No talks on this theme." and "Show all talks" (`talks:all`).
- "Get the programme by email": a form (`talks:subscribe`) with "Email address"
  (`subEmail`; invalid while `subInvalid`, message `subError`) and "Subscribe". While
  `subscribed`, `subscribedMessage` replaces the form.
- A polite live region with `announcement`.
