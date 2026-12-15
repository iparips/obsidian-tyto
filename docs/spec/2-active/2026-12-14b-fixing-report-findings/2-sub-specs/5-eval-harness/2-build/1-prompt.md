---
created: 2026-12-14
updated: 2026-12-15
---

# Prompt: Build Sub-spec 5, The Eval Harness

Hands the build of sub-spec 5 to a fresh session, in a worktree the user creates from main. Paste the block, or start it with new-agent-tab.

```text
Build sub-spec 5, the eval harness, of the spec in docs/spec/2-active/2026-12-14b-fixing-report-findings: the refactor of src/testUtils/evals, measured as source, specified in 2-sub-specs/5-eval-harness/.

Read up front: the parent's 1-requirements/2-requirements.md In Scope list, then 2-sub-specs/5-eval-harness/index.md, 1-design/03-design.md, 1-design/09-tasks.md and 1-design/decisions/1-index.md. Read each design file when the commit naming it in 1-design/09-tasks.md comes up, and the heading for a method in 1-design/unit-tests/ before touching it. 1-design/07-findings-ledger.md is the checklist for C14.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation and code-unit-tests skills. Load both skills before editing code.

D5-1 to D5-9 are open and non-blocking. Any still unanswered in the decisions folder when you reach the commit that needs it takes its recommendation; record it there as taken by default. Build none of D5-1 to D5-7's reshapes and add no eslint-disable comment: 1-design/08-suppressions.md goes to sub-spec 6. D5-8 and D5-9 land in C2.

Verify before trusting, as read on 2026-12-15:
- main carries sub-specs 1 to 4: .fallowrc.jsonc declares the eval entry files, ChatProvider.complete takes four parameters, and test-files.mjs leaves the harness out of TEST_FILES. Stop if not.
- run/turn-driver.ts is still 123 lines as ESLint counts, with buildRun building the engine through EngineFactory with nowFn.
- eslint.config.mjs line 152 still names results/git-state.ts in its Node override before C4 moves it.
- A v8 ignore file comment drops node-window.ts from the coverage findings: run bun run report after C2 and check.

bun run report is safe in the worktree; run it after C2 and for C14. Never run the evals locally. The end-to-end check is the parent's "The evals still run" in 1-requirements/3-acceptance-criteria.md, through the Evals workflow on this branch, which the user starts: C9 changes how every run is driven.

If the spec is wrong, fix it in 5-eval-harness's files and say so, rather than building around it. Do not edit the parent's root files; note any problem in 1-design/10-review.md.

Once the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
