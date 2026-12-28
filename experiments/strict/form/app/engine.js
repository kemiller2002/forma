// A test engine for the sectioned form fixture. It stands in for an application: a real one is written in F#
// and compiled to WebAssembly. It imports nothing, so it cannot reach the document or the network; the kernel
// is the only thing that touches the browser. State is one immutable record, replaced by a pure transition.
const initial = Object.freeze({ fields: Object.freeze({}), saving: false, refused: false, message: "", emailRefused: false, emailMessage: "", saved: false, savedMessage: "", saves: 0, problems: { topic: "", details: "", channel: "" } });

// Pure: what a support request still lacks, by the field that lacks it.
const requestProblems = fields => ({
  topic: fields["request:topic"] ? "" : "Choose what your request is about.",
  details: (fields["request:details"] ?? "").trim().length >= 10 ? "" : "Say what happened in at least ten characters.",
  channel: fields["request:channel-email"] || fields["request:channel-phone"] ? "" : "Choose at least one way for us to answer."
});
const noProblems = Object.freeze({ topic: "", details: "", channel: "" });

// Pure: the state after one event. Saving answers at once; a change to any field withdraws the last answer's "saved".
const transition = (state, event) => {
  if (event.name === "settings:save") {
    const email = state.fields["settings:email"];
    return email !== undefined && !email.includes("@")
      ? { ...state, saved: false, savedMessage: "", refused: true, message: "One field needs your attention.", emailRefused: true, emailMessage: "This address has no @ sign. Enter one such as name@example.org." }
      : { ...state, refused: false, message: "", emailRefused: false, emailMessage: "", saved: true, savedMessage: "Your settings were saved.", saves: state.saves + 1 };
  }
  if (event.name === "request:send") {
    const problems = requestProblems(state.fields);
    return Object.values(problems).some(Boolean)
      ? { ...state, saved: false, savedMessage: "", problems }
      : { ...state, saved: true, savedMessage: "Your request was sent.", saves: state.saves + 1, problems: noProblems };
  }
  // A radio carries its choice; only a checkbox is a yes or a no.
  if (event.name === "request:topic" || event.name === "settings:statut") return { ...state, saved: false, savedMessage: "", fields: { ...state.fields, [event.name]: event.value ?? "" } };
  if (event.name.startsWith("settings:") || event.name.startsWith("request:")) return { ...state, saved: false, savedMessage: "", fields: { ...state.fields, [event.name]: event.checked ?? event.value ?? "" } };
  throw new Error(`Unrecognized event: ${event.name}`);
};

// Pure: what the page shows of a state.
const project = state => ({ saving: state.saving, refused: state.refused, message: state.message, emailRefused: state.emailRefused, emailMessage: state.emailMessage, saved: state.saved, savedMessage: state.savedMessage,
  requestRefused: Object.values(state.problems).some(Boolean), topicRefused: state.problems.topic !== "", topicMessage: state.problems.topic,
  detailsRefused: state.problems.details !== "", detailsMessage: state.problems.details, channelRefused: state.problems.channel !== "", channelMessage: state.problems.channel });

// The kernel's side of an engine: any pure transition and projection, or the ones above.
export const createTransport = (observe, engine = { initial, transition, project }) => {
  let state = engine.initial;
  return {
    async start() {},
    async dispatch(message) {
      // An engine that hears more than events (archive.js) answers every message with a state, effects and cancellations.
      if (engine.step !== undefined && message.kind !== "Initialize") {
        const answer = engine.step(state, message);
        state = Object.freeze(answer.state);
        observe(message.kind === "Event" ? message.event : { name: message.kind, fact: message.fact }, state);
        return { view: engine.project(state), effects: answer.effects, cancellations: answer.cancellations };
      }
      if (message.kind === "Event") { state = Object.freeze(engine.transition(state, message.event)); observe(message.event, state); }
      const effects = message.kind === "Event" ? (engine.effects ?? (() => []))(state, message.event) : [];
      // Accepting the host's offer negotiates the protocol revision it speaks. From 1.2 the kernel sends a
      // checkbox's state (`checked`); to an engine that does not answer, a ticked and a cleared box look alike.
      const handshake = message.kind === "Initialize" && message.handshake !== undefined
        ? { handshake: { kind: "Accepted", protocol: message.handshake.protocol, contract: message.handshake.contract, capabilities: message.handshake.capabilities } }
        : {};
      return { view: engine.project(state), effects, cancellations: [], ...handshake };
    }
  };
};
