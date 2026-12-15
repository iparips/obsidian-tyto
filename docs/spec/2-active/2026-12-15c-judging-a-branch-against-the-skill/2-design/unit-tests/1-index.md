---
created: 2026-12-15
updated: 2026-12-16
---

# Unit Tests: Judging A Branch Against The Skill

The plan per production method this design adds or changes, against the test files as they sit after the library's build, under scripts/code-health-report.

- [2-arguments-and-change-set.md](2-arguments-and-change-set.md) - RunArguments and ChangeSet, in runner/tests
- [3-config-and-setup.md](3-config-and-setup.md) - ReportConfig, StepOutcomes, ToolPaths, SetupFacts and ReportDoctor, in runner/tests
- [4-rubric-and-prompt.md](4-rubric-and-prompt.md) - Rubric and JudgePrompt, in judge/tests
- [5-caller-and-screen.md](5-caller-and-screen.md) - ClaudeCaller's pure methods, ClaudeCallOutcomes and JudgeFindings, in judge/tests
- [6-branch-judge.md](6-branch-judge.md) - BranchJudge with a fake caller, in judge/tests
- [7-report-page.md](7-report-page.md) - ScopeFiles, FileFindings, ReportInputs and PageData, in report-page/tests
- [8-priorities-and-page.md](8-priorities-and-page.md) - PrioritiesMarkdown, Toolbar and DetailsPane

## Shape

- No unit test runs claude. BranchJudge takes callerFactoryFn, and its tests pass a factory returning a fake whose ask resolves a ClaudeCallOutcomes value per path. ClaudeCaller's tests cover ClaudeCaller.buildArgs and ClaudeStreamJson.read, which are pure; ask, the one method that spawns, stays untested, as runProcess is.
- ChangeSet's tests run real git in a temporary folder: git init, then commits with user.name and user.email passed by -c, as the library's ChangeCounts tests do. The folder is realpathSync(mkdtempSync(...)), for the macOS link the library's ToolPaths tests note.
- Temporary folders hold every file a test writes. Nothing writes inside the repo.
- report-fixtures.mjs gains two builders, `aJudgeFindings` and `aChangeSet`, shaped as findings.json and ChangeSet.read's value; tests build inputs through them or inline. No new fake beyond the caller.
- vite.config.mts's include, `'scripts/**/tests/*.test.mjs'`, already picks up judge/tests.
- The bin and ReportPageWriter stay untested, as the library leaves them; ReportPageWriter.write only passes changeSet on. What it decides sits in RunArguments, ChangeSet and BranchJudge.
