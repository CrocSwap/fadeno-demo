# Review summary — formatDuration (commit 7101235)

**Verdict: approve.** Three independent reviewers (correctness on sonnet,
style on luna, security on gemini) all approve; the `no_blocking_issues` gate
passed on the assembled collective `artifacts/parts/review.json`.

## What the change does

Adds `formatDuration(ms)`: a greedy, largest-unit-first decomposition of a
non-negative safe-integer millisecond count into the compact grammar
`parseDuration` already accepts (`1h 30m`, `250ms`, `0ms`), with a documented
round-trip contract `parseDuration(formatDuration(ms)) === ms` and full input
validation (type, safe-integer, non-negative, zero special case).

## Findings carried forward

- **minor** — `FORMAT_UNITS` (`src/duration.js:54-60`) is a second hand-written
  copy of the unit table. Derive it from `UNIT_MS` so the two cannot drift.
  Recommended as a small follow-up change.
- **nit** — the round-trip test (`test/duration.test.js:69-76`) is spot-checked;
  a randomized sweep near `Number.MAX_SAFE_INTEGER` would pin the precision
  argument the docstring makes. The reviewer brute-forced 200k+ values with
  zero mismatches, so this is about the suite's rigor, not a defect.
- **nit** — the overflow literal at `test/duration.test.js:86` wants a one-line
  comment or numeric separators.

No security findings.

## Verified

12/12 tests pass at the reviewed commit; the decomposition arithmetic is exact
for every safe integer (each unit divides the next evenly), and every rejection
branch in the validation is exercised by a test.
