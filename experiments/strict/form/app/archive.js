// The test engine of archive.html, the page with file questions. It stands in for an application and touches nothing:
// it hears of a file from Limen's files capability (an opaque id, a name, a size), asks Limen's transfer capability to
// send it, and lists it. One immutable state, one pure step from a message to the next state and its effects.
const LIMIT = 1024 * 1024;
const MOST = 4;
const KINDS = { pictures: ["image/png", "image/jpeg"], permission: ["application/pdf"] };

export const initial = Object.freeze({ answers: {}, files: [], sent: 0, checked: false, lent: false, news: { pictures: "", permission: "" }, address: "" });

const problemOf = (question, { type, size }) =>
  !KINDS[question].includes(type) ? (question === "pictures" ? "This is not a PNG or JPEG picture." : "This is not a PDF.") : size > LIMIT ? "This file is larger than 1 MB." : "";
const taken = (question, { file, name, size, type }) => {
  const problem = problemOf(question, { type, size });
  return { id: file, question, name, size, state: problem ? "refused" : "waiting", progress: 0, problem, request: "" };
};
const of = (state, question) => state.files.filter(file => file.question === question);
const change = (state, wanted, next) => ({ ...state, files: state.files.map(file => wanted(file) ? { ...file, ...next(file) } : file) });
const tell = (state, question, words) => ({ ...state, news: { ...state.news, [question]: words } });
const count = many => many === 1 ? "1 file" : `${many} files`;

// Pure: what a finished transfer says of its file. After a time-out nobody knows whether the file arrived.
const outcomeOf = ({ outcome }) => {
  const result = outcome.kind === "Completed" ? outcome.result : outcome;
  return result.kind === "Success" && result.status < 300 ? { state: "sent", progress: 100, problem: "" }
    : result.kind === "OutcomeUnknown" ? { state: "unknown", problem: "We cannot tell whether this file arrived." }
      : { state: "failed", problem: "This file was not sent." };
};

const chosen = (state, { input: { name: question }, files }) => {
  const kept = question === "permission" ? state.files.filter(file => file.question !== question) : state.files;
  const room = question === "permission" ? 1 : MOST - of(state, question).length;
  const added = files.slice(0, room).map(file => taken(question, file));
  const left = files.length - added.length;
  return tell({ ...state, files: [...kept, ...added] }, question, `${count(added.length)} added.${left > 0 ? ` ${count(left)} left out: there is no more room.` : ""}`);
};
const removed = (state, question, key) => {
  const gone = state.files.find(({ id }) => id === key);
  return gone === undefined ? state : tell({ ...state, files: state.files.filter(({ id }) => id !== key) }, question, `${gone.name} removed.`);
};
const problems = ({ answers, files }) => ({
  place: (answers["archive:place"] ?? "").trim() ? "" : "Say where the pictures were taken.",
  pictures: files.some(f => f.question === "pictures" && ["refused", "failed", "unknown"].includes(f.state)) ? "Remove each picture that did not arrive, or send it again."
    : files.some(f => f.question === "pictures" && ["waiting", "sending"].includes(f.state)) ? "Wait until every picture has been sent."
      : files.some(f => f.question === "pictures") ? "" : "Choose at least one picture.",
  permission: answers["archive:owner"] !== "other" || files.some(f => f.question === "permission" && f.state === "sent") ? "" : "Add the owner's letter."
});

const events = {
  "archive:send": state => ({ ...state, checked: true, lent: Object.values(problems(state)).every(problem => problem === "") }),
  "archive:remove": (state, { key }) => removed(state, "pictures", key),
  "archive:remove-letter": (state, { key }) => removed(state, "permission", key),
  "archive:again": (state, { key }) => tell(change(state, ({ id }) => id === key, () => ({ state: "waiting", progress: 0, problem: "" })), "pictures", "Sending again.")
};
const heard = (state, message) => {
  if (message.kind === "Event") return (events[message.event.name] ?? ((now, { name, value }) => ({ ...now, answers: { ...now.answers, [name]: value ?? "" } })))(state, message.event);
  if (message.kind === "CapabilityFact" && message.fact.kind === "Selected") return chosen(state, message.fact);
  if (message.kind === "CapabilityFact" && message.fact.kind === "Progress" && message.fact.direction === "upload")
    return change(state, file => file.state === "sending" && file.request === message.fact.request, () => ({ progress: message.fact.total ? Math.floor(100 * message.fact.loaded / message.fact.total) : 0 }));
  if (message.kind === "CapabilityResult" && message.capability === "limen.transfer") {
    const file = state.files.find(({ request, state: now }) => now === "sending" && request === message.correlationId);
    const outcome = outcomeOf(message);
    return file === undefined ? state : tell(change(state, ({ id }) => id === file.id, () => outcome), file.question, `${file.name}: ${outcome.problem || "sent."}`);
  }
  return state;
};

