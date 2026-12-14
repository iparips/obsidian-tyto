---
created: 2026-12-14
updated: 2026-12-14
---

# Decisions: Sub-spec 2, Engine

The parent's [3-decisions.md](../3-decisions.md) holds D1 to D17, all resolved. These are this sub-spec's, numbered E so the two sets never share a number. Under the parent's In Scope rule (commit 41ae685), a fix is built only where a reader finds a behaviour faster, a likely change touches fewer places, or a test reaches a new branch. Anything else is suppressed with a reason after the user's review: E3 to E6 and E8. E1, E2 and E6 were answered by the user on 2026-12-14; the rest, left unanswered, took their recommendations.

## Design

### Decisions

### E1: Does TurnProgressPublisher become an interface here, reaching into other sub-specs' files? [resolved]

TurnProgressPublisher, the one-way channel a turn narrates through, takes ten callbacks by position. A test listening to one event writes `() => undefined` up to its slot, and two slots share the `(path)` shape, so a swap compiles.

Scenario: a test wants the eighth callback, the spend. With the interface it passes `aProgressPublisher({ publishSpend: ... })`; with the class, seven no-ops and then its own.

The interface edits six files other sub-specs own, listed in [design/5-layout.md](design/5-layout.md): session-progress.ts and its test (sub-spec 3), panel-recorder.ts and its test (sub-spec 5), session-panel-props-builder.ts and engine-factory.test.ts (sub-spec 6).

| Option                              | Cost                                                                        |
| ----------------------------------- | --------------------------------------------------------------------------- |
| Interface, built here, one commit   | Merges against sub-specs 3 and 5 in session-progress and the panel recorder |
| Interface, built by sub-spec 6      | Sub-spec 6 edits 25 engine test sites; engine's test fixes wait for it      |
| Keep the class, suppress max-params | Tests keep counting slots; a new event edits every positional call          |

Blocks commit 7 of [7-tasks.md](7-tasks.md), and the test fixes that use aProgressPublisher.

Recommend the interface, built here as its own commit, with the user merging this sub-spec before sub-specs 3 and 5 reach those files, or telling their builds to take the interface as given. Resolved 2026-12-14: the recommendation.

### E2: Is TurnResult renamed here or by sub-spec 6? [resolved]

The naming rule forbids a type ending Result. TurnResult, what EditEngine.processUtterance returns, becomes TurnEnding, as TurnEndingKind and TurnEndingService already read.

- Here: 7 engine files and 12 outside it, 5 in session and 7 in the evals, which sub-specs 3 and 5 edit concurrently. Each merge fixes imports by hand.
- Sub-spec 6: the same rename once 2 to 5 have merged, with nobody else editing. The finding stays listed until then.

Recommend sub-spec 6. Its index needs a line saying so, which this session may not write; [9-reviews.md](9-reviews.md) records it for the user. Resolved 2026-12-14: the recommendation.

### E3: Are the composition roots and routers suppressed for max-params? [resolved by default]

Seven constructors stay over four parameters after the fixes in [design/2-constructors.md](design/2-constructors.md). Each assembles a turn from session-scoped parts or routes a call to the tool that runs it.

| Class                  | Params | Why no genuine fix clears it                                      |
| ---------------------- | ------ | ----------------------------------------------------------------- |
| TurnRunnerFactory      | 14     | Holds every session-scoped part a turn-scoped class is built from |
| ToolDispatcher         | 11     | Routes each call to one tool; each parameter builds or is a tool  |
| ConversationTurnRunner | 8      | The loop drives seven collaborators and one allowance             |
| HarnessToolsService    | 8      | Routes eight tools, one collaborator each                         |
| CurrentTurnRepository  | 6      | What the turn opened on, each from a different source             |
| ModelService           | 5      | History, cancellation, request, caller and transcript             |
| SearchToolsService     | 5      | Three readers and two inputs read per call                        |

The alternatives are routers nested to reach four, which forward with no concept, or a parts object, which bundles parameters that do not travel together. The parent's rule names both as not a fix.

Recommend suppressing all seven.

### E4: Are value objects built through named factories suppressed for max-params? [resolved by default]

