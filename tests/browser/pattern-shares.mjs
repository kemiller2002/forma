// A test that opens every canonical pattern takes longer with each one added, until a slow machine runs out of time.
// So the patterns are dealt into shares of a fixed size, one test each: more patterns make more tests, not longer ones.
export const SHARE = 25;
export const sharesOf = (patterns, size = SHARE) =>
  Array.from({ length: Math.ceil(patterns.length / size) }, (_, index) => patterns.slice(index * size, (index + 1) * size));
