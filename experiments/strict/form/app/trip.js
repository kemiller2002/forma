// The test engine of trip.html, the page that uses the library's conditional questions, repeated rows, projected
// choices, total, count, keep-for-later and confirmation. Like engine.js it stands in for an application and touches
// nothing: state is one immutable record, replaced by a pure transition, and the page is a pure projection of it.
const DAYS = [{ id: "mon", words: "Monday 4 May" }, { id: "wed", words: "Wednesday 6 May" }, { id: "fri", words: "Friday 8 May" }];
const LATER = [{ id: "tue", words: "Tuesday 12 May" }];
const STOPS = [{ id: "gate", words: "School gate" }, { id: "pool", words: "Swimming pool" }];
const SEATS = 60;
const LIMIT = 200;

const group = id => ({ id, name: "", count: "" });
export const initial = Object.freeze({
  answers: {}, groups: [group("g1")], next: 2, groupNews: "", days: DAYS, checked: false, outcome: "", moves: 0,
  // What an address can ask the page to show, for a test: ?refuse=full, closed or broken; ?days=none; ?slow.
  asked: { refuse: "", days: "", slow: false }
});

// Pure: what is wrong, by the question it is wrong in. Only a question that is asked can be refused.
const whole = text => /^[0-9]+$/.test((text ?? "").trim()) ? Number(text) : null;
const seats = groups => groups.reduce((sum, { count }) => sum + (whole(count) ?? 0), 0);
const problems = ({ answers, groups }) => ({
  teacher: (answers["trip:teacher"] ?? "").trim() ? "" : "Enter your name.",
  day: answers["trip:day"] ? "" : "Choose a day.",
  stop: answers["trip:travel"] === "coach" && !answers["trip:stop"] ? "Choose where the coach should stop." : "",
  walk: answers["trip:travel"] === "foot" && whole(answers["trip:walk"]) === null ? "Enter the minutes in digits, such as 20." : "",
  seats: seats(groups) > SEATS ? `You asked for ${seats(groups)} seats. One outing has ${SEATS}.` : "",
  rules: answers["trip:rules"] ? "" : "Tell us that an adult stays with every group.",
  counts: Object.fromEntries(groups.map(({ id, count }) => [id, whole(count) === null ? "Enter how many children, in digits." : ""]))
});
const any = ({ counts, ...rest }) => [...Object.values(rest), ...Object.values(counts)].some(Boolean);

const title = (groups, id) => `Group ${groups.findIndex(item => item.id === id) + 1}`;
const inGroup = (state, id, change) => ({ ...state, groups: state.groups.map(item => item.id === id ? { ...item, ...change } : item) });

// Pure: the state after one event.
const steps = {
  "trip:send": state => ({ ...state, checked: true, outcome: any(problems(state)) ? "refused" : state.asked.slow ? "sending" : state.asked.refuse || "booked" }),
  "trip:keep": state => ({ ...state, checked: false, outcome: "kept" }),
  "trip:forget": state => ({ ...state, outcome: "" }),
  "trip:days-again": state => ({ ...state, days: LATER, answers: { ...state.answers, "trip:day": "" } }),
  "trip:group-add": state => ({ ...state, groups: [...state.groups, group(`g${state.next}`)], next: state.next + 1, groupNews: `Group ${state.groups.length + 1} added.` }),
  "trip:group-remove": (state, { key }) => ({ ...state, groups: state.groups.filter(({ id }) => id !== key), groupNews: `${title(state.groups, key)} removed.` }),
  "trip:group-name": (state, { key, value }) => inGroup(state, key, { name: value }),
  "trip:group-count": (state, { key, value }) => inGroup(state, key, { count: value }),
  "trip:group-lunch": (state, { key, value }) => inGroup(state, key, { lunch: value }),
  "trip:rules": (state, { name, checked }) => ({ ...state, answers: { ...state.answers, [name]: checked } })
};
const kept = (state, { name, value }) => ({ ...state, answers: { ...state.answers, [name]: value ?? "" } });
export const transition = (state, event) => ({ ...(steps[event.name] ?? kept)(state, event), moves: state.moves + 1 });

