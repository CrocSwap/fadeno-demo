# Fadeno step assignment

## Task

Multi-executor review of the formatDuration change (0.6 exhibit run 1, regenerated on rc.61 so the collective carries its receipt)

## Assignment

- run: 2026-08-22-1517-multi-executor-review-of-the
- playbook: pr-review (schema_version 0.1)
- step: merge (reduce)
- actor: coordinator
- invocation: 1

> Merge perspective reviews and produce the final review summary.

## Inputs

1. ReviewReport[] — produced by step `review` (invocation 1)
   - `artifacts/parts/review/correctness_reviewer.json` — 3511 bytes, sha256 a618a3fea6c01575b49a4314b9b403d98c5bc48118d51af2de502a4dbc9a6998 — produced by `correctness_reviewer`
   - `artifacts/parts/review/style_reviewer.json` — 588 bytes, sha256 59f2364f9e88ff962444c3d72da26e58f7ef92b05cb0b07ebbeca4aa4b4b46ad — produced by `style_reviewer`
   - `artifacts/parts/review/security_reviewer.json` — 226 bytes, sha256 85fe4a5bae0ef0ed334cc4574fc56727a22000be1e8fb6571f397c5690e7de44 — produced by `security_reviewer`
   - `artifacts/parts/review.json` — 4479 bytes, sha256 a328ba04cbcd792258000cd9aa6fc6a6b9578a6e663fac2648c65d331e9fda5a

## Execution constraints

- Policies (advisory unless enforced by hooks/CI): max_subagents = 4; require_user_approval_for = [external_send].
- You may modify task-relevant repository source and update only the ephemeral progress sidecar below. Do not write run artifacts, `run.yaml`, `events.jsonl`, or prompt snapshots under `artifacts/prompts/`.

## Output contract

- Output: MergedReview.
- Return only the declared artifact body — no surrounding prose or code fence.
- The director records your returned body at `artifacts/merged-review.md` under the run directory.
- Artifact paths beginning with `artifacts/` are relative to the run directory `.fadeno/runs/2026-08-22-1517-multi-executor-review-of-the/`, not the repository root.
- Media type: text/markdown.
- Produce one self-contained markdown document as the artifact body.

## Cooperative progress

- Status sidecar: `.fadeno/progress/2026-08-22-1517-multi-executor-review-of-the/merge--coordinator.json` (repository-root-relative, ephemeral, never commit it; create parent directories if needed).
- Update it after meaningful phases and whenever blocked or waiting for input. Write a JSON object with:
- Keep reports concise and never include secrets, credentials, raw prompts, or private reasoning.

```json
{
  "state": "running | waiting_input | blocked | idle",
  "phase": "short phase name",
  "completed": ["finished checkpoint"],
  "current": "what is happening now",
  "next": "next intended action",
  "blockers": [],
  "updated_at": "ISO-8601 timestamp"
}
```

- This report is attested progress evidence only. It never controls a gate or replaces the declared output.

## Completion protocol

- Return exactly the one declared artifact body above; the director materializes it at the canonical path.
- Do not modify the run ledger (`run.yaml`, `events.jsonl`) or any prompt snapshot.
- Emit no commentary outside the artifact body.
- If your harness cannot write files, return only the artifact body for the coordinator to save.
