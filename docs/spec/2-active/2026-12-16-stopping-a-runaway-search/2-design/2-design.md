---
created: 2026-12-16
updated: 2026-12-16
---

# Design: Stopping A Search Pattern That Would Freeze Obsidian

## Goal

grep_notes and its tag lines check the model's pattern's shape before compiling it. They refuse the two shapes that make RegExp (JavaScript) backtrack for seconds: a quantified group, and repeats whose choices multiply past 50. A pattern that passes runs on RegExp as today. [ADR 2](../../../../developer/architecture/ADRs/2026-12-16b-guarding-search-patterns.md) chose this over re2js and three other options, and D5 and D6 in [6-decisions.md](6-decisions.md) record the answers.

- [3-changed-members.md](3-changed-members.md) - the new classes, how a pattern is read, the existing members that change, and what the model is told
- [4-unit-tests.md](4-unit-tests.md) - the unit-test plan, per method
- [5-tasks.md](5-tasks.md) - the build order
- [6-decisions.md](6-decisions.md) - D5 and D6, resolved; the assumptions the design rests on

## Behaviour Change

| Concern                                            | Today                                                 | New                                                              |
| -------------------------------------------------- | ----------------------------------------------------- | ---------------------------------------------------------------- |
| Engine matching a note and a tag name              | RegExp, backtracking                                  | Unchanged                                                        |
| A quantified group, such as (\w+\s?)+$             | Runs, and can take tens of seconds                    | Refused before it runs, naming the rule and what to send instead |
| Choices multiplying past 50, such as .*\s.*dentist | Runs, and can take tens of seconds                    | Refused before it runs, naming the rule and what to send instead |
| One unbounded repeat, such as meeting.*john        | Runs                                                  | Unchanged                                                        |
| A range of up to 50, such as .{0,20}dentist        | Runs                                                  | Unchanged                                                        |
| A range above 50, such as .{0,100}dentist          | Runs                                                  | Refused                                                          |
| Fixed counts, such as \d{4}-\d{2}-\d{2}            | Run                                                   | Unchanged: a fixed count has one choice                          |
| Lookarounds and backreferences                     | Run                                                   | Unchanged, unless their repeats break a rule                     |
| Pattern that is not JavaScript syntax              | Refused: "roofing( is not a valid regular expression" | Unchanged, and checked first                                     |
| Tag lines for a refused pattern                    | Not reached for an invalid one                        | List no tags, as for an invalid pattern                          |
| grep_notes's pattern description                   | Says plain text works                                 | Adds one sentence naming the refused shapes                      |
| Logging                                            | None in search                                        | None: the refusal is the record, in the transcript               |
| package.json and main.js                           | No regex library                                      | Unchanged: re2js comes out of package.json and bun.lock          |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Model as grep_notes call [Model]
    participant Tools as SearchToolsService [Engine]
    participant Grep as NoteGrep [Search]
    participant Tags as TagReader [Search]
    participant Checker as PatternShapeChecker [Search, new]

    Model->>Tools: SearchToolsService.grep
    Tools->>Grep: NoteGrep.find
    Note over Grep: NoteGrep.compiled; an invalid pattern is refused as today
    rect rgba(46, 160, 67, 0.35)
    Grep->>Checker: PatternShapeChecker.findRefusalReason
    end
    alt "Refused shape"
        rect rgba(46, 160, 67, 0.35)
        Checker-->>Grep: reason
        Grep-->>Tools: Failure carrying the reason
        end
        Tools-->>Model: Refusal
    else "Allowed"
        rect rgba(46, 160, 67, 0.35)
        Checker-->>Grep: null
        end
        Note over Grep: matchAll per note, as today
        Grep-->>Tools: Success of GrepHits
        Tools->>Tags: TagReader.findTagsMatching
        rect rgba(46, 160, 67, 0.35)
        Tags->>Checker: PatternShapeChecker.findRefusalReason
        Checker-->>Tags: null
        end
        Note over Tags: RegExp.test per tag name, as today
        Tags-->>Tools: TagListing
    end
```

Green: calls the change adds.

## Known Limits

All three are accepted in ADR 2, and the requirements' assumptions list them.

- The check refuses some fast patterns. The product overstates repeats that cannot take the same characters: `meeting.*john.*friday` and `.{0,20}\s.{0,20}\sdentist` fail early on their words, but multiply past 50. The model retries with a simpler one, spending a Turn step.
- One unbounded repeat still costs time in proportion to the line's length squared. `meeting.*john` over a single line of tens of thousands of characters, with many a "meeting" and no "john", can take seconds.
- Time grows with the vault's size. A pattern at the cap, such as `.*zqxjvk`, took a third of a second over 3.3 MB, so it takes about a second on a 10 MB vault.

## Out Of Scope

- A time limit or a worker. ADR 2 chose a refusal up front, accepting the known limits.
- SearchToolsService.grep (Engine). It already turns a failed grep into a Refusal and takes the tag listing as it is.

## References

- [../1-requirements/1-requirements.md](../1-requirements/1-requirements.md), and D1 to D3 in [../1-requirements/3-decisions.md](../1-requirements/3-decisions.md)
- [ADR 2](../../../../developer/architecture/ADRs/2026-12-16b-guarding-search-patterns.md), option 4: the two rules, why the cap is 50, its timings, and the known limits
- src/search/grep/note-grep.ts NoteGrep.find, NoteGrep.compiled and NoteGrep.invalid (Search), as on origin/main
- src/search/tag-reader.ts TagReader.findTagsMatching and TagReader.compiled (Search), as on origin/main
- src/engine/argument-checking/required-arguments-checker.ts RequiredArgumentsChecker.findRefusalReason (Engine): the shape PatternShapeChecker (Search, new) takes its name and return from
- src/engine/tools/search-tools-service.ts SearchToolsService.grep (Engine), and its Refusal of a failed grep
- src/engine/tools/schemas/search-tool-schemas.ts grep_notes's pattern description
