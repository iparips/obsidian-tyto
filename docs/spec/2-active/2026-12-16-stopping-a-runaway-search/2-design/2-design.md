---
created: 2026-12-16
updated: 2026-12-16
---

# Design: Stopping A Search Pattern That Would Freeze Obsidian

## Goal

grep_notes and its tag lines compile the model's pattern with re2js in place of RegExp, so every match runs in time linear in the note's length and no pattern can freeze Obsidian. A pattern RE2 cannot run is refused with its reason, and grep_notes's description says which syntax works.

- [3-changed-members.md](3-changed-members.md) - the new class, the existing members that change, and what the model is told
- [4-unit-tests.md](4-unit-tests.md) - the unit-test plan, per method
- [5-tasks.md](5-tasks.md) - the build order
- [6-decisions.md](6-decisions.md) - no open decisions; the assumptions the design rests on

## Behaviour Change

| Concern                                         | Today                                                 | New                                                                                |
| ----------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------------------------- |
| Engine matching a note and a tag name           | RegExp, backtracking                                  | re2js, linear in the text's length                                                 |
| The dentist pattern on a 3,000-char line        | Tens of seconds on the UI thread                      | Milliseconds                                                                       |
| Pattern that is not JavaScript syntax           | Refused: "roofing( is not a valid regular expression" | Unchanged                                                                          |
| Backreference, lookaround, repeat over 1000, \e | Runs, with backtracking                               | Refused, naming the reason; the tag lines list no tags, as for an invalid pattern  |
| Dot and \s                                      | JavaScript's meaning                                  | Unchanged: the pattern is translated from JavaScript syntax before RE2 compiles it |
| Results of an ordinary pattern                  | Hits, counts, excerpts, order, tag lines              | Unchanged, but for Unicode case folding and an emoji read as one character         |
| grep_notes's pattern description                | Says plain text works                                 | Also lists what is supported and what is refused                                   |
| Where the match runs                            | UI thread                                             | UI thread: a linear match needs no worker and no time limit                        |
| Logging                                         | None in search                                        | None: the refusal is the record, in the transcript                                 |
| main.js                                         | No regex library                                      | Bundles re2js, MIT, with no dependencies of its own                                |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Model as grep_notes call [Model]
    participant Tools as SearchToolsService [Engine]
    participant Grep as NoteGrep [Search]
    participant Tags as TagReader [Search]
    participant Pattern as SearchPattern [Search, new]

    Model->>Tools: grep
    alt "Today"
        Tools->>Grep: find
        Note over Grep: new RegExp, then matchAll per note, backtracking
        Grep-->>Tools: Attempt of GrepHits
        Tools->>Tags: findTagsMatching
        Note over Tags: new RegExp, then test per tag name
        Tags-->>Tools: TagListing
    else "Proposed"
        Tools->>Grep: find
        rect rgba(46, 160, 67, 0.35)
        Grep->>Pattern: compile
        end
        alt "Not JavaScript syntax, or RE2 refuses it"
            rect rgba(46, 160, 67, 0.35)
            Pattern-->>Grep: Failure naming the reason
            end
            Grep-->>Tools: Failure
            Tools-->>Model: Refusal
        else "Compiled"
            rect rgba(46, 160, 67, 0.35)
            Pattern-->>Grep: Success of RE2JS
            end
            Note over Grep: RE2JS.matchAll per note, linear
            Grep-->>Tools: Success of GrepHits
            Tools->>Tags: findTagsMatching
            rect rgba(46, 160, 67, 0.35)
            Tags->>Pattern: compile
            Pattern-->>Tags: Success of RE2JS
            end
            Note over Tags: RE2JS.test per tag name, linear
            Tags-->>Tools: TagListing
        end
    end
```

Green: calls the change adds.

## Out Of Scope

- re2js's lookbehind flag. It runs lookbehinds in linear time, but slower, and the model rarely needs one. Refusing every lookaround keeps the tool description to one rule.
- Every other RegExp in src: each is the plugin's own fixed pattern, never the model's.
- SearchToolsService.grep (Engine). It already turns a failed grep into a Refusal and takes the tag listing as it is.

## References

- [../1-requirements/1-requirements.md](../1-requirements/1-requirements.md), and D1 to D3 in [../1-requirements/3-decisions.md](../1-requirements/3-decisions.md)
- src/search/grep/note-grep.ts:38 NoteGrep.find, :51 NoteGrep.compiled, :59 NoteGrep.invalid, :68 NoteGrep.searched and :99 NoteGrep.scan (Search)
- src/search/tag-reader.ts:33 TagReader.findTagsMatching, :41 TagReader.isTagMatchedBy and :47 TagReader.compiled (Search)
- src/engine/tools/search-tools-service.ts:47 SearchToolsService.grep (Engine), and :55 its Refusal of a failed grep
- src/engine/tools/schemas/search-tool-schemas.ts:33 grep_notes's pattern description
- src/shared/models/outcome.ts:67 Attempt and :69 Outcomes (Shared)
- re2js 2.11.0 README, "Translating Regular Expressions": what RE2JS.translateRegExp changes, and what RE2JS.compile (re2js) rejects
