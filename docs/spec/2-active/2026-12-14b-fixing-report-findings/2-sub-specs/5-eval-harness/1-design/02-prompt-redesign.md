---
created: 2026-12-15
updated: 2026-12-15
---

# Prompt: Redesign Sub-spec 5 For A Harness Measured As Source

Hands the redesign of sub-spec 5 to a fresh session, once 2026-12-15-report-scope-and-severity is built. Paste the block, or start it with new-agent-tab.

```text
Redesign sub-spec 5, the eval harness, of the spec in docs/spec/2-active/2026-12-14b-fixing-report-findings. This is design only: write no production or test code, and change nothing under src, scripts or the config files.

Why: 2026-12-15-report-scope-and-severity reclassifies the eval harness as source. Every file under src/testUtils/evals, except tests folders and *.eval.ts files, now gets coverage, CRAP from measured coverage, and the source ESLint limits: 120 lines a file, 20 a function, describe callbacks included. The current design was written against the 240-line test limit, so its findings ledger, fixes and build order are out of date. Its D4 and D5 record this.

Check first, and stop if it fails: 2026-12-15-report-scope-and-severity is built and on main. Its Tyto test-globs module exists, vite.config.mts's coverage exclude no longer drops src/testUtils/evals, and eslint.report.config.mjs lints harness files under the source block.

Read up front: the parent's index.md, 1-requirements/2-requirements.md, 1-requirements/4-decisions.md and 1-requirements/3-acceptance-criteria.md, then 2026-12-15-report-scope-and-severity's 2-requirements.md and 3-decisions.md. Then this sub-spec's index.md, 1-design/11-decisions.md and 1-design/. The parent's D1 to D17 and the report spec's D1 to D5 are resolved and implemented, not reopened. This sub-spec's D5-1 to D5-7 are still the user's: keep each one that still applies, and drop or reword any the new limits make moot.

Run bun run report once, before designing, to regenerate reports/priorities.md with the harness ranked as source. Check no other session in this checkout is reading reports/ first, since the run deletes it. Do not run bun run verify or the evals.

Load the sdd skill and run its Write Design workflow, which ends with the design review and rewriting 2-build/prompt.md. Load code-generation, with its TypeScript reference, and code-unit-tests before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the subsystem doc for each package you touch.

Revise the existing design in place rather than starting over: 1-design/07-findings-ledger.md is rebuilt from the new priorities.md, and the rest of 1-design/, 1-design/09-unit-tests.md and 1-design/10-tasks.md follow it. Keep the Today | New structure tables and the rule that every fix is a refactor: no assertion changes, and the Evals workflow's cases run as before.

New in scope, and the decision with teeth: coverage gaps. A harness file under 80% line coverage, or with functions no test runs, now carries findings. Say for each whether a new unit test closes it or the code is reached only by the evals in CI, and take the second case to this sub-spec's 1-design/11-decisions.md for the user rather than writing tests that only chase the number.

Plan unit tests against the existing tests beside each file. New tests are for coverage findings and for classes a split creates.

Other sessions may design or build sibling sub-specs, so:
- Write only inside 2-sub-specs/5-eval-harness/. Note anything the parent's root files or sub-spec 6 now get wrong in your 1-design/12-review.md, such as the parent's file counts or the gate's suppressions; do not edit them.
- At handover, commit this sub-folder alone, with its path as the git commit pathspec. Then stop: the user creates a worktree before the build.

If the spec is wrong, fix it in this sub-spec's files and report it, rather than designing around it.
```
