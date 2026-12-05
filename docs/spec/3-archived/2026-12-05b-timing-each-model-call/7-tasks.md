---
created: 2026-12-05
updated: 2026-12-05
---

# Tasks

Four commits, each green on its own. The first two record and render nothing new, so a mistake in either shows up as a failing unit test rather than as a wrong transcript.

## Commit 1: usage on the reply

TokenUsage, ChatTurn.withUsage and MistralMapper.toTokenUsage (Model Providers), per [5-design-interfaces.md](5-design-interfaces.md). MistralProvider.complete reads data.usage beside choices[0].message.

Tests per [unit-tests/2-model-providers.md](unit-tests/2-model-providers.md). Nothing reads ChatTurn.usage yet, so every existing test passes unchanged.

## Commit 2: the call recorded on the step

- ProviderCall and RecordedTurnStep.withProviderCall (Session Transcript). withCharge and withProgressLines carry the field across.
- TranscriptRepository.recordCallEnded.
- The nowMsFn parameter on ModelService and TurnRunnerFactory (Engine Turn), and the clock reads around complete in askModel.
- aClock, and the nowMsFn option on anEngine (testUtils).

Tests per [unit-tests/3-session-transcript.md](unit-tests/3-session-transcript.md) for recordCallEnded, and [unit-tests/4-engine-and-panel.md](unit-tests/4-engine-and-panel.md) for askModel and aClock. Write the cancelled-mid-call case first: it fails if the clock is read after the outcome is handed back rather than straight after complete returns.

## Commit 3: the step and metadata lines

Seconds (Session Transcript), the Call line in TranscriptTurnStep.response, and the Model time row in TranscriptMetadata. The line shapes are in [5-design-rendering.md](5-design-rendering.md).

Tests per [unit-tests/3-session-transcript.md](unit-tests/3-session-transcript.md). The existing Spend assertions build steps with no ProviderCall, so they keep passing; one that fails means the no-call row stopped rendering as today.

## Commit 4: the transcription time

- transcriptionMs on the user and error entries and on the transcript and failed actions (Session Models).
- PanelReducer copies it onto the entry.
- The nowMsFn port in useRecording, and the transcriptionMs parameter on runTurnFn and SessionPanel.runTurn.
- The second line: TranscriptTurnSection beneath the utterance, TranscriptEntryLines beneath the error.

Tests per [unit-tests/3-session-transcript.md](unit-tests/3-session-transcript.md) for the entry lines and [unit-tests/4-engine-and-panel.md](unit-tests/4-engine-and-panel.md) for the reducer and the hook. The wiring passes no clock, so session-panel-props-builder.ts does not change.

## Verifying

bun run test and bun run lint after each commit. Not bun run verify, which reformats the whole repo; if it is run, commit that reformatting on its own, per CLAUDE.md.

The manual checks are in [4-acceptance-criteria.md](4-acceptance-criteria.md), against a real vault and a real API key.
