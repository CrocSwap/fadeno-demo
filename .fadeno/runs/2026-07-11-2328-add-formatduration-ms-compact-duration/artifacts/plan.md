# Plan — Add `formatDuration(ms)`

## Goal

Add the inverse of `parseDuration`: render a millisecond count as a compact
duration string, such that `parseDuration(formatDuration(ms)) === ms` for every
non-negative integer input.

## Design decisions

- **Output grammar matches the input grammar.** Units `d h m s ms`, largest
  first, zero components omitted, single spaces between terms — every output is
  a valid `parseDuration` input (round-trip property).
- **`formatDuration(0)` returns `"0ms"`** — the empty decomposition needs an
  explicit representation, and `"0ms"` parses back to `0`.
- **Integer milliseconds only.** Fractional or non-finite input throws
  `RangeError`; non-number input throws `TypeError`; negative throws
  `RangeError`. Rationale: formatting is for exact durations; silently rounding
  would break the round-trip contract.
- No changes to `parseDuration`.

## Files

- `src/duration.js` — add `formatDuration`, export it.
- `test/duration.test.js` — cases: single units, compound decomposition, zero,
  round-trip property over representative values, error cases.

## Test plan

`npm test` (node:test). The round-trip test is the load-bearing one: for a set
of values including unit boundaries (999, 1000, 59_999, 60_000, 86_400_000)
assert `parseDuration(formatDuration(v)) === v`.

## Risks / review focus

- Off-by-one at unit boundaries in the decomposition loop.
- The zero-case and the omit-zero-components rule interacting badly.
- Error-type consistency with `parseDuration`'s conventions.
