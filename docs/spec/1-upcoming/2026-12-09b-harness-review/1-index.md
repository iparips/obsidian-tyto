---
created: 2026-12-09
updated: 2026-12-10
---

# Harness Review

Tyto compared with five open source agent harnesses: Pi, OpenCode, Aider, Cline and Vault Operator. It ranks ten ideas worth taking and records the ones rejected. Nothing here is decided: each idea that goes ahead gets its own spec.

Tyto's loop control, skill gating and instruction fencing are ahead of the field. Its gaps are in what surrounds the loop: anchor failures that say little, no retry of a failed request, and no undo for a write that bypasses the editor.

- [2-feature-matrix.md](2-feature-matrix.md) - the ten areas compared, Tyto beside each harness
- [3-ideas-1-to-5.md](3-ideas-1-to-5.md) - the five ideas ranked highest, each with its source, fit, sketch and effort
- [4-ideas-6-to-10.md](4-ideas-6-to-10.md) - the next five, in the same shape
- [5-ideas-rejected.md](5-ideas-rejected.md) - what was left out and why, and what was deferred
- [6-where-tyto-is-stronger.md](6-where-tyto-is-stronger.md) - Tyto's design choices that beat the alternatives

## Status

Each idea's own section carries the same status line.

| Idea                                 | Status                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------ |
| 1. Stop resending earlier turns      | Done: 2026-12-09f-forgetting-earlier-turns                               |
| 2. resolve_date names the daily note | Done: 2026-12-09e-searching-by-date                                      |
| 3. Plan within the budget            | Built: 2026-12-10c-sizing-a-task-to-the-budget, build review outstanding |
| 4. Eval cost, refusals, reliability  | Done, except paired runs, deferred                                       |
| 5. Retry a failed request            | Outstanding, waiting on evidence                                         |
| 6. Undo a turn's vault writes        | Deferred: complex, and no user has asked                                 |
| 7. Re-resolve AGENTS.md mid-turn     | Not needed: Tyto already does it                                         |
| 8. Say more when an anchor fails     | Outstanding, waiting on evidence                                         |
| 9. Tolerate typographic drift        | Outstanding, waiting on evidence                                         |
| 10. Malformed tool arguments         | Explaining done; repair outstanding, waiting on evidence                 |

## How To Read The Paths

Tyto paths are relative to the repo root. A path starting with pi-mono, opencode, aider, cline or vault-operator is relative to a shallow clone of that repo, taken on 2026-12-09: badlogic/pi-mono, anomalyco/opencode, Aider-AI/aider, cline/cline and pssah4/vault-operator. Claims about Tyto were checked against its source on the same day.

## Effort

S is a change inside one package. M crosses packages, or changes the prompt and so needs an eval run. L is a new subsystem.
