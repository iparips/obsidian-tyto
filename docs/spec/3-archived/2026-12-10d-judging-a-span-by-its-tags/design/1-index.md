---
created: 2026-12-10
updated: 2026-12-10
---

# Judging A Span By Its Tags: Design

## Goal

A judgement question greps its reflection tag and its words, reads what they found in one read_note call, and answers to the user as you with a count of what went unread. Grep rows and matching tags give the model the facts those rules need.

- [2-read-note.md](2-read-note.md) - read_note taking paths: schema, result text, recording, progress lines and repeats
- [3-read-note-interfaces.md](3-read-note-interfaces.md) - the signatures read_note's change adds, in build order
- [4-search.md](4-search.md) - the outside-the-excerpt count on a grep row, and matching tags with and without #
- [5-prompt.md](5-prompt.md) - the search section's changed rules, in full
- [6-eval-case.md](6-eval-case.md) - the highlights case, its given.notes, and why it runs on 2026-11-08
- [7-docs.md](7-docs.md) - replacement text for the docs this makes stale
- [../unit-tests/1-index.md](../unit-tests/1-index.md) - the unit-test plan
- [../7-tasks.md](../7-tasks.md) - the build order

## Behaviour Change

| Concern                       | Today                                     | New                                                                    |
| ----------------------------- | ----------------------------------------- | ---------------------------------------------------------------------- |
| read_note argument            | path, one note                            | paths, 1 to 30 notes                                                   |
| read_note result, one note    | the note under a line naming it           | unchanged, whatever its length                                         |
| read_note result, several     | not possible                              | each note under its naming line, after a block naming any not read     |
| Note over 20,000 characters   | read whole                                | read whole alone; skipped and named in a read of several               |
| Notes recorded as read        | the one note                              | every note returned; a skipped one is not                              |
| Progress lines per read call  | one Read line                             | one Read line per note returned                                        |
| Budget for 30 reads           | 30 calls, about 15.5 of 20                | one call, 1 or 0.5                                                     |
| Grep row with matches unshown | (3 matches): excerpt                      | (3 matches, 2 outside the excerpt): excerpt                            |
| matching tags for #reflection | none                                      | reflection and every tag beneath it                                    |
| Judgement question            | tag grep, then reads chosen from excerpts | tag grep and word grep in one step, then every note read when under 30 |
| Child-tag grep                | sent when matching tags names the child   | never sent over a span already grepped for the parent                  |
| Judgement answer's last line  | none                                      | how many of the span's notes neither grep returned                     |
| Voice of an answer            | unstated; drifted to he and the user      | you for the user, names for others; note text keeps its own voice      |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Model as ModelService [Model]
    participant Executor as ToolCallExecutor [Engine Turn]
    participant Dispatcher as ToolDispatcher [Engine]
    participant Harness as HarnessToolsService [Engine Tools]
    participant Reading as NoteReadToolService [Engine Tools, new]
    participant Reader as NoteReader [Search]

    Model-->>Executor: read_note
    alt "Today"
        Executor->>Dispatcher: execute
        Dispatcher->>Harness: execute
        Harness->>Reader: read
        Reader-->>Harness: Attempt
        Harness-->>Dispatcher: TextResult with one ProgressLine
    else "Proposed"
        Executor->>Dispatcher: execute
        Note over Executor: an identical paths list is refused as a repeated lookup
        Dispatcher->>Harness: execute
        Harness->>Reading: readNotes [new]
        alt "Malformed, empty or over 30"
            Reading-->>Harness: Refusal
        else "One path"
            Reading->>Reader: read
            Reading-->>Harness: TextResult as today
        else "Several paths"
            Reading->>Reader: read, once per path
            Note over Reading: over 20,000 characters is skipped, unread paths are collected not thrown
            alt "No note read"
                Reading-->>Harness: Refusal naming each path and why
            else "Some note read"
                Reading-->>Harness: TextResult.publishingEach [new]
            end
        end
        Harness-->>Dispatcher: HarnessResult
        Dispatcher->>Dispatcher: publishFurtherProgressLines [new]
        Note over Dispatcher: one Read line per note returned, to panel and transcript
    end
```

Arrows: uses-relationship (client to supplier).

## Out Of Scope

- Raising the span grep's 30-hit cap for a judgement question. The assumption in [../decisions/1-index.md](../decisions/1-index.md) owns when it would.
- Refusing an overlapping or reordered paths list. [2-read-note.md](2-read-note.md) says why it runs.
- A progress line for a skipped or unresolved note in a read of several.
- A per-note size cap on a one-path read.
- An eval assertion ruling out a call by its arguments; the child-tag check stays manual.

## References

- [../2-requirements.md](../2-requirements.md) - what changes and why
- [../decisions/1-index.md](../decisions/1-index.md) - D1 to D8, and the design's own entries
- src/engine/tools/harness-tools-service.ts:71 - execute routes read_note
- src/engine/tools/harness-tools-service.ts:104-144 - readNote, readContents, contentsOrEmptyNote, namedForItsNote, which move
- src/engine/tools/harness-results.ts:11-24 - TextResult
- src/engine/tool-dispatcher.ts:191-208 - callHarnessTool and publishStepSummary
- src/engine/tools/tool-schemas.ts:186-197 - the read_note schema
- src/engine/turn/lookups-answered-repository.ts:21-25 - the repeated-lookup key
- src/model/providers/models/tool-call.ts:116-124 - isLookup, unchanged
- src/engine/turn/spending/iteration-counter.ts:15 - BATCHED_CALL_COST, 0.5
- src/search/models/search-hit.ts:6-33, src/search/note-excerpt.ts:5-17, src/search/note-grep.ts:92-104 - the grep row
- src/search/tag-reader.ts:31-39 - findTagsMatching
- src/model/prompt/system-prompt-sections/search-section.ts:58-99 and 156-157 - the rules that change
