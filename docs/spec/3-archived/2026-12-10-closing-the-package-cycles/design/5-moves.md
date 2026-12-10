---
created: 2026-12-10
updated: 2026-12-10
---

# Moves, Importers And Docs

Each move keeps the file's contents, comments included, and changes only its imports. The importer lists are from a grep on 2026-12-10. Before each commit the builder greps for the moved name with its old path and finds nothing; transcript-record.ts stays, so for StepCharge and PartName the grep is for the name in an import from it.

## What Moves Where

| Value or class    | From                                               | To                                                 | Importers to update                                                                                                                               |
| ----------------- | -------------------------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| NoteDetails       | src/engine/note-editing/note-details.ts            | src/model/prompt/note-details.ts                   | 6: 3 in model, 3 in engine                                                                                                                        |
| TurnEndingKind    | src/engine/turn/ending/turn-ending-kind.ts         | src/model/history/turn-ending-kind.ts              | 38, across model, engine, session and testUtils                                                                                                   |
| SessionRepository | src/session/session-repository.ts                  | src/engine/session-repository.ts                   | 28, across engine, session, testUtils and wiring                                                                                                  |
| Its test          | src/session/tests/session-repository.test.ts       | src/engine/tests/session-repository.test.ts        | -                                                                                                                                                 |
| StepCharge        | src/session/transcript/models/transcript-record.ts | src/engine/transcript-writing/step-charge.ts       | conversation-turn-runner.ts, transcript-call-line.ts, transcript-turn-step.ts, transcript-repository.ts, transcript-record.ts and 3 session tests |
| PartName          | src/session/transcript/models/transcript-record.ts | src/engine/transcript-writing/transcript-writer.ts | transcript-appendix.ts, transcript-turn-step.ts, transcript-repository.ts, transcript-record.ts and the repository's test                         |

Two placements follow D1: NoteDetails sits beside NoteContextMessage (Model Prompt), which reads it, and TurnEndingKind beside HistoryTurn (Model History). SessionRepository goes to the engine root (D5), which already holds the session-scoped classes that span engine's folders.

Folder sizes after the moves: model/prompt 8 files, model/history 6, the engine root 8, engine/transcript-writing 2, session root 9. None crosses 10.

transcript-record.ts imports StepCharge and PartName from engine rather than re-exporting them. A re-export would leave two paths to one type, which the index spec then has to undo.

## The Model Test Reading TOOL_SCHEMAS

src/model/providers/tests/mistral-provider.test.ts reads TOOL_SCHEMAS (Engine Tools) only as the second argument of complete, 16 times. No case asserts on the tools sent. The import goes, and a local constant takes its place.

```typescript
const TOOLS: ToolSchema[] = [
  {
    name: 'insert_at',
    description: 'Inserts text into the note',
    parameters: { type: 'object', properties: {}, required: [] },
  },
]
```

ToolSchema (Model Providers) is an interface for a wire format, so a literal is the right shape. One schema rather than none keeps the tools array in the request body non-empty, as it is today.

## The Docs

The overview's table, flowchart and Dependency Rule, and four other architecture docs, are rewritten per [6-overview-rewrite.md](6-overview-rewrite.md).
