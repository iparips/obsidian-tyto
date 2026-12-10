# Self-review: forgetting earlier turns, commits 5 to 8

Verdict: ready to push, with two small fixes and two test gaps worth closing first.

## Findings

### 1. An accepted answer with no sources reduces to an empty sources line

- Where: src/model/history/history-turn.ts:124
- Problem: ToolDispatcher accepts answer_from_search with sources: [], so withSources appends "Sources: " with nothing after it.
- Fix: keep the reply alone when the accepted answer's sources list is empty. Fixed in 1b6f04f.

### 2. askModel is 21 lines, one over the limit

- Where: src/engine/turn/model-service.ts, askModel
- Problem: abridging added a line to a method already at 20.
- Fix: move the parts and recordCall lines into a private method that builds and records the request.

### 3. PromptFactory carries no test for the earlier-turns statement

- Where: src/model/prompt/tests/prompt-factory.test.ts
- Problem: unit-tests/6 plans "a request with no earlier turn carries the earlier-turns statement"; commit 4 added only the SystemPrompt tests.
- Fix: add the one PromptFactory test. Fixed in 1b6f04f.

### 4. Two abridger scenarios the plan names have no test

- Where: src/model/history/tests/history-abridger.test.ts
- Problem: "the current turn past the cap is still sent whole" and "two asks within one turn send the same earlier turns" are untested. Both hold by construction today, so a refactor could break them silently.
- Fix: add both tests. Fixed in 1b6f04f.

## Checks

| Check             | Result                                                                                                                                      |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Matches 4-levels and 5-abridging-types. AbridgedText landed with levels 6 and 7, recorded in 7-tasks. Doc text is more precise than 8-docs. |
| Unrequested edits | None found                                                                                                                                  |
| New branch tests  | Every branch covered; gaps in test-coverage/1-index.md                                                                                      |
| Leftovers         | None. Decision ids in comments follow the repo's existing convention.                                                                       |
| Size limits       | transcript-record.ts at 120, history-turn.ts at 118: at the limit, not over. askModel over, finding 2.                                      |

## Open questions

- Dropping a refused batch that carried words could leave two model messages in a row. Resolved by keeping refused calls and cutting each refusal to Refused.
- which-notes-swim turn 4 re-searched in 4 of 5 runs although the reduced turn 1 carried its sources line. The case passed every run; the extra calls cost more than abridging saved in this case.

## Pre-existing

- src/session/transcript holds more than 10 files; transcript-earlier-turns.ts adds one more.
