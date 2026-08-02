# Implementation result: signed durations

## What changed

`src/duration.js`:

- `parseDuration`: after the trim/empty guard, an optional single leading
  `-` sets `sign = -1` and advances past it. The sign must be immediately
  followed by the first term: a bare `-` throws (`empty duration`), and a
  space right after the sign throws (`invalid duration at …`) before the
  term loop runs (the loop's whitespace-skip would otherwise legitimize
  `"- 5m"`). Interior/trailing/double signs need no new code — the term
  matcher already rejects a `-` anywhere else. Return is
  `sign * total || 0`; the `|| 0` collapses `-0` (from `"-0s"`) to plain
  `0` so negative zero never escapes. `total` is always a finite number at
  that point, so the `||` can only ever rewrite `-0`.
- `formatDuration`: the `ms < 0` rejection is gone. The guard order now
  matters — `Number.isSafeInteger` first, then `ms === 0` (which is true
  for `-0` too, so `-0` renders `'0ms'`). Decomposition runs on
  `Math.abs(ms)` (exact for safe integers) and the sign is re-attached as a
  single `-` prefix on nonzero negatives.
- JSDoc updated in both functions and the module header: sign semantics
  (whole-duration, attached to first term), the widened round-trip contract
  (all safe integers), and the removed negative-input `@throws`.

`test/duration.test.js`:

- `'-5m'` moved out of the reject-invalid test into a new signed-parse
  suite (`-5m`, `-1h30m` = -(1h30m), `-2d 4h`, `-0.5s`, outer whitespace).
- New suites: `-0` normalization (with `Object.is` assertions),
  malformed signs (`-`, `--5m`, `- 5m`, `1h-30m`, `5m-`, `+5m`),
  negative formatting, and negative rejects (`-1.5`, `-2**53`, `-Infinity`).
- Round-trip test now runs the value list and its negation, asserting with
  `Object.is` (so an escaped `-0` cannot pass unnoticed).

## Intentional behavior change

`parseDuration('-5m')` previously threw RangeError; it now returns
`-300000`. This is the feature. `+5m` remains rejected.

## Deviation from plan (test detail, not semantics)

The plan's round-trip test sketch (`assert.equal(back, ms)` plus a separate
`-0` check) fails for the `-0` input itself under `node:assert/strict`
(strict equal is `Object.is`-based; expected `-0`, got normalized `0`).
Collapsed it into a single `Object.is` assertion that encodes the
normalization contract directly. No production-code deviation from the plan.

## Status

`node --test`: 16/16 pass locally (formal TestResult artifact comes at the
`test` step).
