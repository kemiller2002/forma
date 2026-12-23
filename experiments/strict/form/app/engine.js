// A test engine for the sectioned form fixture. It stands in for an application: a real one is written in F#
// and compiled to WebAssembly. It imports nothing, so it cannot reach the document or the network; the kernel
// is the only thing that touches the browser. State is one immutable record, replaced by a pure transition.
const initial = Object.freeze({ fields: Object.freeze({}), saving: false, refused: false, message: "", emailRefused: false, emailMessage: "", saved: false, savedMessage: "", saves: 0 });

// Pure: the state after one event. Saving answers at once; a change to any field withdraws the last answer's "saved".
const transition = (state, event) => {
  if (event.name === "settings:save") {
    const email = state.fields["settings:email"];
    return email !== undefined && !email.includes("@")
      ? { ...state, saved: false, savedMessage: "", refused: true, message: "One field needs your attention.", emailRefused: true, emailMessage: "This address has no @ sign. Enter one such as name@example.org." }
      : { ...state, refused: false, message: "", emailRefused: false, emailMessage: "", saved: true, savedMessage: "Your settings were saved.", saves: state.saves + 1 };
  }
  if (event.name.startsWith("settings:")) return { ...state, saved: false, savedMessage: "", fields: { ...state.fields, [event.name]: event.checked ?? event.value ?? "" } };
  throw new Error(`Unrecognized event: ${event.name}`);
};

// Pure: what the page shows of a state.
const project = state => ({ saving: state.saving, refused: state.refused, message: state.message, emailRefused: state.emailRefused, emailMessage: state.emailMessage, saved: state.saved, savedMessage: state.savedMessage });

export const createTransport = observe => {
  let state = initial;
  return {
    async start() {},
    async dispatch(message) {
      if (message.kind === "Event") { state = Object.freeze(transition(state, message.event)); observe(message.event, state); }
      // Accepting the host's offer negotiates the protocol revision it speaks. From 1.2 the kernel sends a
      // checkbox's state (`checked`); to an engine that does not answer, a ticked and a cleared box look alike.
      const handshake = message.kind === "Initialize" && message.handshake !== undefined
        ? { handshake: { kind: "Accepted", protocol: message.handshake.protocol, contract: message.handshake.contract, capabilities: [] } }
        : {};
      return { view: project(state), effects: [], cancellations: [], ...handshake };
    }
  };
};
