// A test engine for the sectioned form fixture. It stands in for an application: a real one is written in F#
// and compiled to WebAssembly. It imports nothing, so it cannot reach the document or the network; the kernel
// is the only thing that touches the browser. State is one immutable record, replaced by a pure transition.
const initial = Object.freeze({ fields: Object.freeze({}), saving: false, refused: false, message: "", saved: 0 });

// Pure: the state after one event.
const transition = (state, event) => {
  if (event.name === "settings:save") {
    const email = state.fields["settings:email"];
    return email !== undefined && !email.includes("@")
      ? { ...state, refused: true, message: "Enter an email address such as name@example.org." }
      : { ...state, refused: false, message: "", saved: state.saved + 1 };
  }
  if (event.name.startsWith("settings:")) return { ...state, fields: { ...state.fields, [event.name]: event.checked ?? event.value ?? "" } };
  throw new Error(`Unrecognized event: ${event.name}`);
};

// Pure: what the page shows of a state.
const project = state => ({ saving: state.saving, refused: state.refused, message: state.message });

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
