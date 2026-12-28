// The test engine of plot.html, one step of a form of several: it opens with the answers the application holds.
// It keeps what it last heard, letter for letter, and the page is a pure projection of that.
const NEIGHBOURS = [{ id: "ash", words: "The Ash plot" }, { id: "elm", words: "The Elm plot" }];
export const initial = Object.freeze({ name: "", phone: "", start: "", area: "", neighbour: "", tools: "", notes: "", news: false, rules: false, sent: 0 });
export const saved = Object.freeze({ name: "Rosehip", phone: "+15550100", start: "2027-04-03", area: "south", neighbour: "elm", tools: "own", notes: "Beans,\nthen leeks.", news: true, rules: true, sent: 0 });
const ticks = ["news", "rules"];

export const transition = (state, { name, value, checked }) => {
  const part = name.slice("plot:".length);
  return part === "forget" ? { ...initial, sent: state.sent } : part === "next" ? { ...state, sent: state.sent + 1 } : { ...state, [part]: ticks.includes(part) ? checked : value ?? "" };
};
export const project = ({ name, phone, start, area, neighbour, tools, notes, news, rules }) => ({
  plotName: name, plotPhone: phone, plotStart: start, plotArea: area, plotNotes: notes, plotSpade: tools === "spade", plotOwn: tools === "own", plotNews: news, plotRules: rules,
  neighbours: NEIGHBOURS.map(one => ({ ...one, chosen: one.id === neighbour }))
});
