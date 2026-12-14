---
created: 2026-12-14
updated: 2026-12-14
---

# Build Order: Model, Search And The Small Packages

The build runs on main in the main checkout. Each commit leaves bun run typecheck, bun run test and bun run lint green on its own. A commit that moves files runs prettier over what it touched. Design files are under [design/](design/1-index.md).

## First: One Markdown-view Lookup

1. MarkdownViews in commands, with its test, and the hasEditor of opened-note-wait.ts and engine's note-opener.ts on it. [5-small-packages.md](design/5-small-packages.md).

## The Prompt

2. Record the every-section fixture and add its test, from today's code, before any prompt file changes. [2-prompt.md](design/2-prompt.md), The Fixture Comes First.
3. Split search-section.ts into REACH_ORDER and the six search-rules/ files, and models-role.ts's rules into role-rules.ts. Both fixtures stay green untouched; a red fixture means a byte moved, so revert rather than re-record.
4. Split system-prompt.test.ts into its nine files, with helpers in src/testUtils/model/system-prompt-texts.ts. Test count before and after is equal.

## Model

5. The date values: UnresolvedDate to its own file, hasFailed deleted from the three date classes, CalendarSpan reshaped to phrase, unit, first and last, the union comment and the test helper updated. [3-model.md](design/3-model.md).
6. Model sweeps: delete ToolCall.numberArgument, drop TURN_SIZE_CAP's export, add history-turn.test.ts's answerCall helper. SkillFrontmatter keeps its export: commit 15 moves the parser that reads it to its own file, which clears the unused-export finding.
7. MistralProvider: buildPayload, failureOf, and D3's fallow comment on the fetch. Split mistral-provider.test.ts in two, with builders in src/testUtils/model/mistral-responses.ts.

## Search

8. Create search/grep/ with its index, and move note-grep, note-excerpt, grep-request, grep-result, search-hit and admitted-paths into it, tests following. Re-export through search/index.ts and repoint the five imports of moved files: search-tools-service.ts, paths-returned-by-vault-repository.ts, the two engine tests in [6-handoffs.md](design/6-handoffs.md), and src/testUtils/engine/harness-builder.ts's NoteGrep import. No code changes in this commit beyond imports. [4-search.md](design/4-search.md).
9. The renames: GrepHits, GlobMatches, TagListing, each file renamed with its class. Grep the repo for the three old names until none is left.
10. GrepNarrowing: the class, GrepRequest's new constructor, search-tools-service.ts's requestOf, grep-narrowing.test.ts from grep-request.test.ts's narrowing describes, and every GrepRequest construction in grep-request.test.ts and note-grep.test.ts that 4-search.md lists.
11. MatchTally: the class, SearchHit's new constructor, NoteGrep's sort key, every SearchHit construction, engine's three included, and note-grep.test.ts's four tally reads.
12. Search sweeps: dateOfFn and pathOfFn, findDateInTail, tag-reader.test.ts's loop, and note-grep.test.ts split in two with its fixture in src/testUtils/search/note-grep-fixtures.ts.
13. GrepHits: drop pathsOnly and readNothing, rename notesSearched to notesAdmitted, replace dateOrderUnavailable with appliedOrder; SearchReport takes the request and requested order; engine's search-tools-service.ts passes them. [9-grep-hits.md](design/9-grep-hits.md). The model's text is unchanged, so search-report.test.ts's expected strings stay.

## The Small Packages

14. Settings: extract useEntriesDraft and CommandMatches, set the API key field's type with setAttribute, add the settings-tab tests and read the allow-list row as SettingDefinitionRender. [5-small-packages.md](design/5-small-packages.md).
15. Skills and agents: SkillFrontmatterParser to its own file; readFolder's two reads; both readFile copies replaced by VaultFiles.readCached in shared, with its test and the overview's shared, skills and agents entries.
16. Commands, recorder and shared: runFn and resolveFn in opened-note-wait.ts and recorder.ts.

## Engine

17. Delete choiceOffered, per D4.8: the files in [6-handoffs.md](design/6-handoffs.md), choiceOffered Deleted. The tool-catalogue and harness-tools-choose tests stay green apart from the one deleted test.

## Last

18. D4.1: ModelCapabilities, StepContext, OfferedTools, ModelRequest's four parts, the tool catalogue's offer and every site in [8-model-request.md](design/8-model-request.md), with the vocabulary entries. Sub-spec 5 has not built yet, so this edits its eval providers as main has them; its build starts from here. Both prompt fixtures stay green untouched.

## Before Handing Back

- Run bun run report.
- Run the report again. Every source and test file of the eight packages is gone from reports/priorities.md, apart from the ESLint findings in [7-suppressions.md](design/7-suppressions.md).
- Run the code-review skill's Self-Review.
