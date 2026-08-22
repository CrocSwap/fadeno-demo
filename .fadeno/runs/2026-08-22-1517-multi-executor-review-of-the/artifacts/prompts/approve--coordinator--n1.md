# Fadeno step assignment

## Task

Multi-executor review of the formatDuration change (0.6 exhibit run 1, regenerated on rc.61 so the collective carries its receipt)

## Assignment

- run: 2026-08-22-1517-multi-executor-review-of-the
- playbook: pr-review (schema_version 0.1)
- step: approve (actor_call)
- actor: coordinator
- invocation: 1

> Merge perspective reviews and produce the final review summary.

## Inputs

1. MergedReview — produced by step `merge` (invocation 1)
   - `artifacts/merged-review.md` — 3083 bytes, sha256 fc21fcd468f9d6f0384ced0092d84f1414a3efd9888d0a08a0c8a3407959d9e9 — produced by you

## Execution constraints

- Policies (advisory unless enforced by hooks/CI): max_subagents = 4; require_user_approval_for = [external_send].
- You may modify task-relevant repository source and update only the ephemeral progress sidecar below. Do not write run artifacts, `run.yaml`, `events.jsonl`, or prompt snapshots under `artifacts/prompts/`.

## Output contract

- Output: ReviewSummary.
- Return only the declared artifact body — no surrounding prose or code fence.
- The director records your returned body at `artifacts/review-summary.md` under the run directory.
- Artifact paths beginning with `artifacts/` are relative to the run directory `.fadeno/runs/2026-08-22-1517-multi-executor-review-of-the/`, not the repository root.
- Media type: text/markdown.
- Produce one self-contained markdown document as the artifact body.

## Cooperative progress

- Status sidecar: `.fadeno/progress/2026-08-22-1517-multi-executor-review-of-the/approve--coordinator.json` (repository-root-relative, ephemeral, never commit it; create parent directories if needed).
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
