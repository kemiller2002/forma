// Written values per field type, and whether every browser keeps them as written. Shared by the checker
// test and the browser test, so the rule and the browsers are held to one list.
export const VALUES = [
  ["date", "2026-12-23", true], ["date", "23/12/2026", false], ["date", "2026-02-30", false], ["date", "2026-1-5", false],
  ["number", "12", true], ["number", "-0.5", true], ["number", ".5", true], ["number", "1e3", true], ["number", "1,5", false], ["number", "+5", false],
  ["email", "a@example.org", true], ["email", " a@example.org", false], ["time", "14:30", true], ["time", "2:30 pm", false], ["time", "25:00", false], ["month", "2026-12", true],
  ["datetime-local", "2026-12-23T14:30", true], ["datetime-local", "2026-12-23", false], ["datetime-local", "2026-02-30T10:00", false], ["url", "https://example.org/", true], ["tel", "+44 20 7946 0000", true], ["text", "plain words", true]
];
