---
created: 2026-12-15
updated: 2026-12-15
---

# Design: Wiring, Main And The Gate

Clears the last findings in src, wiring's and main.ts's, lands every suppression sub-specs 1 to 5 handed on, then makes every report rule fail lint, verify and CI. Every fix is a refactor or a new test: no assertion changes its claim.

- [03-gate.md](03-gate.md) - how the rules move into eslint.config.mjs, which fallow checks and coverage gate join verify and CI, and the commit that promotes each rule
- [04-suppressions.md](04-suppressions.md) - every suppression, checked against the 2026-12-15 report, by the commit that lands it
- [05-wiring.md](05-wiring.md) - each reshaped wiring file, today and new
- [interfaces/1-index.md](interfaces/1-index.md) - the signatures of every type the build adds or changes
- [06-main.md](06-main.md) - main.ts, its coverage, and the Plugin mock that reaches it
- [07-test-fixes.md](07-test-fixes.md) - the four wiring test files over their limits, and what moves where
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, method by method
- [08-tasks.md](08-tasks.md) - the build order, W1 to F2
- [09-docs.md](09-docs.md) - the replacement text for every doc the build makes stale
- [decisions/1-index.md](decisions/1-index.md) - D6.1 to D6.8: the gate's shape, the coverage measure, one suppression, main.ts's tests, and where the gate meets the report package

## Where The Report Stands

Read from bun run report in this worktree on 2026-12-15, at eb8d284, with sub-specs 1 to 5 merged into main. Read again at 594e810, after the report moved into the scripts/code-health-report package: the same files, 122 ESLint findings and 46 coverage findings.

| Group                                  | Source files | Test files | Goes to                                    |
| -------------------------------------- | ------------ | ---------- | ------------------------------------------ |
| src/wiring and src/main.ts             | 4            | 4          | 05-wiring.md, 06-main.md, 07-test-fixes.md |
| Sites a sibling sub-spec chose to keep | 44           | 15         | 04-suppressions.md                         |
| .tsx components under D3.8's 60 lines  | 6            | 0          | the .tsx block in 03-gate.md               |
| Left by a sibling, unlisted            | 1            | 1          | TurnResult (E2) and aChoiceEntry, below    |

The six components are CopyButton, EntryChoice, PanelHeader, InputRow, HistoryTurn and EntryProgress. Each passes 20 lines and none passes 60, so the limit sub-spec 3 chose and handed on clears them. HistoryEntry's length clears the same way; its complexity is a suppression.

Coverage findings: 46, all in the four wiring and main files. Complexity, duplication and security: none. Unused: one.

## Two Findings No Suppressions File Lists

- src/engine/turn/ending/turn-result.ts line 8: the naming rule forbids a type ending Result. Sub-spec 2's E2 sent the rename to TurnEnding here, and its review asked for a line in this sub-spec's index, which was never added. Its scope is now in [index.md](../index.md). 26 files outside docs/spec name it, 4-the-turn.md line 10 among them.
- src/testUtils/panel-entries.ts line 28: aChoiceEntry is exported and read only inside its own file, at line 56. Sub-spec 3's build review removed its last outside use. The export goes, as the parent's assumptions say for a type used only within its file.

## How A Fix Is Judged

The parent's 1-requirements/2-requirements.md sets the test, and each row in 05-wiring.md and 06-main.md names which part it meets: find, change or reach. A fix that only moves lines is a suppression proposed in [decisions/1-index.md](decisions/1-index.md); D6.4 is the one case.

The wiring fixes share one move. Three methods take the same values every time, so the values become one: what a session starts from (SessionStartingPoint), what the plugin side lends a panel (PanelHost), the two repositories an engine records into (SessionRepositories). Two classes split off along disjoint collaborators: the tools that need only the plugin scope (HarnessToolsFactory), and the channels a session publishes and parks on (SessionChannels).

## The Gate In One Paragraph

The report rules move into eslint.config.mjs as errors one rule family a commit, each with every suppression for that family, and eslint.report.config.mjs retires once the main config holds them all: report.config.mjs then names no ESLint config, and the report lints with the one lint finds (D6.1, D6.7). Coverage fails verify through a CoverageGate the report package exports, which reads coverage-final.json with the report's own CoverageGaps, so the gate and the report agree on every file (D6.2, D6.6, D6.8). fallow's dead-code, health, dupes and security checks join verify and CI at the report's thresholds (D6.3). [03-gate.md](03-gate.md) has the detail.

## Out Of Scope

- Findings outside src: scripts, root configs, package.json and version-bump.mjs, per D17. The fallow config already limits findings to src.
- fallow's 40 private-type-leak warnings and the offered-tools.ts import cycle. Neither is a report finding, and neither fails fallow at its default severity.
- The two rules 7-the-panel.md lists as sitting in wiring, markdown only and the newest engine follows. They move with their class, not out of wiring.
- The sibling sub-specs' decision files. D5-1 to D5-7 still read [open]; under the decisions format an unanswered one takes its recommendation, so their keep rows apply as taken by default.

## References

- reports/priorities.md and reports/eslint/report.json, generated 2026-12-15 in this worktree: 55 source and 20 test files, 122 ESLint findings
- eslint.report.config.mjs:1-73 - RULES, LANGUAGE and the two blocks that move
- eslint.config.mjs:80-93 - the .tsx onChange block the loop selectors merge into
- report.config.mjs:1-9 - testFiles, eslintConfig naming the report config, and eslintRuleWeights
- scripts/code-health-report/runner/report-steps.mjs:112-123 - buildEslint, which passes eslintConfig with --config unless it is null
- scripts/code-health-report/report-page/coverage-gaps.mjs:1-35 and coverage-summary.mjs:5-37 - the coverage findings the gate reuses
- scripts/code-health-report/package.json:1-43 - a bin and a files list, no exports field
- vite.config.mts:20-26 - coverage with no reportsDirectory, so a bare run writes coverage/
- .fallowrc.jsonc:1-21 - entries, ignoreFindings over src, type-aware mode
- .github/workflows/build.yml:59-66 - the Typecheck, Test and Lint steps
- package.json:6-23 - the workspace, verify, lint, test and the report script
- docs/developer/architecture/7-the-panel.md:115-143 - What Builds A Panel, which gains the new classes
