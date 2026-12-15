---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Build Sub-spec 2, Engine

Hands this sub-spec's build to a fresh session in its own git worktree. Paste the block, or start it with new-agent-tab.

```text
Build sub-spec 2 of docs/spec/2-active/2026-12-14b-fixing-report-findings: the refactor of src/engine and its test helpers specified in its 2-engine folder.

Read up front: the parent's 1-requirements/2-requirements.md In Scope, then this sub-spec's index.md, 1-design/09-decisions.md, 1-design/02-design.md, 1-design/unit-tests/1-index.md and 1-design/08-tasks.md. E1 to E10 are settled: E3 to E5 by their recommendations, the rest by the user. Read each file before the commits that need it: 1-design/unit-tests/4-test-helpers.md before 1, 1-design/06-layout.md before 3, 1-design/05-tools-and-binding-files.md and 1-design/unit-tests/6-changed-methods.md before 4, 1-design/interfaces/1-publisher-and-model.md before 7, 1-design/03-constructors.md and 1-design/04-turn-files.md before 12, 1-design/interfaces/2-turn-opening.md and 1-design/unit-tests/2-new-turn-classes.md before 13, 1-design/interfaces/3-dispatcher-parts.md and 1-design/unit-tests/3-new-dispatcher-classes.md before 14, 1-design/unit-tests/5-test-files.md before 18, 1-design/06-layout.md again before 19, and 1-design/07-suppressions.md before the report.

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
