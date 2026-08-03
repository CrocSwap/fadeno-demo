# Plan: signed durations

## Goal

Extend the duration utilities to handle signed values symmetrically:

1. `parseDuration` accepts an optional single leading `-` that negates the
   **entire** duration: `parseDuration('-1h30m') === -5_400_000`.
2. `formatDuration` accepts negative safe-integer millisecond counts and
   renders them with a single leading `-`: `formatDuration(-5_400_000) ===
   '-1h 30m'`.
3. The round-trip contract widens from non-negative to **all** safe integers:
   `parseDuration(formatDuration(ms)) === ms` for every `ms` with
   `Number.isSafeInteger(ms)`.

## Semantics (decided up front)

- **Sign scope is the whole duration, not a term.** `-1h30m` means
  `-(1h30m)` = -5,400,000 — not `(-1h)+(30m)`. This matches how humans read
  `-1h30m` ("an hour and a half ago") and keeps the grammar regular.
- **One sign, first thing.** The `-` must be the first non-whitespace
  character. Interior signs stay invalid (`1h-30m` → RangeError). A second
  leading sign (`--5m`) is invalid. A leading `+` stays invalid — we never
  accepted it and there is no demand.
- **Sign must touch the first term.** `- 5m` (whitespace between sign and
  number) is rejected. The sign binds tighter than the term separator;
  allowing a floating `-` reads like a stray flag and invites `- ` typos to
  parse silently.
- **A bare `-` is invalid** (RangeError, same as empty string).
- **Negative zero is normalized.** `parseDuration('-0s')` returns `0`, not
  `-0`. IEEE `-0` would poison strict comparisons downstream
  (`Object.is(-0, 0)` is false) and `formatDuration` cannot round-trip it
  (`-0` renders as `'0ms'`). Normalize at the return.
- **`formatDuration(-0)` returns `'0ms'`** (it already does: `-0 < 0` is
  false and `-0 === 0` is true — but pin it with a test).
- **Behavioral change, intentional:** `parseDuration('-5m')` used to throw
  RangeError; it now returns -300,000. The existing "rejects invalid input"
  test must move that case to the new signed suite. Call this out in the
  implementation notes.

## Implementation sketch

In `parseDuration`, after `trim()` and the empty check: detect a leading
`'-'`, remember `sign = -1`, and require the very next character to start a
term (no whitespace skip between sign and first term). Parse the remainder
with the existing loop, then `return sign * total || 0` — the `|| 0`
normalizes `-0` (total is always finite here; `NaN` cannot reach the return).

In `formatDuration`, replace the `ms < 0` rejection with: remember the sign,
decompose `Math.abs(ms)`, and prefix `'-'` when negative and nonzero.
`Math.abs` is exact for safe integers, and `-ms` for a negative safe integer
is a positive safe integer, so the decomposition loop needs no changes. Keep
the TypeError/RangeError guards otherwise identical; update the JSDoc contract
lines (round-trip now covers all safe integers; `@throws` for negative goes
away).

## Files

- `src/duration.js` — both functions + JSDoc.
- `test/duration.test.js` — new signed suites for both functions; move the
  `'-5m'` case out of the reject test; extend the round-trip values with
  negatives (including `-1`, `-999`, `-Number.MAX_SAFE_INTEGER`); pin `-0`
  and `'-0s'` behavior.

## Risks / review focus

- Sign/whitespace interaction: `' -5m '`, `'- 5m'`, `'-'`, `'--5m'`,
  `'5m-'`, `'1h -30m'`.
- `-0` leaking out of either function.
- Round-trip at the negative extreme (`-Number.MAX_SAFE_INTEGER`).
- JSDoc drifting from actual thrown types.

## Review & test

Two independent reviewer passes (substance, style) on the diff, then
`node --test`. Bounded revision loop (max 1) if the review gate fails.
