---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Build Sub-spec 2, Engine

Hands this sub-spec's build to a fresh session in its own git worktree. Paste the block, or start it with new-agent-tab.

```text
Build sub-spec 2 of docs/spec/2-active/2026-12-14b-fixing-report-findings: the refactor of src/engine and its test helpers specified in its 2-engine folder.

Read up front: the parent's 2-requirements.md In Scope, then this sub-spec's 1-index.md, 3-decisions.md, design/1-index.md, unit-tests/1-index.md and 7-tasks.md. E1 to E10 are settled: E3 to E5 by their recommendations, the rest by the user. Read each file before the commits that need it: unit-tests/4-test-helpers.md before 1, design/5-layout.md before 3, design/4-tools-and-binding-files.md and unit-tests/6-changed-methods.md before 4, design/6-interfaces-publisher-and-model.md before 7, design/2-constructors.md and design/3-turn-files.md before 12, design/7-interfaces-turn-opening.md and unit-tests/2-new-turn-classes.md before 13, design/8-interfaces-dispatcher-parts.md and unit-tests/3-new-dispatcher-classes.md before 14, unit-tests/5-test-files.md before 18, design/5-layout.md again before 19, and design/9-suppressions.md before the report.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md and 4-the-turn.md, and the code-generation and code-unit-tests skills. Load both skills before editing code.

Verify before trusting:
- Sub-spec 1 has landed: eslint.report.config.mjs's test block sets max-lines to 240, and the fallow config runs type-aware. If not, stop and say so.
- reports/priorities.md in this worktree still lists the engine findings the design names. Run bun run report first; a finding the design misses, or one already gone, is a spec defect to fix in this folder.
- TurnRunnerFactory still takes 15 parameters, src/wiring/engine-factory.ts holds its only production construction, and 17 engine test files build a HarnessToolsService.
- Before commit 7: whether sub-specs 3 and 5 have already changed session-progress.ts, panel-recorder.ts or their tests. Build the interface against what main holds.
- Commit 20 only: sub-spec 4's MarkdownViews.findShowing is on main. If not, leave it out and say so.

The check the suite cannot make: once commit 14 is in, ./install into a test vault and run three turns, one editing a note, one answering from a search, one loading a skill. Confirm the panel shows each progress line, the spend and any retarget as it does on main. That is the publisher interface reaching SessionProgress end to end. Never run the evals locally.

If the spec is wrong, fix it in this sub-spec's files and say so in your report, rather than building around it. Do not edit the parent's root files: report what they need instead.

Commits follow CLAUDE.md's Branching section; each numbered row is one green commit. Never push. Once the last commit is green, run the code-review skill's Self-Review and report its findings before stopping.
```
