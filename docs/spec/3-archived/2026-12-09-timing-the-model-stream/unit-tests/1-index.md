---
created: 2026-12-09
updated: 2026-12-09
---

# Timing The Model Stream: Unit Tests

The plan for every production method the design changes, one file per package.

- [2-model.md](2-model.md) - MistralProvider.complete, which covers the event reader, the assembler and the chunk kind through one fetch
- [3-engine.md](3-engine.md) - ReplyStopwatch and ModelService, driven through the engine and read off the transcript
- [4-session.md](4-session.md) - ProviderCall, StreamMedians, the Call line, the no-reply line, the Model time row and TranscriptRepository.recordCallEnded
- [5-eval-suite.md](5-eval-suite.md) - SummaryMarkdown, TurnDriver and the two provider wrappers

ServerSentEvents, MistralReplyAssembler and MistralMapper.getChunkKind have no test file of their own. Each exists only to serve complete, and a fetch returning a hand-written event stream exercises them as the API does. Split a case out only where it cannot be stated as a stream.

TokenRate.of is covered through the Call line and the summary rather than a file of its own: 146.67 reads 147 tok/s in both.
