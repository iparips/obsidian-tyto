---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Build Sub-spec 5, The Eval Harness

Hands the build of sub-spec 5 to a fresh session, in a worktree the user creates once sub-specs 1 and 3 have merged. Paste the block, or start it with new-agent-tab.

```text
Build sub-spec 5, the eval harness, of the spec in docs/spec/2-active/2026-12-14b-fixing-report-findings: the refactor of src/testUtils/evals in 2-sub-specs/5-eval-harness/.

Read up front: the parent's 1-requirements/2-requirements.md In Scope list, then 2-sub-specs/5-eval-harness/index.md, 1-design/03-design.md, 1-design/10-tasks.md and 1-design/11-decisions.md. Read each design file when the commit naming it in 1-design/10-tasks.md comes up, and 1-design/09-unit-tests.md's heading for a method before touching it. 1-design/07-findings-ledger.md is the checklist for C14.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation and code-unit-tests skills. Load both skills before editing code.

D5-1 to D5-7 are open and non-blocking, on purpose. Build none of their reshapes and add no eslint-disable comment for them: 1-design/08-suppressions.md goes to sub-spec 6. A fallow-ignore comment for getKey or getAnswers may land in C14.

Verify before trusting:
- Sub-spec 1 has merged: eslint.report.config.mjs's test block sets 240 lines over src/testUtils, and a fallow config declares the eval entry files. Stop if not.
- Sub-spec 3 has merged, carrying StreamMedians.describeFigures and the import-line changes to eight harness files its 1-design/10-tasks.md step 1 lists. Take those lines from main; do not make them yourself. If it has not merged, say so before starting: 1-design/10-tasks.md says what then changes.
- run/turn-driver.ts and the harness's imports of engine, session and model files still match: sub-specs 2, 3 and 4 may have moved them since 2026-12-14. Rebase onto what has merged first.
- Whether sub-spec 4 has changed ChatProvider.complete, which both provider wrappers implement.
- eslint.config.mjs still names results/git-state.ts in its Node override before C3 moves it.

bun run report is safe in this worktree; run it for C14. Never run the evals locally. The end-to-end check is the parent's "The evals still run" in 1-requirements/3-acceptance-criteria.md, through the Evals workflow on this branch, which the user starts.

C13 calls sub-spec 3's StreamMedians.describeFigures and lands last. If sub-spec 3 is still unmerged when C14 is green, stop there and say C13 is left.

If the spec is wrong, fix it in 5-eval-harness's files and say so, rather than building around it. Do not edit the parent's root files; note any problem in 1-design/12-review.md.

Once the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
