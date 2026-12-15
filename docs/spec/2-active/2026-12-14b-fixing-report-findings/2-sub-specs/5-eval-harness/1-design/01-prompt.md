---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Design For Sub-spec 5, the eval harness

Hands the design of sub-spec 5, the eval harness to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design sub-spec 5, the eval harness of the spec in docs/spec/2-active/2026-12-14b-fixing-report-findings. This is design only: write no production or test code, and change nothing under src, scripts or the config files.

Read up front, from the parent folder docs/spec/2-active/2026-12-14b-fixing-report-findings: index.md, 1-requirements/2-requirements.md, 1-requirements/4-decisions.md and 1-requirements/3-acceptance-criteria.md. Then this sub-spec's 2-sub-specs/5-eval-harness/index.md. Every decision in the parent's 1-requirements/4-decisions.md is resolved and is implemented, not reopened: D1 to D17.

Sub-spec 5 fixes src/testUtils/evals, the eval harness and its own tests: 37 test files with findings. Its entry files are declared to fallow by sub-spec 1 (D15). It waits on sub-spec 3 for one file: the clone in summary-markdown.ts goes once streamMedians is exposed.

Load the sdd skill and run its Write Design workflow, which ends with the design review and writing 2-sub-specs/5-eval-harness/2-build/prompt.md. Load code-generation, with its TypeScript reference, and code-unit-tests before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the subsystem doc for each package you touch.

Every fix is a refactor, so design-format.md's Behaviour change table, Behaviour sequence diagram and Logging section have no content here: drop them. In their place give each reshaped file a Today | New structure table: classes, methods and files before and after. A fix you doubt makes the code easier to read goes in your 1-design/11-decisions.md for the user's review, not into the build order.

Plan unit tests against the existing tests beside each file. A refactor mostly moves tests with their subject; new tests are for coverage findings and for classes a split creates.

Verify before trusting, as read on 2026-12-14:
- vite.evals.config.mts names node-window.ts as a setup file and reaches suite.eval.ts through the glob src/testUtils/evals/**/*.eval.ts.
- The clone pairs: summary-markdown.ts 43 to 50 with report-page.ts 37 to 44, and summary-markdown.ts 59 to 67 with transcript-metadata.ts 61 to 70.
- The evals run only through the Evals workflow in GitHub Actions; never locally.

The decision with teeth is the order of the build: everything except summary-markdown.ts's source clone can land before sub-spec 3, so say which commit waits on it. The test files over 240 lines and the harness's long functions are secondary.

Five sessions design sub-specs of this spec at the same time, in this one checkout, so:
- Write only inside docs/spec/2-active/2026-12-14b-fixing-report-findings/2-sub-specs/5-eval-harness/. Put this sub-spec's design decisions in its own 1-design/11-decisions.md, under a Design section, and its review notes in its own 1-design/12-review.md. Do not edit the parent's root files; if one is wrong or needs a design-stage change, say so in your report and in your 1-design/12-review.md.
- Do not run bun run report, bun run verify or the evals: a report run deletes reports/ under the others. Work from reports/priorities.md as it stands, generated on 2026-12-14. bun run test is fine.
- At handover, commit this sub-folder alone: git add docs/spec/2-active/2026-12-14b-fixing-report-findings/2-sub-specs/5-eval-harness and git commit with that path as the pathspec, so no other session's files are swept in. Then stop. Do not start the build session: the user creates a git worktree for each build first.

If the spec is wrong, fix it in this sub-spec's files and report it, rather than designing around it.
```