// Pure: what the page shows of a state.
export const project = state => {
  const { answers, groups, outcome } = state;
  const wrong = state.checked && outcome === "refused" ? problems(state) : { teacher: "", day: "", stop: "", walk: "", seats: "", rules: "", counts: {} };
  const said = name => ({ [`${name}Refused`]: wrong[name] !== "", [`${name}Message`]: wrong[name] });
  const wrongs = [...Object.entries(wrong).filter(([name]) => name !== "counts").map(([, words]) => words), ...Object.values(wrong.counts)].filter(Boolean).length;
  const typed = (answers["trip:remarks"] ?? "").length;
  return {
    sending: outcome === "sending", sendWords: outcome === "sending" ? "Booking…" : "Book the outing",
    problemCount: `${wrongs} ${wrongs === 1 ? "answer needs" : "answers need"} another look`, bookedHeading: `Thank you, ${(answers["trip:teacher"] ?? "").trim()}`, coachWords: STOPS.find(({ id }) => id === answers["trip:stop"])?.words ?? "",
    booked: outcome === "booked", bookedText: "We have kept the seats for your class.", reference: "OUT-2041", seats: String(seats(groups)),
    tripRefused: outcome === "refused", full: outcome === "full", fullText: "Someone else took the last coach.",
    closed: outcome === "closed", closedText: "We open again in August.", broken: outcome === "broken", brokenText: "Nothing was booked. Try again in a few minutes.",
    kept: outcome === "kept", keptText: "Come back to this page to finish.",
    ...["teacher", "day", "stop", "walk", "seats", "rules"].map(said).reduce((all, one) => ({ ...all, ...one }), {}),
    days: (state.asked.days === "none" ? [] : state.days).map(day => ({ ...day, chosen: answers["trip:day"] === day.id })), noDays: state.asked.days === "none",
    byCoach: answers["trip:travel"] === "coach", onFoot: answers["trip:travel"] === "foot", stops: STOPS, longWalk: (whole(answers["trip:walk"]) ?? 0) > 45,
    groups: groups.map(({ id, name }) => ({
      id, title: title(groups, id), name, only: groups.length === 1, nameId: `${id}-name`, countId: `${id}-count`, lunchId: `${id}-lunch`,
      countRefused: Boolean(wrong.counts[id]), countMessage: wrong.counts[id] ?? "", countMessageId: `${id}-count-message`
    })),
    groupProblems: groups.filter(({ id }) => wrong.counts[id]).map(({ id }) => ({ id, address: `#${id}-count`, words: `${title(groups, id)}: ${wrong.counts[id]}` })),
    groupsFull: groups.length >= 5, groupNews: state.groupNews,
    remarksCount: `${typed} of ${LIMIT} characters`, remarksSaid: typed > LIMIT ? "Too long: shorten your remarks." : typed > LIMIT - 20 ? "Fewer than 20 characters left." : ""
  };
};

// Pure: where focus goes after an event, as a request to Limen's focus capability. The view is shown before it runs.
const to = (name, key) => ({ target: { name, ...(key ? { key } : {}) } });
const moves = {
  "trip:send": ({ outcome }) => outcome === "refused" ? { operation: "focus", ...to("trip-problems"), preventScroll: false } : outcome === "sending" ? null : { operation: "focus", ...to(outcome), preventScroll: false },
  "trip:group-add": ({ groups }) => ({ operation: "focusFirst", scope: to("groups-item", groups.at(-1).id).target }),
  "trip:group-remove": () => ({ operation: "focus", ...to("groups-add"), preventScroll: false })
};
export const effects = (state, event) => {
  const request = (moves[event.name] ?? (() => null))(state);
  return request === null ? [] : [{ kind: "Capability", correlationId: `focus-${state.moves}`, capability: "limen.focus", version: 1, request }];
};
