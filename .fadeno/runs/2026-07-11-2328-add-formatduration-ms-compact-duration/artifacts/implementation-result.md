# ImplementationResult — formatDuration

## Changed files

- `src/duration.js` — added `formatDuration(ms)`: greedy decomposition over
  `[d, h, m, s, ms]`, zero components omitted, `0 → "0ms"`, guards for
  non-number (TypeError) and negative/fractional/non-finite (RangeError).
  Shares `UNIT_MS` with `parseDuration`; `parseDuration` untouched.
- `test/duration.test.js` — 5 new test blocks: single units, compound
  decomposition, zero case, round-trip property over unit-boundary values,
  invalid-input errors. Suite: 12 tests, all passing locally.

## Notes for review

- The round-trip contract (`parseDuration(formatDuration(ms)) === ms` for
  non-negative integers) is asserted directly in the suite.
- Deliberate scope exclusion per plan: no locale/humanized output ("1 hour,
  30 minutes"), no negative-duration formatting.
