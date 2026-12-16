---
created: 2026-12-15
updated: 2026-12-15
---

# Prompt: Build Code Health Report Library

Hands the build to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Build the spec in docs/spec/2-active/2026-12-15b-code-health-report-library: scripts/report.mjs and scripts/report-page become the workspace package scripts/code-health-report, which Tyto runs through bun run report.

Read up front: index.md, 1-requirements/1-requirements.md, 2-design/02-design.md, 03-package.md, 06-interfaces.md, 09-tasks.md, 2-design/decisions/1-index.md and the three decision files it links, and 2-design/10-review.md. Read the rest before the commit that needs it: 04-config.md and unit-tests/2-config.md for commit 2; unit-tests/5-report-page.md's PageHtml section for commit 3; 05-runner-and-page.md, unit-tests/3-runner.md and 7-doctor.md for commit 4; unit-tests/5-report-page.md and 6-page.md for commit 5; unit-tests/4-ranking.md for commit 6; 07-readme.md and 08-tyto-doc.md for commit 7.

Conventions: CLAUDE.md, and the code-generation skill with its TypeScript reference and code-unit-tests, loaded before writing code. The report is plain .mjs; scripts/report-page/tests shows its test shape.

Verify before trusting, as read on 2026-12-15:
- bun install after adding workspaces and bunfig.toml leaves node_modules flat, with no node_modules/.bun store. If it relays the tree, stop: D8 rests on it.
- git mv keeps scripts/report.mjs's executable bit, and the bin runs under `bun <path>` with its spawned tools under Node. Never use bun --bun (10-review.md, Des-1).
- bun run lint stays clean after commit 1: the obsidianmd exemption for **/scripts/** is what keeps the moved files quiet.
- Every file:line in 09-tasks.md, which was read before the move.

Commit per 09-tasks.md, each commit leaving bun run test, lint and typecheck green. Run bun run verify only at the end, and commit its whitespace changes on their own, per CLAUDE.md.

After the last commit, run the acceptance criteria in 1-requirements/2-acceptance-criteria.md, starting with Tyto's page against a reports/ kept aside from before commit 1. The judgement is whether every figure and rank matches; bun run report deletes reports/, so first check no other session is reading it.

If the spec is wrong, fix it in this folder and say so, rather than building around it.

Once the last commit is green, run the code-review skill's Self-Review workflow and report its findings before stopping.
```
