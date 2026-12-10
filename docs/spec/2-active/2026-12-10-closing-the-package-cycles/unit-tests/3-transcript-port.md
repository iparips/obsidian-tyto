---
created: 2026-12-10
updated: 2026-12-10
---

# Unit Tests: The Transcript Port And The Rest

Each passes a FakeTranscriptWriter in place of TranscriptRepository and reads its arrays. Every assertion keeps its intent; only what it reads changes.

| Test file                                        | Today reads                                | New reads                                                    |
| ------------------------------------------------ | ------------------------------------------ | ------------------------------------------------------------ |
| conversation-turn-runner-endings                 | recordedEndings kinds                      | endings kinds                                                |
| conversation-turn-runner-endings                 | recordedEndings[0].step is 19              | endings[0].callsBefore is 20                                 |
| conversation-turn-runner-endings                 | chatHistory at secondTurn.history.first    | chatHistory at endings[0].historyLength is "go ahead"        |
| conversation-turn-runner-answer-correction       | recordedEndings kinds                      | endings kinds                                                |
| edit-engine-missing-argument                     | recordedEndings kinds                      | endings kinds                                                |
| edit-engine-earlier-turns                        | recordedSteps[3].history.last              | calls[3].historyLength is chatHistory length - 1             |
| edit-engine-earlier-turns                        | recordedSteps[n].earlierTurnsSent          | calls[n].earlierTurnsSent                                    |
| edit-engine-call-timing                          | recordedSteps providerCall, ProviderCall   | callsEnded, WrittenCallEnd with the same arguments           |

The history.first and step reads were the repository's arithmetic on the engine's arguments. transcript-repository.test.ts already covers that arithmetic, so the engine tests now assert the arguments it works from.

## OpenedNoteWait.forOpen

The window goes and nothing else changes, so src/commands/tests/opened-note-wait.test.ts and command-runner.test.ts pass as they are. Neither passes the third constructor argument today.

## Changed With No New Test

- TurnProgressPublisher.silent() gains a fifth no-op: every test using it covers it.
- EngineFactory.build, buildHarnessTools and buildTurnFactory (Wiring) lose the window: src/wiring/tests/engine-factory.test.ts builds an engine through them and runs a turn.
- The constructors of ConversationTurnRunner, ModelService and TurnRunnerFactory (Engine Turn) change a parameter's type only: the compiler checks them.
- edit-engine-model-chosen.test.ts moves its retargets push to the turn-move slot. Its two assertions stand unchanged.
