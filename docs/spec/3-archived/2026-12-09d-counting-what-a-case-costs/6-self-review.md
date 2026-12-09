# Self-review: Counting What A Case Costs

Verdict: ready to push; all three findings are fixed.

## Findings

### 1. The suite total does not flag runs with unknown tokens

- Where: src/testUtils/evals/page/spend-markdown.ts:42
- Problem: describeTotal counts only isPartial() runs, and a run with no usage at all is not partial. A suite with one such run beside known ones prints a token sum with no marker, so the total undercounts silently, which D4 exists to prevent.
- Fix: count runs with callsWithoutUsage above zero in the "(N runs partial)" clause, and add a SpendMarkdown (Evals) test with one unknown run beside a known one.
- Status: fixed.

### 2. An existing test helper was reshaped without need

- Where: src/engine/tests/conversation-turn-runner-endings.test.ts:168
- Problem: resultOf was rewritten to call the new messageAnswering rather than left as it was, a tidy-up on the unchanged path.
- Fix: restore resultOf's original body and keep messageAnswering beside it.
- Status: fixed.

### 3. One "other" literal in the RefusalKinds test is invented

- Where: src/testUtils/evals/spend/tests/refusal-kinds.test.ts:65
- Problem: "the command ran but opened no note" is not the text the dispatcher sends for a command that opened nothing. The test still proves the fallback, but the unit-test plan names that refusal.
- Fix: use the dispatcher's real result text for a command that opened no note.
- Status: fixed.

## Checks

| Check              | Result                                                                                                                                                          |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta       | Matches, with three recorded deviations: SpendText (Evals) added, the partial count on the prompt cell only, and "unknown" readings. All in 5-design-reports.md |
| Unrequested edits  | Finding 2, fixed. Everything else is required by the design                                                                                                     |
| New branch tests   | Every new branch has a test; gaps are in 7-test-coverage.md                                                                                                     |
| Leftovers          | None: no TODOs, debug logging, local paths or story numbers                                                                                                     |
| Size limits        | All new files under 120 lines; SpendMarkdown 104, the largest. page/ holds 10 files, spend/ 8                                                                   |
| Read-before claims | All four held. The dispatcher has eight refused calls plus one asRefusal, nine sites, where the prompt said eight                                               |

## Decisions

- A write the user declined, and an edit with no note open, count as "other" refusals. The engine already treats both as refusals in the panel and the stuck-turn counter, so the count agrees with it.

## Pre-existing

- 5-design-interfaces.md, 5-design-spend.md and three other files in this spec fail prettier's check. Not touched.
