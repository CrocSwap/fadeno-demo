# fadeno-demo

A live demonstration of [Fadeno](https://github.com/CrocSwap/fadeno)'s
provenance workflow: an AI agent ran a disciplined code change through a
repo-native playbook, committed the **run trace** alongside the code, and CI
**recomputes every claim the trace makes** before a PR can merge.

The codebase itself is deliberately small — duration parsing/formatting
utilities (`src/duration.js`) with a `node:test` suite — so nothing distracts
from the workflow story.

## The two exhibits

| PR | What it carries | `fadeno-verify` check |
|----|-----------------|----------------------|
| [#1 — valid trace](https://github.com/CrocSwap/fadeno-demo/pull/1) (merged) | The genuine, unedited ledger of the change — now on `main` | ✅ green |
| [#2 — tampered trace](https://github.com/CrocSwap/fadeno-demo/pull/2) | The same ledger with the blocking review finding deleted from the committed report | ❌ red, permanently |

PR #2's failure line is the whole point:

```
FAIL  gate-no_blocking_issues  recorded fail, recomputed pass  (artifacts/review-report.json)
```

The ledger recorded that a review gate **failed**; the doctored artifact no
longer supports that. `fadeno verify` recomputes the gate condition from the
artifact on disk and refuses to believe a trace whose evidence disagrees with
its claims — in either direction.

## What actually happened (the story in the trace)

The run in PR #1 is genuine — produced by an AI agent (Claude) executing the
[`code-change-review`](.fadeno/playbooks/code-change-review.yaml) playbook,
with real reviewer subagents. It was not staged, and the defect it contains
was not planted:

1. **Plan** → **implement**: add `formatDuration(ms)` with a round-trip
   contract (`parseDuration(formatDuration(ms)) === ms`).
2. **Review** (two independent reviewer subagents) → the substance reviewer
   found a **real blocking bug**: the guard used `Number.isInteger`, which
   admits values above 2^53 where the round-trip contract silently breaks —
   with a deterministic counterexample, found by fuzzing
   (`6479848060979104000` formats fine but parses back off by 1024).
3. **Review gate: FAIL** — computed deterministically from the schema-valid
   `review-report.json`, not from anyone's vibes. Routed to the bounded
   revision loop (`max_iterations: 1`).
4. **Revision**: guard tightened to `Number.isSafeInteger`, contract narrowed
   and documented, large-value regime pinned in tests. Artifacts are
   versioned (`review-report.v2.json`) — iteration history is never
   overwritten.
5. **Re-review: approve** (one non-blocking nit left visible on the record) →
   gate pass → **tests pass** → terminal status `completed`.

Every step, gate decision, and artifact is on `main` (merged via PR #1) in
`.fadeno/runs/2026-07-11-2328-add-formatduration-ms-compact-duration/`:
`run.yaml` (metadata), `events.jsonl` (append-only lifecycle log),
`artifacts/` (plan, implementation notes, both review reports, test result,
final summary).

## Inspect it yourself

```bash
git clone https://github.com/CrocSwap/fadeno-demo && cd fadeno-demo

npx fadeno runs                       # list run ledgers
npx fadeno show 2026-07-11-2328       # human-readable timeline of the run
npx fadeno verify 2026-07-11-2328     # recompute every claim — exits 0

git fetch origin pull/2/head:tampered-trace && git checkout tampered-trace
npx fadeno verify 2026-07-11-2328-add-formatduration-tampered-copy
                                      # exits 1: recorded fail, recomputed pass
```

## How the enforcement works

[`.github/workflows/fadeno-verify.yml`](.github/workflows/fadeno-verify.yml)
(scaffolded by `fadeno init --with-hooks`) runs on every PR: it finds the run
ledgers the PR adds or modifies and runs `fadeno verify` on each. Verification
is strictly read-only and checks that the ledger is schema-valid and parseable,
reached an honestly finalized terminal status, that every artifact the events
reference exists — and that every deterministic gate result **recomputes from
its committed artifact** to exactly what the ledger recorded.

Branch protection on `main` can require this check, which yields the policy
this repo demonstrates: **no valid trace with passing gates, no merge.**

## Use it in your own repo

```bash
npx fadeno init --claude --with-hooks   # or --codex
```

That scaffolds the playbooks, schemas, skills, and both CI workflows shown
here. See [CrocSwap/fadeno](https://github.com/CrocSwap/fadeno) for the full
story — including what Fadeno honestly does and doesn't guarantee at each
enforcement tier.
