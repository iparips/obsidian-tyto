# Self-review: Answering When I Last Did Something

Verdict: ready to push, with one acceptance criterion unmet on the eval and four left for a manual check on a real vault.

## Findings

Two found and fixed in 9181f00. One remains, a prompt behaviour with no code fix yet, under Open questions.

### 1. The reflection bullet's new sentence broke the next one's antecedent (fixed)

- Where: src/model/prompt/system-prompt-sections/search-section.ts:87
- Problem: "List the tags once for such a question" sat mid-bullet, so the following "That covers highlights" pointed at the listing rather than the tag grep.
- Fix: moved the sentence to the end of the bullet.

### 2. NoteGrep kept two locals that only existed to fit a line (fixed)

- Where: src/search/note-grep.ts:78 and :123
- Problem: `total` and a destructured `pathsOnly` were added to dodge the line length, then prettier wrapped the call anyway.
- Fix: removed both and passed `found.length` and `request.pathsOnly` as before.

## Checks

| Check               | Result                                                                                                                                |
| ------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta        | Pass. One spec correction: GrepRequest takes the dating before the exclusion, since each commit appends; 3-grep-interfaces.md says so |
| Unrequested edits   | Pass after finding 2. SearchToolsService.spanOf became static to take the one today grep reads, which the design asks for             |
| New branch tests    | Pass. Every branch in test-coverage/2-tests.md is covered; the gaps there are scenarios rather than branches                          |
| Leftovers           | Pass. No TODO, console call, local path or story number in the diff                                                                   |
| File size           | Pass. search-tools-service.ts is 115 lines of code, note-grep.ts 101 excluding comments; no split needed                              |
| Span text           | Pass. The ofSpanGrep tests in search-report.test.ts pass unedited after ASSUMED_YEAR moved                                            |
| Whole-string breaks | Pass. Only harness-tools-grep, harness-tools-grep-span and edit-engine-harness:861 failed on the tag block                            |
| Release-3 fixture   | Pass. Unchanged and green                                                                                                             |

## Eval Run

last-mornington-walk on deepseek-v4-1-flash-1017, reasoning low.

| Run set    | Passed | Median calls | Highest calls | note_name_date on first grep | Exclusion on first grep |
| ---------- | ------ | ------------ | ------------- | ---------------------------- | ----------------------- |
| Single run | 1/1    | 3            | 3             | 1/1                          | 1/1                     |
| Five runs  | 5/5    | 3            | 4             | 5/5                          | 2/5                     |

- The three runs without the exclusion still passed: the date-sorted result led with the dated spec, and the model read past it as a note about the vault.
- Two of the five runs called list_tags after the first grep, with filters walk and mornington. The prompt still allows a listing, so it is not a defect, but it is the step the tag block was meant to save.

## Open questions

- The criterion "the first grep sends exclude_path_pattern naming that folder" held in 2 of 5 runs. Strengthen the exclusion bullet, or accept that the date sort and the vault-note rule carry the case?
- Four criteria need a real vault and were not run: four steps or fewer on a real "last" question, a plan not reported as the last time, a tag past the 50-row listing surfacing in the tag lines, and the meta folder kept in for a question about the vault. The dropped-exclusion criterion needs a topic only the meta folder mentions.

## Pre-existing

- SearchToolsService constructs GrepRequest with new outside src/wiring, as the design's out-of-scope list records.
- SearchReport.readNothing diagnoses a named-paths scope as a folder-shaped glob.
