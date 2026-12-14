---
created: 2026-12-14
updated: 2026-12-14
---

# Today | New: Engine Root And Turn

One table per file with findings, in report order within each folder. The last column is the genuine-improvement test the fix passes, or the decision that suppresses it. Paths are under src/engine. Folder moves are in [5-layout.md](5-layout.md) and do not repeat here.

## turn/turn-runner-factory.ts

| Concern                                 | Today                                                   | New                                                   | Test     |
| --------------------------------------- | ------------------------------------------------------- | ----------------------------------------------------- | -------- |
| Constructor                             | 15 params, 23 lines                                     | 14: modelCaller for modelProvider, nowMsFn gone       | E3       |
| buildNoteChoice, buildUserQuestion      | Named without Fn; defaults at lines 45, 50 untested     | buildNoteChoiceFn, buildUserQuestionFn; no defaults   | find, E7 |
| build, 22 lines                         | Resolves, lists skills, reads format, builds repository | `turnOpener.open(turnNumber)`, then the loop's parts  | test     |
| readDailyNoteFormat, two session fields | Here                                                    | TurnOpener                                            | test     |
| buildTurn, 31 lines                     | Builds ModelService and ToolCallExecutor inline         | Takes them from modelServiceFor and executorFor       | find     |
| dispatcherFor                           | Returns the dispatcher                                  | executorFor: returns the ToolCallExecutor wrapping it | find     |
| File, 141 lines                         |                                                         | About 105                                             |          |

modelServiceFor and executorFor join askersFor as the family that builds one turn-scoped collaborator each; the executor is the dispatcher's only reader.

## turn/conversation-turn-runner.ts

| Concern          | Today                                 | New                                                     | Test   |
| ---------------- | ------------------------------------- | ------------------------------------------------------- | ------ |
| run's while loop | Loop with a return inside; depth 2    | `runUntilEnded(spend)`: recursive, returns an EndedTurn | change |
| Ending recorded  | Two calls to recordEndingAndGetResult | One, in run, on what runUntilEnded returns              | change |
| Constructor      | 8 params                              | Unchanged                                               | E3     |
| Publisher calls  | spentFn, runningLowFn                 | publishSpend, publishRunningLow                         | E1     |

runUntilEnded checks exhaustion first, so the order of checks matches the while: a step only while unspent, the summary request after.

## turn/tool-call-executor.ts

| Concern                    | Today                                | New                                                             | Test |
| -------------------------- | ------------------------------------ | --------------------------------------------------------------- | ---- |
| executeToolCalls, 22 lines | The three guards and the run, inline | Loop body is one call to `runOrRefuse`                          | find |
| for-of                     | Flagged                              | Kept, suppressed: each call finishes before the next is guarded | E6   |
| max-depth                  | The if/else chain inside the loop    | Inside runOrRefuse, at depth 1                                  | find |

runOrRefuse(call, targetAtStepStart, editApplied, refusals) holds the guard order in one place: moved target, then second edit, then repeated lookup, then run.

## turn/model-service.ts

| Concern                            | Today                                              | New                                    | Test   |
| ---------------------------------- | -------------------------------------------------- | -------------------------------------- | ------ |
| Constructor                        | 9 params                                           | 5 (E3)                                 | find   |
| requestForModel, targetNoteDetails | Here                                               | ModelRequestFactory.build              | find   |
| Tool schemas in ask                | `harness.getToolCallSchemas(repo.definesSkills())` | `modelRequestFactory.getToolSchemas()` | change |
| Timing and announcing the call     | 9 lines in ask, plus recordCallEnded               | ModelCaller.call                       | change |
| Default nowMsFn, line 38           | Untested                                           | Gone; ModelCaller holds the clock      |        |

ask keeps: abridge the history, build the request and parts, record the call, call. askModel, askModelWithToolsOff, correctAnswer and getHistoryLength are unchanged.

