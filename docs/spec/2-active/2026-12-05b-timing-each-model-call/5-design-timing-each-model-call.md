---
created: 2026-12-05
updated: 2026-12-05
---

# Timing Each Model Call: Design

## Goal

ModelService (Engine Turn) reads a clock either side of ChatProvider.complete (Model Providers) and records the duration, with the token usage the reply carried, on the open turn step. useRecording (Session Views) does the same around the transcription call and carries the duration on the panel entry it dispatches.

## Behaviour Change

| Concern                       | Today                                    | New                                                                   |
| ----------------------------- | ---------------------------------------- | --------------------------------------------------------------------- |
| Chat reply usage              | Dropped by MistralProvider.complete      | Read into ChatTurn.usage, null where the response has none            |
| Recorded turn step            | Parts, ranges, charge, budget            | Also a ProviderCall: duration and usage, set after every call         |
| Step that returned            | Spend line where charged, none otherwise | One Call line naming duration and tokens, with Spend on the same line |
| Step that failed or cancelled | No reply recorded line                   | The same line, ending "after 12.0 s"                                  |
| Session metadata              | No timing                                | Model time row: count, total, median, slowest                         |
| Utterance entry               | One line                                 | A second line naming the transcription time, where it was spoken      |
| Failed transcription entry    | One line                                 | A second line naming how long the call ran                            |
| Panel                         | Unchanged                                | Unchanged                                                             |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Hook as useRecording [Session Views]
    participant Reducer as PanelReducer [Session Models]
    participant Runner as ConversationTurnRunner [Engine Turn]
    participant Model as ModelService [Engine Turn]
    participant Provider as MistralProvider [Model Providers]
    participant Repo as TranscriptRepository [Session Transcript]

    alt "Today"
        Hook->>Provider: transcribe(blob, mimeType)
        Provider-->>Hook: Attempt of string
        Hook->>Reducer: reduce(transcript)
        Runner->>Model: askModel(budget)
        Model->>Repo: recordCall(parts, historyLength, budget)
        Model->>Provider: complete(messages, schemas, signal)
        Note over Provider: The usage object in the response is dropped
        Provider-->>Model: Outcome of ChatTurn
        Model-->>Runner: Outcome of ChatTurn
        Runner->>Repo: recordCharge(StepCharge)
    else "Proposed"
        Hook->>Hook: nowMsFn [new]
        Hook->>Provider: transcribe(blob, mimeType)
        Provider-->>Hook: Attempt of string
        Hook->>Hook: nowMsFn [new]
        alt "Transcribed"
            Hook->>Reducer: reduce(transcript with transcriptionMs [new])
        else "Transcription failed"
            Hook->>Reducer: reduce(failed with transcriptionMs [new])
        end
        Runner->>Model: askModel(budget)
        Model->>Repo: recordCall(parts, historyLength, budget)
        Model->>Model: nowMsFn [new]
        Model->>Provider: complete(messages, schemas, signal)
        Provider-->>Model: Outcome of ChatTurn carrying usage [new]
        Model->>Model: nowMsFn [new]
        Note over Model: The clock brackets complete alone, so prompt assembly is not counted
        alt "Returned"
            Model->>Repo: recordCallEnded(durationMs, usage) [new]
        else "Failed or cancelled"
            Model->>Repo: recordCallEnded(durationMs, null) [new]
        end
        Model-->>Runner: Outcome of ChatTurn
        Runner->>Repo: recordCharge(StepCharge)
        Note over Repo: withCharge and withProgressLines carry the ProviderCall across
    end
```

Arrows: uses-relationship (client to supplier).

## Where The Clock Sits

ModelService measures, per D4. The provider cannot hand a duration back on a failed or cancelled call: Failure and Cancelled (Shared) carry no value, and widening them touches every package. ModelService sees all three outcomes alike and already owns the open step.

The duration and usage reach RecordedTurnStep (Session Transcript) through TranscriptRepository.recordCallEnded, which amends the open step as recordCharge does. It takes two plain values rather than a ProviderCall, so ModelService constructs nothing from session. The provider learns nothing about transcripts: usage travels on ChatTurn, which the engine already reads.

A test fixes the clock by passing nowMsFn. ModelService takes it as a trailing parameter defaulting to performance.now, and TurnRunnerFactory (Engine Turn) passes its own through. The anEngine builder (testUtils) gains a nowMsFn option, and aClock (testUtils, new) returns the readings it is given in order.

## What The Transcript Reads

[5-design-rendering.md](5-design-rendering.md) holds every line the change adds or alters: the step's Call line, the metadata row and the transcription line.

## The Transcription Path

useRecording reads its clock either side of ports.transcribe, per D6. RecordingPorts gains an optional nowMsFn, defaulting to performance.now, so the wiring passes nothing and a test passes a fixed clock.

The duration rides on PanelAction (Session Models), which the hook already dispatches. The hook therefore imports nothing it does not import today. A success reaches the reducer through runTurnFn, which gains an optional transcriptionMs; a typed or suggested turn passes none and renders no line.

PanelReducer copies it onto the user entry, or onto the error entry for a failed call (D7). TranscriptTurnSection (Session Transcript) writes the utterance's second line, since it writes a turn's Utterance line from TranscriptTurn.transcriptionMs (Session Transcript, new). TranscriptEntryLines (Session Transcript) writes the error's, and owns the line's text for both.

## New Interfaces And Unit Tests

- [5-design-interfaces.md](5-design-interfaces.md) - every signature the change adds, in build order
- [unit-tests/1-index.md](unit-tests/1-index.md) - the test plan, one heading per production method

## Out Of Scope

- Transcription usage. Voxtral's response may carry audio seconds; the entry names the duration only (D8).
- Timing a call ModelService never reaches: a turn cancelled between steps makes no call, and records nothing new.
- Locale-aware number formatting. Token counts use en-US grouping, so a transcript reads the same on every machine.

## References

- [2-requirements.md](2-requirements.md) and [3-decisions.md](3-decisions.md)
- src/model/providers/mistral-provider.ts:58-59 - complete reads choices[0].message only
- src/engine/turn/model-service.ts:34-42 - recordCall, then complete, then nothing
- src/session/transcript/transcript-repository.ts:68-72 - recordCharge, the shape recordCallEnded copies
- src/session/transcript/models/transcript-record.ts:51-88 - RecordedTurnStep and its two with methods
- src/session/transcript/transcript-turn-step.ts:77-87, 142-145 and 157-158 - response, budgetLines, chargedNothingRecorded
- src/session/transcript/transcript-metadata.ts:18-32 and transcript-entry-lines.ts:9-14 - the rows and the error case
- src/session/transcript/transcript-turn-section.ts:36 - the turn's Utterance line, written from TranscriptTurn rather than through TranscriptEntryLines
- src/session/views/hooks/useRecording.ts:15-23 and 66-80, and SessionPanel.tsx:79 - the port, the call and runTurn
- src/session/models/panel-state.ts:10-15 and panel-action.ts:11-15 - the entries and actions gaining transcriptionMs
