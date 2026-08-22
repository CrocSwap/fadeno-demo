# Merged review — formatDuration change (pinned commit 7101235)

Three reviewers, three executors, one diff: `artifacts/diff.md` (5706 bytes,
sha256 `30891f61…a517f4`). The collective they produced is
`artifacts/parts/review.json`, reduced from the three parts in member order.

| member | executor | verdict | blocking | major | minor | nit |
|---|---|---|---|---|---|---|
| correctness_reviewer | sonnet (host lane) | approve | 0 | 0 | 1 | 1 |
| style_reviewer | luna (codex) | approve | 0 | 0 | 0 | 1 |
| security_reviewer | gemini@high (agy) | approve | 0 | 0 | 0 | 0 |

**Outcome: all three approve; no blocking or major findings.** The
`no_blocking_issues` gate reads only `blocking` severity and will pass.

## Findings, deduplicated and ranked

1. **minor — `FORMAT_UNITS` hand-duplicates `UNIT_MS`** (`src/duration.js:54-60`,
   correctness_reviewer). A second, manually ordered table pairs each unit
   token with its millisecond value. Correct as shipped, but nothing enforces
   that the two lists stay in sync: a unit added, renamed, or reordered in
   `UNIT_MS` without a matching edit here would make `formatDuration`
   decompose in the wrong order silently. Deriving the ordering from
   `UNIT_MS` (`Object.entries(UNIT_MS).sort((a, b) => b[1] - a[1])`) removes
   the duplication and the drift risk. Recommended follow-up, not a blocker.
2. **nit — round-trip test is spot-checked, not randomized**
   (`test/duration.test.js:69-76`, correctness_reviewer). The docstring's
   contract (`parseDuration(formatDuration(ms)) === ms` for every safe
   integer) rests on float-division exactness at the day step. The reviewer
   brute-forced 200k+ boundary-clustered values against a BigInt reference
   with zero mismatches, so this is not a bug — but the suite itself does not
   demonstrate that rigor. A small randomized sweep would catch a future
   change to the unit ratios.
3. **nit — unexplained magic literal in the overflow rejection test**
   (`test/duration.test.js:86`, style_reviewer). The large literal beyond the
   adjacent `2 ** 53` boundary has no separators or comment saying why that
   value. Add a one-line explanation or drop the redundant case.

Security: no vulnerabilities, secrets, or unsafe operations in the change
(security_reviewer, empty issue list).

## What was verified, not just read

- Input validation covers every branch the tests name: non-number, NaN,
  ±Infinity, `2 ** 53`, a huge literal, negative, fractional, and the
  `formatDuration(0) === '0ms'` special case.
- `node --test test/duration.test.js` — 12/12 passing at the reviewed commit
  (correctness_reviewer ran it).
- Greedy largest-first decomposition: each unit's millisecond value evenly
  divides the next, so every intermediate is a non-negative safe integer and
  the arithmetic is exact in IEEE-754 doubles.

## Recommendation

Approve. Carry finding 1 forward as a small follow-up change (it is the kind
of one-list-two-consumers drift that is cheap to remove now and expensive to
find later); findings 2 and 3 are at the author's discretion.
