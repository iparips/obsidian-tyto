---
created: 2026-12-09
updated: 2026-12-09
---

# Answering When I Last Did Something: Design

A grep result carries each hit's NoteDate on its SearchHit (Search), so the rows can name it and ResultOrder (Search) can sort by it. The grep also takes an exclusion glob, ends with the vault tags its pattern matches, and defaults to modified, newest first, while glob_notes keeps path.

- [2-interfaces.md](2-interfaces.md) - new types and changed signatures for dating and order
- [3-grep-interfaces.md](3-grep-interfaces.md) - changed signatures for the grep request, result, tags and the tool service
- [4-result-text.md](4-result-text.md) - the grep result's lines, the grep_notes schema text and the search section's new rules
- [5-eval-case.md](5-eval-case.md) - the last-walk case, its decoy and the sample-vault edits
- [../unit-tests/1-index.md](../unit-tests/1-index.md) - the unit-test plan
- [../7-tasks.md](../7-tasks.md) - the build order

## Behaviour Change

| Concern                        | Today                                                   | New                                                                                       |
|--------------------------------|---------------------------------------------------------|-------------------------------------------------------------------------------------------|
| grep_notes sort fields         | path, modified, matches                                 | adds note_name_date, descending by default, undated after every dated hit in path order   |
| grep with no sort              | path, ascending                                         | modified, newest first, span greps included (D1)                                          |
| glob with no sort              | path, ascending                                         | unchanged                                                                                 |
| Dating a path                  | only in a span grep, by DailyNoteSpan.findDatedIn       | every admitted path, once per grep, where the vault dates notes                           |
| A hit's row                    | path (N matches): excerpt, or the bare path             | a dated hit adds its YYYY-MM-DD in both forms                                             |
| Assumed-year line              | span grep only, where any admitted note was assumed     | also a plain grep, where any hit shown carries an assumed year                            |
| note_name_date, plugin off     | not a field                                             | path order, under a line saying the vault dates no notes                                  |
| Folder exclusion               | none                                                    | exclude_path_pattern, applied before the read, so out of the total and the cap            |
| Step line                      | Grepped X in scope - N notes                            | the scope ends with excluding the glob, where one was sent                                |
| Tag lines                      | none; list_tags is a separate call                      | every grep result ends with a matching tags: block, at most 10 rows                       |
| Search section                 | list_tags before the first topic grep                   | date sort on a last question, exclusion on a question about the user, tag lines read      |
| Return types                   | GrepResult, SearchHit, AdmittedPaths                    | each gains one defaulted field; NoteGrep.find and SearchReport.ofGrep keep their signatures |

## Where The Date Lives

On the hit. SearchHit (Search) gains a nullable NoteDate, because the row is written from the SearchHit alone. DatedHit (Search) never leaves NoteGrep, so a date held there as modified is could sort but not print. The sort key then reads the date off the hit, as path and matches already do.

There is one dating path: DailyNoteFormat.dateOf (Search), called once per path per grep inside GrepRequest.selectAdmitted. A span grep keeps calling DailyNoteSpan.findDatedIn, unchanged, and its NoteDates are the ones the hits carry. A grep without a span dates its admitted paths through DailyNoteDating (Search, new), the format bundled with the turn's today. AdmittedPaths (Search) holds the result, and NoteGrep reads each hit's date from it rather than dating again.

DailyNoteSpan keeps its own format and today. Folding it onto DailyNoteDating would touch every span test for no behaviour.

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Runner as ConversationTurnRunner [Engine]
    participant Tools as SearchToolsService [Engine]
    participant Grep as NoteGrep [Search]
    participant Request as GrepRequest [Search]
    participant TagSource as TagReader [Search]
    participant Report as SearchReport [Search]

    Runner->>Tools: grep
    alt "today"
        Tools->>Grep: find
        Note over Tools,Grep: ResultOrder.of with no sort sent orders by path
        Grep->>Request: selectAdmitted
        Note over Request: only a span dates paths
        Request-->>Grep: AdmittedPaths
        Grep-->>Tools: GrepResult
        Tools->>Report: ofGrep
        Report-->>Tools: result text
    else "new"
        Note over Tools: DailyNoteDating.of [new] builds the dating from the turn format
        Tools->>Grep: find
        Note over Tools,Grep: ResultOrder.of with modified as the unsent field
        Grep->>Request: selectAdmitted
        Note over Request: drops excluded paths, then dates each admitted path once
        Request-->>Grep: AdmittedPaths with dates
        Note over Grep: each SearchHit carries its NoteDate and the sort reads it
        alt "date sort in a vault that dates nothing"
            Note over Grep: plugin off, so every hit is undated and path order stands
            Grep-->>Tools: GrepResult with dateOrderUnavailable
        else "otherwise"
            Grep-->>Tools: GrepResult
        end
        Tools->>TagSource: findTagsMatching [new]
        TagSource-->>Tools: TagListResult
        Tools->>Report: ofGrep
        Report-->>Tools: result text
        Note over Tools: TagReport.buildMatchingBlock [new] is joined after the text on every success
    end
    Tools-->>Runner: TextResult
```

Arrows: uses-relationship (client to supplier).

A refusal, for a bad expression or a bad span, carries no tag block: it is not a grep result.

## Out Of Scope

- DailyNoteSpan moving onto DailyNoteDating. It would remove the second holder of format and today, and is a refactor of its own.
- SearchToolsService constructing GrepRequest with new, which the overview's construction rule forbids outside src/wiring. It predates this change; the new DailyNoteDating is reached through a static factory so the change adds no second case.
- SearchReport.readNothing diagnosing a named-paths scope as a folder-shaped glob. Pre-existing, and untouched here.
- Everything the requirements put out of scope.

## References

- [../2-requirements.md](../2-requirements.md), [../3-decisions.md](../3-decisions.md)
- src/search/note-grep.ts:23-27 SORT_KEYS, :34-42 find, :79-89 scan, :102-117 capped
- src/search/models/result-order.ts:4-8 SortKeys, :10 SortField, :23-26 of, :31-34 fieldOf, :45-58 sorted and comparatorOf
- src/search/models/grep-request.ts:11-19 constructor, :24-26 admits, :29-37 selectAdmitted, :39-41 narrows, :50-55 scopeDescription
- src/search/models/admitted-paths.ts:6-11, src/search/models/search-hit.ts:5-15, src/search/models/grep-result.ts:7-19
- src/search/search-report.ts:4-6 ASSUMED_YEAR, :59-66 ofGrep, :70-79 ofSpanGrep, :113-116 rows
- src/search/tag-reader.ts:22-26 findTags, src/search/tag-report.ts:23-25 buildRow
- src/engine/tools/search-tools-service.ts:44-62 grep and spanOf, :75-94 reported and reportOf, :102-114 requestOf and orderOf
- src/engine/tools/tool-schemas.ts:134-174 grep_notes
- src/model/prompt/system-prompt-sections/search-section.ts:58-84 Grepping, :115-121 Tagging
- src/model/prompt/tests/system-prompt.test.ts:614 and :620, which assert the list_tags-first wording
