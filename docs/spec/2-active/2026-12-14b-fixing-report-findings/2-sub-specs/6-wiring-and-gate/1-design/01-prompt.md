---
created: 2026-12-15
updated: 2026-12-15
---

# Prompt: Design For Sub-spec 6, Wiring, Main And The Gate

Hands the design of sub-spec 6 to a fresh session in the worktree at ../obsidian-tyto-worktrees/sub-spec-6-wiring-and-gate, on branch sub-spec-6-wiring-and-gate. Paste the block, or start it with new-agent-tab.

```text
Design sub-spec 6, wiring, main and the gate, of the spec in docs/spec/2-active/2026-12-14b-fixing-report-findings. This is design only: write no production or test code, and change nothing under src, scripts, .github or the config files.

You are in a git worktree on branch sub-spec-6-wiring-and-gate. Work only here.

Read up front, from the parent folder: index.md, 1-requirements/2-requirements.md, 1-requirements/4-decisions.md and 1-requirements/3-acceptance-criteria.md. Then this sub-spec's 2-sub-specs/6-wiring-and-gate/index.md. Every decision in the parent's 1-requirements/4-decisions.md is resolved and is implemented, not reopened: D1 to D17.

Sub-spec 6 fixes src/wiring and src/main.ts, lands every ESLint suppression sub-specs 1 to 5 listed in their suppressions files, then promotes every report rule into eslint.config.mjs as an error and puts fallow's checks into verify and CI, so no finding can return.

Load the sdd skill and run its Write Design workflow, which ends with the design review and writing this sub-spec's build prompt. Load code-generation, with its TypeScript reference, and code-unit-tests before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the subsystem doc for each package you touch. Model the folder on a sibling sub-spec, such as 2-sub-specs/5-eval-harness/1-design.

Every fix is a refactor, so design-format.md's Behaviour change table, Behaviour sequence diagram and Logging section have no content here: drop them. In their place give each reshaped file a Today | New structure table. A fix you doubt makes the code easier to read goes in this sub-spec's decisions file for the user's review, not into the build order.

Verify before trusting, as read on 2026-12-15:
- Sub-specs 1 to 5 are built and merged to main; check with git log, and that their findings are gone from a fresh report.
- reports/ is gitignored, so this worktree has none. You are the only session on this spec now: run bun run report here first and design against that report, not the main checkout's.
- Each suppressions file sits at 2-sub-specs/<n>/1-design/<nn>-suppressions.md for n = 1 to 5. Check each listed line still exists where it says, since the builds moved code.
- eslint.report.config.mjs holds the report-only rules; eslint.config.mjs is what bun run lint runs. fallow is pinned in package.json but not in verify or .github/workflows/build.yml.

The decision with teeth is the gate's shape: how the report rules move from eslint.report.config.mjs into eslint.config.mjs (merge, import, or retire the report config), which fallow checks join verify and CI and with what thresholds, and the order of commits so lint stays green at every one. Say which commit promotes which rule, and that every suppression lands in the same commit as its rule.

Secondary: the wiring and main.ts findings themselves, and the test files over their limits.

Plan unit tests against the tests in src/wiring/tests. A refactor mostly moves tests with their subject; new tests are for coverage findings and for classes a split creates.

bun run test, bun run report and bun run verify are fine here. Do not run the evals; they run only in GitHub Actions.

At handover, commit the sub-spec folder alone and stop. Do not start the build session.

If the spec is wrong, fix it in this sub-spec's files and report it, rather than designing around it.
```
