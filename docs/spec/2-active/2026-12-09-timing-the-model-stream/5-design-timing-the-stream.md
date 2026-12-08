---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Design

## Goal

MistralProvider (Model) streams each chat reply and tells a per-call ReplyStopwatch (Engine, new) as each chunk arrives. ModelService (Engine) records the stopwatch's StreamTiming (Model, new) on the step's ProviderCall (Session), whatever the call returned, and the transcript and the eval summary render it.

## Behaviour Change

| Concern                | Today                                 | New                                                                   |
| ---------------------- | ------------------------------------- | --------------------------------------------------------------------- |
| Request                | One JSON body                         | stream: true, read as server-sent events until data: [DONE]           |
| What complete returns  | Outcome of ChatTurn                   | The same, assembled from the deltas                                   |
| ChatProvider.complete  | messages, tools, signal               | Gains an optional fourth parameter, a ChatStreamListener              |
| Clock                  | ModelService, either side of complete | ModelService, plus a ReplyStopwatch it builds per call                |
| ProviderCall           | durationMs, usage                     | Gains streamTiming, never null: no chunk arriving is a named state    |
| Cancelled call         | Duration only                         | Duration plus the times it reached                                    |
| Call line              | Call: 3.4 s, tokens                   | Call: 3.4 s, first answer 1.2 s, 147 tok/s, tokens                    |
| No-reply line          | ... did not return after 5.0 s        | ... did not return after 5.0 s, first answer 2.0 s, where one arrived |
| Model time row         | count, total, median, slowest         | The same, then the median first answer and median output rate         |
| summary.md             | Verdicts and broken assertions        | Gains one line of medians across every call in the run (D4)           |
| RunRecord              | No per-call figures                   | Gains providerCalls, read off the run's TranscriptRepository          |
| Eval provider wrappers | Pass messages, tools, signal          | Pass the listener too                                                 |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Runner as ConversationTurnRunner [Engine]
    participant Model as ModelService [Engine]
    participant Watch as ReplyStopwatch [Engine, new]
    participant Provider as MistralProvider [Model]
    participant Events as ServerSentEvents [Model, new]
    participant Assembler as MistralReplyAssembler [Model, new]
    participant Transcript as TranscriptRepository [Session]

    Runner->>Model: askModel
    alt "Today"
        Model->>Provider: complete(messages, tools, signal)
        Provider-->>Model: Outcome of ChatTurn, parsed from one JSON body
        Model->>Transcript: recordCallEnded(durationMs, usage)
    else "New"
        Model->>Watch: new ReplyStopwatch(nowMsFn) [new]
        Model->>Provider: complete(messages, tools, signal, stopwatch)
        Provider->>Watch: markRequestSent [new]
        Note over Provider,Watch: Marked per attempt, so a retry back-off is not counted as waiting
        loop "Each data event until DONE"
            Provider->>Events: readData [new]
            Events-->>Provider: one event's JSON
            Provider->>Watch: markChunkArrived(kind) [new]
            Provider->>Assembler: addChunk [new]
        end
        alt "Stream ended"
            Provider->>Assembler: buildChatTurn [new]
            Assembler-->>Provider: ChatTurn with usage
            Provider-->>Model: Success of ChatTurn
        else "Aborted or failed mid-stream"
            Note over Provider: The read rejects inside the existing try, so the existing catch maps it
            Provider-->>Model: Cancelled or Failure
        end
        Model->>Watch: getTiming [new]
        Watch-->>Model: StreamTiming
        Note over Model,Watch: Read on every outcome, so a cancelled call keeps what it reached
        Model->>Transcript: recordCallEnded(durationMs, usage, streamTiming)
    end
```

Arrows: uses-relationship (client to supplier).

## Where The Times Are Measured

D5 settles it. The provider classifies chunks and holds no clock; ModelService owns the clock through a ReplyStopwatch it builds per call and hands to complete beside the signal.

ChatTurn does not carry the times. A cancelled or failed call returns no ChatTurn, so times carried on it would vanish in exactly the case the requirements keep them. The stopwatch survives every outcome because ModelService holds it.

ProviderCall gains a StreamTiming, which is never null. No chunk arriving is NoChunkArrived (Model, new), so a step with nothing to say reads as it does today without a nullable field. ProviderCall derives the two rendered figures:

- getFirstAnswerMs: the AnswerArrived state's first answer, otherwise null.
- getOutputTokensPerSecond: completion tokens over lastChunkMs minus firstTokenMs. Null without usage, with no chunk, or when the interval is zero, which is what a buffered body produces.

## What Counts As An Answer Chunk

MistralMapper.getChunkKind (Model, new) returns answer when the delta carries text or a tool call, per D2. Mistral's reasoning docs show thinking arriving as a content list of thinking-typed chunks, then plain strings once the answer starts. The first chunk is usually role-only with empty content, which is other.

A delta's text is read through the existing contentOf, so a thinking chunk is dropped in one place for both the assembled reply and the classification.

## Tool Call Deltas

Mistral's OpenAPI DeltaMessage gives a tool call an optional id, an index defaulting to 0, and arguments as a string or an object. Its docs do not say whether a call arrives whole. The assembler handles both: a fragment carrying an id starts a new call, and one without continues the most recent call, appending a string argument. An object argument is stringified, so MistralMapper.toChatTurn parses it as today.

## Logging

No log points. The plugin writes no console log; the transcript is the record a failed turn is filed as, and it carries every new figure.

## Out Of Scope

- First token in the transcript. It is recorded, and the rate divides by it, but the lines name only what the comparison's columns name.
- Reusing StreamMedians in TranscriptMetadata.modelTime's own median. A tidy-up of the existing path, for its own commit.
- The report page and results.json. summary.md is what fills the comparison.
- Retrying a stream that fails part way. A failure after the first chunk is a failure, as a failed body is today.

## References

- [2-requirements.md](2-requirements.md), [3-decisions.md](3-decisions.md), [5-design-interfaces-model.md](5-design-interfaces-model.md), [5-design-interfaces-callers.md](5-design-interfaces-callers.md), [5-design-rendering.md](5-design-rendering.md), [unit-tests/1-index.md](unit-tests/1-index.md)
- src/model/providers/mistral-provider.ts:35 complete, :68 request, :97 parseResponse
- src/model/providers/mistral-mapper.ts:4 ApiToolCall, :72 contentOf, :80 textOf
- src/model/providers/types.ts:13 ChatProvider.complete
- src/engine/turn/model-service.ts:41 startedAtMs, :42 complete, :95 recordCallEnded
- src/session/transcript/models/transcript-record.ts:50 ProviderCall
- src/session/transcript/transcript-repository.ts:78 recordCallEnded
- src/testUtils/evals/provider/retrying-chat-provider.ts:19, account-failure-breaker.ts:17 complete
- Mistral OpenAPI at docs.mistral.ai/openapi.yaml: ChatCompletionRequest.stream, CompletionChunk, DeltaMessage, ToolCall, FunctionCall
- Mistral docs, Reasoning, Streaming: thinking as a chunk list, then plain strings
