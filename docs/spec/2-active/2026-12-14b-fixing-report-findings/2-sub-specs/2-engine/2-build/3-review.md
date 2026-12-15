---
created: 2026-12-14
updated: 2026-12-15
---

# Build Review: Sub-spec 2, Engine

## Build Review

2026-12-14. Verdict: no findings needing a fix. Ready for a PR once the manual check below has run. Coverage is in [2-build/2-test-coverage.md](2-test-coverage.md).

No findings: every deviation from the design is recorded in the design files and in 1-design/08-tasks.md's As Built.

### Checks

| Check             | Result                                                                                                                                                                                       |
| ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass, with four deviations written back: wiring builds TurnOpener and ToolDispatcherFactory; AskUserTool is a fifth part; commit 17 found nothing to suppress; commit 20 waits on sub-spec 4 |
| Unrequested edits | Pass: SearchToolsService's untested defaults went, since commit 2 left them unrun; three test helpers were extracted only to bring functions under 20 lines                                  |
| New branch tests  | Pass: every new class has its own test file and every new branch is covered; TargetNoteMover.followCommand's rebinding branch is reached through the engine tests                            |
| Leftovers         | Pass: no TODO, debug logging, local path or story number in the diff                                                                                                                         |
| Report            | Pass: bun run report lists only E3 to E6 and E8's suppression sites, TurnResult (E2, sub-spec 6) and note-opener.ts's clone (commit 20)                                                      |

### Open questions

- The manual check after commit 14 has not run: `./install` into a test vault, then a turn that edits a note, one that answers from a search and one that loads a skill, comparing progress lines, spend and retargets with main. It needs a person at Obsidian.

### Pre-existing

- tool-dispatcher.ts: no test reaches an open granted on a note that will not resolve ("not editable yet"), nor an edit published while no note is bound. Both were uncovered on main.
- session-progress.ts: publishRunningLow and the instructions Notice are uncovered. Sub-spec 3 owns the file.

## For The Parent Spec

The build adds three things for the parent:

- The parent's index.md should record sub-spec 2 as built, with commit 20 waiting on sub-spec 4's MarkdownViews.findShowing.
- Sub-spec 6 takes the suppression list in 1-design/07-suppressions.md as it stands; the TurnRunnerFactory row now covers 12 parameters.
- The parent's D16 test-helper note can name the two fixture classes in src/testUtils/engine/.
