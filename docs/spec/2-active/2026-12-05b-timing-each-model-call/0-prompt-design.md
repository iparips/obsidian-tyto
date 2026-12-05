---
created: 2026-12-05
updated: 2026-12-05
---

# Design Prompt

Paste the block below into a fresh session to design this spec.

```text
Design docs/spec/2-active/2026-12-05b-timing-each-model-call. This is design only: write no production code and change nothing under src/.

Read 1-index.md, 2-requirements.md, 3-decisions.md and 4-acceptance-criteria.md, in that order. D1, D2 and D3 are decided; implement them, do not reopen them. D1: the transcription call is timed and its duration renders on the utterance entry. D2: each step names prompt and completion tokens on the same line as its duration. D3: the metadata row names count, total, median and slowest of the chat calls. Record any design decision of your own in 3-decisions.md under Design.

The change: every turn step records the wall-clock duration of its provider call, failed and cancelled calls included, and the transcript renders it. Each step also names its prompt and completion tokens, the metadata table gains a summary row, and the transcription call is timed.

Load the sdd skill and follow references/design-conventions.md, plus CLAUDE.md, docs/developer/architecture/1-overview.md and docs/developer/architecture/5-asking-the-model.md. Drop the logging section: nothing here logs, the transcript is the record. Read docs/developer/architecture/2-vocabulary.md before naming anything a turn, a turn step or a progress line.

Verify before trusting, as read on 2026-12-05:
- MistralProvider.request (src/model/providers/mistral-provider.ts) is the single fetch both transcribe() and complete() go through, and complete() keeps only choices[0].message, discarding usage.
- ModelService.askModel (src/engine/turn/model-service.ts) calls recordCall before complete() and nothing after it.
- TranscriptRepository.recordCharge amends the open step after the call through RecordedTurnStep.withCharge; no other post-call amendment exists.
- TranscriptTurnStep.response renders "no reply recorded: the provider call did not return" on a failed call, and a Spend line only where a charge was recorded.
- The transcription call runs from useRecording (src/session/views/hooks) through ports.transcribe, wired in src/wiring/session-panel-props-builder.ts, with no turn open.
- Recorded steps do not survive a restore; RestoredCounts carries counts only.
- No test or eval compares a whole transcript byte for byte.

The question with teeth is where the clock sits. The provider knows the HTTP boundary and sees usage; ModelService knows the step and the cancellation. Say which one measures, how the duration and usage reach RecordedTurnStep without the provider learning about transcripts, and how a test fixes the clock. Then say which existing line the duration shares, per the per-step line budget in the archived spec 2026-09-18d-a-transcript-that-diagnoses.

Second: how the transcription duration reaches the utterance's transcript entry from the view hook without the view importing session internals.

Plan unit tests beside src/session/transcript/tests and src/model/providers/tests, using the fakes in src/testUtils. Run bun run test and bun run lint, not bun run verify: verify reformats the whole repo.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