const effect = (correlationId, capability, request) => ({ kind: "Capability", correlationId, capability, version: 1, request });
// Pure: a message becomes the next state, with the files that left released and the first that waits sent, one at a time.
export const step = (state, sent) => {
  // What an effect came to arrives in an envelope of its own.
  const message = sent.kind === "EffectResult" ? sent.result : sent;
  const next = heard(state, message);
  const gone = state.files.filter(({ id }) => !next.files.some(file => file.id === id));
  const first = next.files.some(({ state: now }) => now === "sending") ? undefined : next.files.find(({ state: now }) => now === "waiting");
  const request = `send-${next.sent + 1}`;
  const focus = message.kind === "Event" && message.event.name.startsWith("archive:remove") ? gone[0]?.question
    : message.kind === "Event" && message.event.name === "archive:send" ? (next.lent ? "lent" : "archive-problems") : undefined;
  return {
    state: first === undefined ? next : { ...change(next, ({ id }) => id === first.id, () => ({ state: "sending", request })), sent: next.sent + 1 },
    cancellations: gone.filter(({ state: now }) => now === "sending").map(file => file.request),
    effects: [
      ...gone.map(({ id }) => effect(`release-${id}`, "limen.files", { operation: "release", file: id })),
      ...(first === undefined ? [] : [effect(request, "limen.transfer", {
        operation: "send", method: "POST", url: next.address, body: { kind: "multipart", parts: [{ kind: "field", name: "question", value: first.question }, { kind: "file", name: "file", file: first.id }] },
        response: "none", credentials: "same-origin", timeoutMs: 4000, progress: true, progressIntervalMs: 0
      })]),
      ...(focus === undefined ? [] : [effect(`focus-${message.event.name}-${next.sent}-${gone[0]?.id ?? ""}`, "limen.focus", { operation: "focus", target: { name: focus }, preventScroll: false })])
    ]
  };
};

const SHOWN = {
  waiting: { words: "Waiting", tone: "unknown" }, sending: { words: "Sending", tone: "attention" }, sent: { words: "Sent", tone: "ok" },
  failed: { words: "Not sent", tone: "blocked" }, refused: { words: "Not accepted", tone: "blocked" }, unknown: { words: "Not certain", tone: "unknown" }
};
const sized = size => size < 1024 ? `${size} bytes` : `${Math.round(size / 1024)} KB`;
const row = ({ id, name, size, state, progress, problem }) => ({
  id, name, size: sized(size), ...SHOWN[state], sending: state === "sending", progress, wrong: problem !== "", problem, again: state === "failed" || state === "unknown"
});
export const project = state => {
  const wrong = state.checked && !state.lent ? problems(state) : { place: "", pictures: "", permission: "" };
  return {
    lent: state.lent, lentText: `We have ${count(of(state, "pictures").length)} from you.`, archiveRefused: Object.values(wrong).some(Boolean), noFile: "",
    placeRefused: wrong.place !== "", placeMessage: wrong.place, picturesRefused: wrong.pictures !== "", picturesMessage: wrong.pictures,
    permissionRefused: wrong.permission !== "", permissionMessage: wrong.permission, othersPictures: state.answers["archive:owner"] === "other",
    pictures: of(state, "pictures").map(row), letters: of(state, "permission").map(row), picturesFull: of(state, "pictures").length >= MOST,
    picturesNews: state.news.pictures, lettersNews: state.news.permission
  };
};
