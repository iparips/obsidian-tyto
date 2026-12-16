---
created: 2026-12-16
updated: 2026-12-16
---

# Design: Stopping A Search Pattern That Would Freeze Obsidian

## Goal

grep_notes and its tag lines run the model's pattern in a Web Worker, and a note the pattern spends over 1 second on stops the search with a refusal that says why. Obsidian's UI thread never runs the pattern over a note or a tag again, so no pattern can freeze it.

- [3-interfaces.md](3-interfaces.md) - every type the change adds
- [4-changed-members.md](4-changed-members.md) - the existing members it changes, every construction site, and what the model is told
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, per method
- [5-tasks.md](5-tasks.md) - the build order, commit by commit
- [6-decisions.md](6-decisions.md) - D4, open and blocking: a lint exemption for the thread test double; and the assumptions the design rests on

## Behaviour Change

| Concern                          | Today                                                   | New                                                                                           |
| -------------------------------- | ------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| Where the pattern runs           | content.matchAll on the UI thread, note by note         | One worker per grep call, over every admitted note's text, then one over the tag names         |
| A pattern stalling on one note   | Obsidian frozen until the match ends                    | The worker is terminated 1 second after the last note finished, and the call is refused. Start-up is not timed |
| A pattern stalling on a tag name | Obsidian frozen until the match ends                    | The same limit per tag name, and the whole call refused with no paths recorded                 |
| Refusal text                     | Only for an invalid pattern                             | Also for a stopped pattern, naming the limit, the shapes that stall and what to write instead |
| grep_notes's pattern description | Says plain text works                                   | Also states the limit, the shapes to avoid and what to write instead                          |
| TagReader.findTagsMatching (Search) | Returns TagListing, synchronously                       | Returns Promise of Attempt of TagListing                                                      |
| Paths recorded as found          | Before the tag search                                   | After it, so a refused call records no path the model was never shown                         |
| Results of an ordinary pattern   | Hits, counts, excerpts, order, tag lines                | Unchanged                                                                                     |
| Logging                          | None in search                                          | None: the refusal is the record, in the transcript                                            |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Model as grep_notes call [Model]
    participant Tools as SearchToolsService [Engine]
    participant Grep as NoteGrep [Search]
    participant Tags as TagReader [Search]
    participant Scanner as PatternScanner [Search, new]
    participant Scan as PatternScan [Search, new]
    participant Worker as matchInWorker [Search, new]

    Model->>Tools: grep
    alt "Today"
        Tools->>Grep: find
        Note over Grep: matchAll per note on the UI thread
        Grep-->>Tools: Attempt of GrepHits
        Tools->>Tags: findTagsMatching
        Note over Tags: test per tag name on the UI thread
        Tags-->>Tools: TagListing
    else "Proposed"
        Tools->>Grep: find
        Note over Grep: invalid pattern refused here, as today
        rect rgba(46, 160, 67, 0.35)
        Grep->>Scanner: scan
        Scanner->>Scan: run
        Scan->>Worker: post ScanRequest
        Worker-->>Scan: started
        Note over Scan: start-up and the copy are never timed
        loop "each note text"
            Worker-->>Scan: scanned
            Note over Scan: started and each scanned re-arm the 1 second timer
        end
        end
        alt "Every note scanned"
            Scan-->>Grep: Success of SpansByText
            Grep-->>Tools: Success of GrepHits
            rect rgba(46, 160, 67, 0.35)
            Tools->>Tags: findTagsMatching
            Tags->>Scanner: scan
            Scanner-->>Tags: Attempt of SpansByText
            Tags-->>Tools: Attempt of TagListing
            end
            Note over Tools: a failed tag scan is refused as the grep is
        else "Timer fires or the worker errors"
            rect rgba(46, 160, 67, 0.35)
            Scan->>Worker: terminate
            Scan-->>Grep: Failure naming the limit
            end
            Grep-->>Tools: Failure
            Tools-->>Model: Refusal
        end
    end
```

Green: calls the change adds.

## Out Of Scope

- A shape check before the worker starts (D1's option 4), so a stalling pattern costs the model a second before it hears why.
- Reusing one worker across calls. A worker per call is created in milliseconds and needs no cleanup when the plugin unloads.

## References

- [../1-requirements/1-requirements.md](../1-requirements/1-requirements.md), and D1 to D3 in [../1-requirements/3-decisions.md](../1-requirements/3-decisions.md)
- src/search/grep/note-grep.ts:38 NoteGrep.find (Search), :68 NoteGrep.searched, :99 NoteGrep.scan; src/search/grep/note-excerpt.ts:13 NoteExcerpt.countMatchesOutside, :24 NoteExcerpt.isInside
- src/search/tag-reader.ts:33 TagReader.findTagsMatching (Search), :41 TagReader.isTagMatchedBy
- src/engine/tools/search-tools-service.ts:47 SearchToolsService.grep (Engine), :56 its SearchToolsService.recordFoundPaths call, :60 its TagReader.findTagsMatching call
- src/engine/tools/schemas/search-tool-schemas.ts:33 the pattern's description
- src/wiring/harness-tools-factory.ts:62 HarnessToolsFactory.buildSearchTools (Wiring)
