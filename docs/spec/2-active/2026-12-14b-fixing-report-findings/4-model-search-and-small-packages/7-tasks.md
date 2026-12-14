---
created: 2026-12-14
updated: 2026-12-14
---

# Build Order: Model, Search And The Small Packages

Each commit leaves bun run typecheck, bun run test and bun run lint green on its own. A commit that moves files runs prettier over what it touched. Design files are under [design/](design/1-index.md).

## First, Because Sub-spec 2 Waits On It

1. MarkdownViews in commands, with its test, and opened-note-wait.ts's hasEditor on it. [5-small-packages.md](design/5-small-packages.md). Sub-spec 2 switches engine's note-opener.ts to it once this is on main, so say so as soon as it is green.

## The Prompt

2. Record the every-section fixture and add its test, from today's code, before any prompt file changes. [2-prompt.md](design/2-prompt.md), The Fixture Comes First.
3. Split search-section.ts into REACH_ORDER and the six search-rules/ files. Both fixtures stay green untouched; a red fixture means a byte moved, so revert rather than re-record.
4. Split system-prompt.test.ts into its nine files, with helpers in src/testUtils/system-prompt-texts.ts. Test count before and after is equal.

## Model

5. The date values: UnresolvedDate to its own file, DateResolution's export dropped, hasFailed deleted from the three date classes, the union comment and the test helper updated. [3-model.md](design/3-model.md).
6. Model sweeps: delete ToolCall.numberArgument, drop the exports of ApiMessage and TURN_SIZE_CAP, add history-turn.test.ts's answerCall helper.
7. MistralProvider: buildPayload, failureOf, and D3's fallow comment on the fetch. Split mistral-provider.test.ts in two, with builders in src/testUtils/mistral-responses.ts.

## Search

8. Create search/grep/ with its index, and move note-grep, note-excerpt, grep-request, grep-result, search-hit and admitted-paths into it, tests following. Re-export through search/index.ts and repoint engine's four imports of moved files: search-tools-service.ts, paths-returned-by-vault-repository.ts and the two engine tests in [6-handoffs.md](design/6-handoffs.md). No code changes in this commit beyond imports. [4-search.md](design/4-search.md).
9. The renames: GrepHits, GlobMatches, TagListing, each file renamed with its class. Grep the repo for the three old names until none is left.
10. GrepNarrowing: the class, GrepRequest's new constructor, search-tools-service.ts's requestOf, grep-narrowing.test.ts from grep-request.test.ts's narrowing describes, and every GrepRequest construction in grep-request.test.ts and note-grep.test.ts that 4-search.md lists.
11. MatchTally: the class, SearchHit's new constructor, NoteGrep's sort key, every SearchHit construction, engine's three included, and note-grep.test.ts's four tally reads.
12. Search sweeps: dateOfFn and pathOfFn, SortField's export, findDateInTail, tag-reader.test.ts's loop, and note-grep.test.ts split in two with its fixture in src/testUtils/note-grep-fixtures.ts.

## The Small Packages

13. Settings: drop the four Props exports and BuildSettingsPanelFn's, extract useEntriesDraft and CommandMatches, add the settings-tab tests and read the allow-list row as SettingDefinitionRender. [5-small-packages.md](design/5-small-packages.md).
14. Skills and agents: SkillFrontmatterParser to its own file; readFolder's two reads; the readFile clone per D4.2's answer.
15. Commands, recorder and shared: runFn and resolveFn in opened-note-wait.ts and recorder.ts, Success's export dropped.

## Last, After Sub-specs 2 And 5 Are On Main

16. D4.1, if answered OfferedTools: the class, ChatProvider.complete's new signature, MistralProvider, model-service.ts, the two eval providers and the test lines in [6-handoffs.md](design/6-handoffs.md). Rebase onto main first, so the edits land on the split engine tests.

## Before Handing Back

- Run bun run report in this worktree. For each union member [6-handoffs.md](design/6-handoffs.md) lists that it still reports, grep for the production caller, then add a fallow-ignore comment naming the union, as one last commit.
- Run the report again. Every source and test file of the eight packages is gone from reports/priorities.md, apart from the ESLint findings in [7-suppressions.md](design/7-suppressions.md).
- Run the code-review skill's Self-Review.
