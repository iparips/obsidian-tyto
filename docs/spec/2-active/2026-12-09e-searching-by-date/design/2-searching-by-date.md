---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Design

## Goal

The harness dates each daily note from the vault's daily-notes settings, read once per turn, so grep_notes takes from and to and searches only the notes dated in that span. resolve_date reads rolling spans and named months of a year before chrono does, and names the daily notes for a single day.

## Behaviour Change

| Concern                                | Today                                            | New                                                                  |
| -------------------------------------- | ------------------------------------------------ | -------------------------------------------------------------------- |
| grep_notes arguments                   | pattern, path_pattern, paths, paths_only, sort   | Also from and to, YYYY-MM-DD, inclusive                              |
| Notes a span grep reads                | No span                                          | Notes dated in the span, narrowed further by path_pattern and paths  |
| Excerpt cap                            | 10, or 50 paths                                  | 30 with a span, else 10; 50 paths either way                         |
| Span grep result                       | No span                                          | Leads with the span and the dated notes in it; flags an assumed year |
| from or to malformed, or from after to | No span                                          | Refused, naming the expected format                                  |
| from or to with daily notes off        | No span                                          | Refused, saying the vault dates no notes                             |
| Grep step line                         | Grepped X in the whole vault - N notes           | Grepped X in 2026-10-19 to 2026-11-19 - N notes                      |
| "the last month" on 2026-11-19         | Refusal naming October, 2026-10-01 to 2026-10-31 | Resolved: 2026-10-19 to 2026-11-19 and the grep that covers it       |
| "the past 30 days"                     | Resolves to the day 2026-10-20                   | Resolved: 2026-10-20 to 2026-11-19                                   |
| "October last year"                    | Refusal asking which of two dates                | Resolved: 2025-10-01 to 2025-10-31                                   |
| A span's step line                     | Refused resolve_date, with the span's text       | Resolved the last month - 2026-10-19 to 2026-11-19                   |
| RepeatedRefusalCounter on a span       | Counts it as a refused call                      | Does not count it                                                    |
| resolve_date for one day               | Date, weekday and week                           | Also the day's daily notes by path, or that none is dated that day   |
| Paths resolve_date names               | None                                             | Recorded as returned by the vault, so choose_note may offer them     |
| Search section                         | Lists a week folder to reach a dated note        | Greps a span with from and to; the week folder is the fallback       |
| Release-3 prompt                       | Fixture                                          | Unchanged: search off offers neither tool nor the search section     |

A span is a successful answer, to the model and in the panel, per D10 in [3-decisions.md](../3-decisions.md).

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Factory as TurnRunnerFactory [Engine]
    participant Reader as DailyNoteFormatReader [Search, new]
    participant Turn as TurnRepository [Engine]
    participant Harness as HarnessToolsService [Engine]
    participant Search as SearchToolsService [Engine]
    participant Span as DailyNoteSpan [Search, new]
    participant Grep as NoteGrep [Search]

    Note over Factory,Turn: PHASE A - the turn opens
    alt "Today"
        Factory->>Turn: new TurnRepository
    else "New"
        Note over Factory: search off reads nothing, so release-3 vaults read no file
        Factory->>Reader: read [new]
        Reader-->>Factory: DailyNoteFormat or null
        Factory->>Turn: new TurnRepository, holding the format
    end

    Note over Factory,Grep: PHASE B - the model sends grep_notes
    Harness->>Search: grep
    alt "Today"
        Search->>Grep: find
        Grep-->>Search: GrepResult, up to 10 excerpts
    else "New"
        Search->>Turn: dailyNoteFormat [new]
        Turn-->>Search: DailyNoteFormat or null
        Search->>Span: of [new]
        alt "Refused"
            Note over Span: not YYYY-MM-DD, from after to, or no format
            Span-->>Search: failure reason
            Search-->>Harness: Refusal
        else "A span, or none"
            Span-->>Search: DailyNoteSpan or null
            Search->>Grep: find
            Note over Grep: GrepRequest.selectAdmitted dates each path once, before any read
            Grep-->>Search: GrepResult, up to 30 excerpts with a span
        end
    end
    Search->>Turn: recordPaths
    Search-->>Harness: TextResult with the span in its step line
```

Arrows: uses-relationship (client to supplier).

Why the format is read per turn, and who holds it, is in [3-dating-a-note.md](3-dating-a-note.md#where-dating-lives).

resolve_date follows phase B's shape: DateToolService reads the format off TurnState, asks DailyNoteFinder.findNotesDated for a resolved day, and records the paths on TurnState as grep does.

## Out Of Scope

- "The past week", "the last year" and "the past few days". Only the phrases D7 names, and a month with this year or last year, are caught before chrono; the rest read as today.
- A from or to sent as a number or a list. It reads as absent, as every optional string argument does through ToolCall.optionalArgument (Model).
- Merging DailyNotesSettings (Evals), which renders today's path, with DailyNoteFormat, which parses one.
- Splitting files already over 120 lines that this change edits: FakeVault (testUtils), EngineFactory (Wiring), TurnRepository and TurnRunnerFactory (Engine), system-prompt.test.ts.

## References

- [2-requirements.md](../2-requirements.md), [2-requirements-walkthrough.md](../2-requirements-walkthrough.md), [3-decisions.md](../3-decisions.md)
- src/engine/tools/search-tools-service.ts:19-25 constructor, :40-50 grep, :63-77 reported, :85-92 requestOf
- src/engine/tools/date-tool-service.ts:8-29, the whole class
- src/engine/tools/harness-tools-service.ts:70 the resolve_date branch
- src/wiring/engine-factory.ts:108-139 buildTurnFactory, :141-170 buildHarnessTools
- src/search/note-grep.ts:9-12 the caps, :32-38 find, :95-109 capped
- src/search/models/grep-request.ts:6-48, src/search/models/grep-result.ts:6-22
- src/search/search-report.ts:56-63 ofGrep
- src/engine/turn/turn-runner-factory.ts:29-61 constructor, :75-95 build
- src/engine/turn/turn-repository.ts:25-46 constructor
- src/engine/tools/harness-result.ts:20-31 TurnState
- src/testUtils/builders.ts:113 TurnRunnerFactory, :136-146 aTurnState
- src/testUtils/evals/vault/sample-vault.ts:18-51 constructor and fromFiles, src/testUtils/evals/run/fake-app.ts:26-40 forCase, src/testUtils/evals/run/turn-driver.ts:36
