# Fadeno step assignment

## Task

Multi-executor review of the formatDuration change (0.6 exhibit run 1, regenerated on rc.61 so the collective carries its receipt)

## Assignment

- run: 2026-08-22-1517-multi-executor-review-of-the
- playbook: pr-review (schema_version 0.1)
- step: review (map)
- actor: security_reviewer
- map member: security_reviewer (other members: correctness_reviewer, style_reviewer)
- invocation: 1

> Review for security issues, secrets, and unsafe operations.

## Inputs

1. Diff — produced by step `load_diff` (invocation 1)
   - `artifacts/diff.md` — 5706 bytes, sha256 30891f616d9028e984631a718a693f471bfd1429a630b3991a6cec1a190a517f

## Execution constraints

- Map step: perform only the `security_reviewer` member. The other members (`correctness_reviewer`, `style_reviewer`) are handled separately — do not coordinate with them or produce their outputs.
- Policies (advisory unless enforced by hooks/CI): max_subagents = 4; require_user_approval_for = [external_send].
- You may modify task-relevant repository source and update only the ephemeral progress sidecar below. Do not write run artifacts, `run.yaml`, `events.jsonl`, or prompt snapshots under `artifacts/prompts/`.

## Output contract

- Collective output: ReviewReport[]. Your output: ReviewReport.
- Return only the declared artifact body — no surrounding prose or code fence.
- The director records your returned body at `artifacts/parts/review/security_reviewer.json` under the run directory.
- Artifact paths beginning with `artifacts/` are relative to the run directory `.fadeno/runs/2026-08-22-1517-multi-executor-review-of-the/`, not the repository root.
- Media type: application/json.
- Emit JSON only — no prose, no code fences around it — conforming to this schema:

```json
{
  "$id": "https://fadeno.dev/schemas/review-report.schema.json",
  "$schema": "http://json-schema.org/draft-07/schema#",
  "definitions": {
    "report": {
      "additionalProperties": false,
      "properties": {
        "issues": {
          "items": {
            "additionalProperties": false,
            "properties": {
              "detail": {
                "type": "string"
              },
              "location": {
                "description": "file:line or artifact path.",
                "type": "string"
              },
              "severity": {
                "enum": [
                  "blocking",
                  "major",
                  "minor",
                  "nit"
                ]
              },
              "title": {
                "minLength": 1,
                "type": "string"
              }
            },
            "required": [
              "severity",
              "title"
            ],
            "type": "object"
          },
          "type": "array"
        },
        "reviewer": {
          "description": "Role/actor that produced this report.",
          "type": "string"
        },
        "summary": {
          "type": "string"
        },
        "target": {
          "description": "What was reviewed (artifact name, file, diff, etc.).",
          "type": "string"
        },
        "verdict": {
          "description": "Overall recommendation. `all_reviews_approved` requires `approve` with no `blocking` issues; `no_blocking_issues` reads only `blocking` issues.",
          "enum": [
            "approve",
            "request_changes",
            "comment"
          ]
        }
      },
      "required": [
        "reviewer",
        "summary",
        "issues",
        "verdict"
      ],
      "type": "object"
    }
  },
  "description": "A structured review judgment. A gate may consume one report or a formally schema-valid array of reports.",
  "oneOf": [
    {
      "$ref": "#/definitions/report"
    },
    {
      "items": {
        "$ref": "#/definitions/report"
      },
      "minItems": 1,
      "type": "array"
    }
  ],
  "title": "Fadeno Review Report"
}
```

- Downstream: gate `decision_gate` computes `no_blocking_issues` from ReviewReport[]. A `blocking`-severity issue fails it. The coordinator first assembles all map members into one array.

## Cooperative progress

- Status sidecar: `.fadeno/progress/2026-08-22-1517-multi-executor-review-of-the/review--security_reviewer.json` (repository-root-relative, ephemeral, never commit it; create parent directories if needed).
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
