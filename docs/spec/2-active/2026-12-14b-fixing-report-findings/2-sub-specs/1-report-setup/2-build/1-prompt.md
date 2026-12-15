---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Build Sub-spec 1, Report Setup And Shared Test Helpers

Hands the build of sub-spec 1 to a fresh session, in the git worktree the user makes for it. Paste the block, or start it with new-agent-tab.

```text
Build sub-spec 1, report setup and shared test helpers, specified in docs/spec/2-active/2026-12-14b-fixing-report-findings/2-sub-specs/1-report-setup. It runs first and alone: sub-specs 2 to 5 rank against the report it leaves.

Read up front: the parent's 1-requirements/2-requirements.md In Scope section, then this sub-spec's index.md, 1-design/09-decisions.md, 1-design/02-design.md and 1-design/08-tasks.md. Read 1-design/03-report-config.md before tasks 1 to 3, 1-design/04-test-helpers.md before tasks 4 to 9, 1-design/05-obsidian-mock.md before task 10, and 1-design/07-unit-tests.md before task 6. D1.1 to D1.4 are resolved.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation and code-unit-tests skills.

Verify before trusting:
- Task 3 is unverified: whether fallow-type-aware 3.57.0 clears any union-variant finding, and whether bun nests its typescript 7.0.2 rather than hoisting it. Installing it may need the user's approval. Settle both by the rule in 1-design/09-decisions.md's assumptions and record the outcome there.
- Each fake member D14 suppresses still has a production caller; re-grep before adding the comment.

End to end: task 11's bun run report is the check the unit suite cannot make. Compare reports/priorities.md against the table in 1-design/02-design.md.

If the spec is wrong, fix it in this sub-spec's files and say so, rather than building around it.

Once the last commit is green, run the code-review skill's Self-Review, record its findings in 1-design/10-review.md, and report them before stopping.
```
