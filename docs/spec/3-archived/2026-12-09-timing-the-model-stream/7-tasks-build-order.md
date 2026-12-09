---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Build Order

Five commits, each green under bun run typecheck and bun run test. The plugin streams from the second; the figures reach the transcript from the fourth.

## 1. The timing types and the listener

- StreamTiming and its three states, StreamChunkKind and ChatStreamListener, per [5-design-interfaces-model.md](5-design-interfaces-model.md).
- ChatProvider.complete gains the optional listener. RetryingChatProvider and AccountFailureBreaker forward it, with their tests from [unit-tests/5-eval-suite.md](unit-tests/5-eval-suite.md).
- Nothing calls the listener yet, so behaviour is unchanged.

## 2. MistralProvider streams

- ServerSentEvents, MistralReplyAssembler, MistralMapper's stream wire types and getChunkKind, and complete reading the stream.
- Move every chat case in mistral-provider.test.ts to the streamed helper, then add the cases in [unit-tests/2-model.md](unit-tests/2-model.md).
- Run a turn against the real API before moving on: [4-acceptance-criteria.md](4-acceptance-criteria.md)'s first check. A wrong guess about the stream shows here, before anything is built on it.

## 3. The stopwatch reaches the step

- ReplyStopwatch, ModelService passing it, ProviderCall.streamTiming and its two getters, TranscriptRepository.recordCallEnded's new parameter.
- Tests from [unit-tests/3-engine.md](unit-tests/3-engine.md) and the ProviderCall and TranscriptRepository cases in [unit-tests/4-session.md](unit-tests/4-session.md).

## 4. The transcript names the times

- TokenRate, StreamMedians, TranscriptCallLine.describeWait, the Call line, the no-reply line and the Model time row, per [5-design-rendering.md](5-design-rendering.md).
- The rest of [unit-tests/4-session.md](unit-tests/4-session.md).
- The architecture page's replacement text from 5-design-rendering.md.

## 5. The eval summary names the medians

- RunRecord.providerCalls, TurnDriver filling it, aRunRecord's default, SummaryMarkdown's line.
- SummaryMarkdown's cases in [unit-tests/5-eval-suite.md](unit-tests/5-eval-suite.md), and the evals doc's replacement sentence.