ProgressLine (5), ToolCallOutcome (6, private) and NoteWrite (5, private) are built through named factories that set paired fields together, the skill's own pattern. Bundling NoteWrite's from and to would reach four for one class only.

Recommend suppressing all three.

### E5: Does a union keep its states in one file? [resolved by default]

max-classes-per-file fires on six unions: target-resolution.ts, turn-step-outcome.ts, harness-results.ts, note-read-outcome.ts, skill-declaration-outcome.ts and applicable-skills.ts.

Scenario: a reader opens target-resolution.ts to learn what resolving the target finds. In one file they read the type and its three 15-line states top to bottom; split, they open four files.

Recommend one file per union, suppressed. Sub-spec 4 does the same for outcome.ts and stream-timing.ts.

### E6: Which loops stay loops? [resolved]

| Site                                  | Fix                                                          |
| ------------------------------------- | ------------------------------------------------------------ |
| ConversationTurnRunner.run, a while   | Suppress: steps until the budget is spent or a step ends it  |
| ToolCallExecutor.executeToolCalls     | Suppress: each call finishes before the next is guarded      |
| WorkspaceNoteLocator.loadUntilShowing | Suppress: loads one leaf at a time, stops at the first match |
| SpokenToolCall.objectLength           | Suppress: counts braces, stops at the one closing the call   |

A forEach cannot await in turn, and a reduce over promises hides the early stop. Resolved 2026-12-14: the user chose to suppress all four, since recursion reads worse than the while.

### E7: Is dead code deleted rather than tested? [resolved by default]

TurnRunnerFactory's default askers (lines 45, 50) are never used: wiring and anEngine pass both. ResolutionFailed.instructions (line 75) says in its comment it is never read, and after the design nothing on the failed side calls it. The parent says coverage is fixed by tests, which assumes the code runs.

Recommend deleting both rather than writing tests that reach code no build uses.

### E8: Is a test stub mirroring the provider's five parameters suppressed? [resolved by default]

conversation-turn-runner-endings.test.ts lines 150 and 263 stub ChatProvider.complete with its five parameters to answer by tool choice.

Recommend one helper in the file, answeringByToolChoice, holding the stub once with one suppression: the two are the same rule written twice.

### E9: Does ToolDispatcher build its four new parts itself? [resolved by default]

ToolCallGate, AnswerFromSearchTool, SkillLoadTool and TargetNoteMover are turn-scoped.

| Option                          | Cost                                                             |
| ------------------------------- | ---------------------------------------------------------------- |
| In ToolDispatcher's constructor | It constructs its collaborators; no test can swap one for a fake |
| Injected from TurnRunnerFactory | The dispatcher still takes 10; dispatcherFor grows past 20 lines |

Recommend the dispatcher building them: each is tested directly, and no test fakes one inside a dispatcher.

### E10: Do engine's tests stay in src/engine/tests? [resolved by default]

engine/tests holds tests for every engine folder. The parent's D9 says a tests folder follows its package's layout and is not split on its own; it does not say whether new sub-folders take their tests along.

- Stay: new tests go to src/engine/tests, as every engine test does today. Only tools/tests, already beside tools, moves with tool-catalogue and the harness outcomes.
- Follow: each sub-folder gains a tests/ folder, and about 50 existing tests move.

Recommend staying: 50 moves is a commit of its own, with no finding behind it.

### Assumptions

- Sub-spec 1 has landed: the 240-line test limit, type-aware fallow and the builders.ts clone fix. If not, every engine test file between 120 and 240 lines needs splitting too.
- Type-aware fallow clears the unused members on TargetResolved, NoNoteBound, ResolutionFailed and EndedTurn, all called through their unions. Whatever it leaves gets a fallow-ignore comment after a grep shows the union call, per D5.
- Sub-spec 4 adds MarkdownViews.findShowing to commands' index. NoteOpener.hasEditor switches to it in this build's last commit, which waits on sub-spec 4's. If it is dropped, that commit makes WorkspaceNoteLocator.viewShowing public instead: the same filter, without the editor check opened-note-wait.ts adds.
