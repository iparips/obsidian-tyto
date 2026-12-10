---
created: 2026-12-09
updated: 2026-12-10
---

# Harness Review

Tyto compared with five open source agent harnesses: Pi, OpenCode, Aider, Cline and Vault Operator. It ranks ten ideas worth taking and records the ones rejected. Nothing here is decided: each idea that goes ahead gets its own spec.

Tyto's loop control, skill gating and instruction fencing are ahead of the field. Its gaps are in what surrounds the loop: anchor failures that say little, no retry of a failed request, and no undo for a write that bypasses the editor.

Each idea carries a status line. Ideas 1 and 2 are done, idea 4 is partly done, and idea 7 turned out to hold already.

- [2-feature-matrix.md](2-feature-matrix.md) - the ten areas compared, Tyto beside each harness
- [3-ideas-1-to-5.md](3-ideas-1-to-5.md) - the five ideas ranked highest, each with its source, fit, sketch and effort
- [4-ideas-6-to-10.md](4-ideas-6-to-10.md) - the next five, in the same shape
- [5-ideas-rejected.md](5-ideas-rejected.md) - what was left out and why, and what was deferred
- [6-where-tyto-is-stronger.md](6-where-tyto-is-stronger.md) - Tyto's design choices that beat the alternatives

## How To Read The Paths

Tyto paths are relative to the repo root. A path starting with pi-mono, opencode, aider, cline or vault-operator is relative to a shallow clone of that repo, taken on 2026-12-09: badlogic/pi-mono, anomalyco/opencode, Aider-AI/aider, cline/cline and pssah4/vault-operator. Claims about Tyto were checked against its source on the same day.

## Effort

S is a change inside one package. M crosses packages, or changes the prompt and so needs an eval run. L is a new subsystem.