## turn/current-turn-repository.ts

| Concern            | Today                               | New                                                                    | Test     |
| ------------------ | ----------------------------------- | ---------------------------------------------------------------------- | -------- |
| Constructor        | 8 params                            | 6: `resolution: OpenableResolution` replaces two; counter built inside | find, E3 |
| notesOpenedCounter | Parameter, always `new` at the call | `readonly notesOpenedCounter = new NotesOpenedCounter()`               | find     |

## turn/turn-cancellation-controller.ts

| Concern                    | Today     | New                 | Test |
| -------------------------- | --------- | ------------------- | ---- |
| Promise executor parameter | `resolve` | `resolveFn`, per D7 | find |

## turn/ending/turn-result.ts

| Concern | Today      | New                                                         | Test |
| ------- | ---------- | ----------------------------------------------------------- | ---- |
| Name    | TurnResult | TurnEnding, in turn-ending.ts; here or in sub-spec 6 per E2 | find |

## turn/ending/turn-step-outcome.ts

| Concern                   | Today                     | New                                                                          | Test |
| ------------------------- | ------------------------- | ---------------------------------------------------------------------------- | ---- |
| Three classes in one file | The union and its factory | Kept, suppressed                                                             | E5   |
| TurnContinues export      | Unused outside the file   | Export dropped                                                               | find |
| EndedTurn.turnEnded       | Unused, per fallow        | Called through the union: cleared by type-aware mode, else suppressed per D5 |      |

## turn/ending/search-answer-verdict.ts

| Concern | Today               | New                                                                                                       | Test |
| ------- | ------------------- | --------------------------------------------------------------------------------------------------------- | ---- |
| Name    | SearchAnswerVerdict | ReplyCorrection, in reply-correction.ts: `ReplyCorrection.onReply(...)`, `needsCorrecting()`, `message()` | find |

The runner's local `verdict` becomes `correction`, so `correction.needsCorrecting()` reads as the rule.

## turn/ending/spoken-tool-call.ts

| Concern                        | Today          | New                                                       | Test |
| ------------------------------ | -------------- | --------------------------------------------------------- | ---- |
| objectLength's for and depth 2 | Brace counting | Kept, suppressed: stops at the brace that closes the call | E6   |

## tool-dispatcher.ts

| Concern                 | Today                                         | New                                                | Test       |
| ----------------------- | --------------------------------------------- | -------------------------------------------------- | ---------- |
| File, 253 lines         | Gate, two tools, retargeting and routing      | Routing only, about 115                            | find       |
| The three refuseWhen... | Private methods and five helpers              | ToolCallGate.findCallRefusal and findSkillsRefusal | find, test |
| answer_from_search      | answerFromSearch and two helpers, 4 constants | AnswerFromSearchTool.answer                        | find, test |
| load_skill              | loadSkill                                     | SkillLoadTool.load                                 | find, test |
| Moving the target       | moveSessionTargetNoteTo, moveTargetNote       | TargetNoteMover.moveTo, moveIfOpened               | find, test |
| Constructor             | 11 params                                     | Unchanged; builds the four above in its body (E9)  | E3         |

execute keeps its order: cancelled, call gate, load_skill, ask_user, answer_from_search, skills gate, harness tool, edit.

## turn-progress-publisher.ts

| Concern           | Today                          | New                                       | Test   |
| ----------------- | ------------------------------ | ----------------------------------------- | ------ |
| Shape             | Class, 10 positional callbacks | Interface, 10 publish methods (E1)        | change |
| silent(), line 34 | Static, 5 untested lambdas     | SilentTurnProgressPublisher class, tested | test   |

progress-line.ts and tool-call-outcome.ts change nothing: E4 suppresses their constructors. utterance-queue.ts changes nothing either: its untested catch gets a test in [../unit-tests/2-new-turn-classes.md](../unit-tests/2-new-turn-classes.md).
