# Self-review: Refusing A Missing Argument

Verdict: ready to push. Two minor findings, neither changes behaviour.

## Findings

### 1. The checker carries a guard no offered call can reach

- Where: src/engine/argument-checking/required-arguments-checker.ts:25
- Problem: findProblems returns [] when TOOL_SCHEMAS has no entry for the name. The offered names come from TOOL_SCHEMAS, so findRefusalReason never passes it such a name. The guard exists only to narrow the type.
- Fix: leave it, since a non-null assertion would throw on the same impossible input. Recorded so a reader does not hunt for the case.

### 2. An existing test was renamed as well as re-expected

- Where: src/engine/tests/edit-engine.test.ts:344
- Problem: the plan asked only for the expected text to change. The old name, "sends invalid-arguments as tool result", described a result the test no longer gets.
- Fix: keep the rename; the alternative is a name that lies. Revert it if the plan's wording is meant literally.

## Checks

| Check             | Result                                                                                                                                                            |
|-------------------|-------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| Design delta      | Matches 5-design and 5-design-interfaces: placement after the name check, TOOL_SCHEMAS read by name, offered names only, reason wording, parseArgs, folder row |
| Unrequested edits | Finding 2. The endings test's "Search on" comment moved to the call site with the lifted builder. Everything else is required                                    |
| New branch tests  | Every new branch has a test. See 9-test-coverage.md                                                                                                               |
| Leftovers         | None: no TODOs, logging, local paths or story numbers                                                                                                             |

## Spec Changes Made During The Build

- 6-unit-tests.md: dropped the checker's applicable_skills case, which sent the same call as the "grep_notes with a pattern" case. The dispatcher's skill gate case covers it.
- 6-unit-tests.md: merged the Refused and no-Grepped step cases into one assertion on the whole step list.
- 6-unit-tests.md: the stuck case sends the incomplete grep twice, then a reply. Sent forever, the repeated lookup refusal also ends the turn stuck, so the test passed without the check.
- 6-unit-tests.md: added a case for an object sent where a string is required, the one describeType branch nothing reached.

## Pre-existing

- tool-dispatcher.ts is 359 lines against a 120-line limit. The design leaves the split as its own work.
- NoteOperationParser (Engine) still refuses an edit with non-string anchor_text or replacement. The checker now refuses those calls first, so that branch is unreachable for an offered edit tool. The requirements keep it.
