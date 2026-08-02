# Final summary: signed durations

## Outcome: completed

`parseDuration` now accepts a single leading `-` that negates the whole
duration (`'-1h30m'` → -5,400,000; sign must touch the first term; interior/
double/floating signs and `+` remain RangeErrors; `'-0s'` normalizes to plain
`0`). `formatDuration` now accepts negative safe-integer counts and renders a
single `-` prefix (`-5400000` → `'-1h 30m'`; `-0` → `'0ms'`). The round-trip
contract `parseDuration(formatDuration(ms)) === ms` is widened from
non-negative to all safe integers.

## Flow

- **plan** → `artifacts/plan.md` (semantics decided up front: whole-duration
  sign scope, sign-touches-first-term, -0 normalization, intentional
  behavior change for `'-5m'`).
- **implement** → `artifacts/implementation-result.md`. One planned test
  detail was revised during implementation (the `-0` round-trip expectation
  under `Object.is`-strict asserts); documented in the artifact.
- **review** (map: two independent reviewer subagents with fresh eyes) →
  per-member reports at `artifacts/parts/review/substance_reviewer.json` /
  `style_reviewer.json`, collective `artifacts/parts/review.json` (also
  recorded at the classic gate path `artifacts/review-report.json`).
  Substance reviewer fuzzed the round-trip over 2,000,000 random safe
  integers plus ~514 boundary values and probed a sign/whitespace attack
  matrix, regex `lastIndex` leakage, and `-0` escape; also argued the
  decomposition analytically (max unit quotient < 2^27 keeps the half-ulp
  below 1/86400000). Verdicts: approve + approve; 0 blocking, 0 major,
  2 minor, 4 nit.
- **review_gate**: PASS (0 blocking issues) — the revision loop was not
  entered.
- **test** → `artifacts/test-result.json`: `node --test`, 16/16 pass.
- **test_gate**: PASS.

## Open findings (accepted, non-gating)

The reviews left six non-blocking findings on the record, notably: the
plan-flagged `'1h -30m'` rejection case is not pinned in the test suite
(minor, both reviewers), and the sign-guard/term-loop coupling on the
single-character `' '` whitespace definition deserves a comment (nit).
These are follow-up material, not fixes owed to this change; per the
playbook, only blocking issues trigger the bounded revision loop.
