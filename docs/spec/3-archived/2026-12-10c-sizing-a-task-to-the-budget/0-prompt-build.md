---
created: 2026-12-10
updated: 2026-12-10
---

# Sizing A Task To The Budget: Build Prompt

Hands the build to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Build the spec in docs/spec/2-active/2026-12-10c-sizing-a-task-to-the-budget: the budget message sizes each task, and a turn that runs out ends on a tools-off summary.

Read up front: 2-requirements.md, decisions/ (D1 to D10, all resolved: do not reopen them), design/1-index.md, then 7-tasks.md for the build order. Read the rest beside the commit that needs it:
- Commit 1: design/4-interfaces.md, Tool Choice.
- Commit 2: design/2-prompt-text.md and unit-tests/2-model.md. The text there is the behaviour: copy it exactly.
- Commits 3 to 5: design/3-exhaustion-step.md, the rest of design/4-interfaces.md, unit-tests/3-engine.md and unit-tests/4-session-and-evals.md.
- Commits 6 and 7: design/5-eval-and-docs.md.
unit-tests/1-index.md lists the existing tests each commit moves.

Load code-generation with its TypeScript reference, and code-unit-tests, before writing code. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, 2-vocabulary.md and 4-the-turn.md.

Verify before trusting, read 2026-12-10:
- 2026-12-10b-package-index-files may have landed since. CLAUDE.md now says code outside a package imports from its index.ts, and lint fails any other path. Import the new symbols the way the tree then requires, and re-check the line numbers in 7-tasks.md.
- Mistral accepts tool_choice none with tools listed, checked live on deepseek-v4-1-flash-1017 and mistral-medium-latest. A model you test on that rejects it is a finding, not a reason to drop the tools.

Commit after each green step of 7-tasks.md. Run bun run test and bunx tsc --noEmit per commit; run bun run verify once at the end and commit its reformatting separately, as CLAUDE.md says.

End to end, which the unit suite cannot judge: run the four checks in 4-acceptance-criteria.md against a real vault, and the eval suite at the default budget. The prompt text is behaviour, so an eval case that now mentions the budget is a failed build, not a flaky case.

Where the spec is wrong about the code, fix the spec and say so. Do not build around it.

Once the last commit is green, run the code-review skill's Self-Review, and report its findings before stopping.
```
