---
created: 2026-12-10
updated: 2026-12-10
---

# References

- [../2-requirements.md](../2-requirements.md) - the levels, the follow-up cases and the scenarios
- [../3-decisions.md](../3-decisions.md) - D1 to D9, and the design's assumptions

## The Marks

- src/model/providers/models/chat-message.ts:38-40 and 54-56 - toolCallRefusal and isRefusal, the refusal mark in memory
- src/session/models/session-snapshot.ts:30-37 - StoredMessage, and the comment saying a refusal is rebuilt plain
- src/session/models/session-snapshot.ts:42-53 - StoredMessages.of, writing four fields, beside which ofHistory goes
- src/session/models/session-snapshot.ts:57-62 - StoredMessages.toMessage, beside which toHistory goes
- src/session/session-repository.ts:8 - the messages field, giving way to the prefix and the turns
- src/session/session-repository.ts:16-21 - restored, taking a SessionHistory
- src/session/session-repository.ts:43-53 - currentTurnNumber and its comment, now counting turns
- src/engine/turn/turn-runner-factory.ts:94 - where the turn number is read for a new turn
- src/engine/turn/turn-repository.ts:14-18 - TurnRepository, renamed CurrentTurnRepository, with its file and src/engine/tests/turn-repository.test.ts
- the rename's other sites: src/engine/tool-dispatcher.ts, tools/note-edit-tool.ts, tools/harness-result.ts, turn/conversation-turn-runner.ts, turn/model-service.ts, turn/paths-returned-by-vault-repository.ts, turn/turn-runner-factory.ts and turn/tool-call-executor.ts, docs/developer/architecture/4-the-turn.md and 5-asking-the-model.md, and docs/spec/1-ideas/2026-12-09b-idea-harness-review/4-ideas-6-to-10.md
- src/session/session-repository.ts:39-41 - chatHistory, now flattening the prefix and the turns
- src/session/session-repository.ts:55-57 - appendChatMessage, now adding to the open turn
- src/session/session-snapshot-factory.ts:28 - the messages mapping
- src/wiring/session-panel-props-builder.ts:85, 93 and 94 - the restore: reading the messages, building the repository, and counting the restored messages
- src/engine/edit-engine.ts:48 - the utterance appended before the turn runs, which becomes startTurn
- src/engine/edit-engine.ts:53-57 - a runner that failed to build
- src/engine/turn/conversation-turn-runner.ts:45-48 - recordEndingAndGetResult, the one place a turn's ending is recorded
- src/engine/turn-ending-service.ts:17-21 - TurnEndingService, holding SessionRepository
- src/engine/turn/model-service.ts:62-65 - correctAnswer, appending a plain user message

## Abridging

- src/engine/turn/model-service.ts:35-56 - askModel
- src/engine/turn/model-service.ts:40 - recordCall passed request.chatHistory.length, which becomes the stored length
- src/engine/turn/model-service.ts:73-85 - requestForModel, reading chatHistory
- src/engine/turn/model-service.ts:111-121 - recordCall
- src/model/prompt/model-request-parts.ts:17-25 - asMessagesAround, unchanged, now given the abridged history
- src/model/model-request.ts:18 - chatHistory, now the abridged history
- src/engine/turn/tool-call-executor.ts:97-100 - refuse, storing a refusal
- src/engine/tool-call-outcome.ts:33-36 - buildChatMessage, storing a refusal from a tool
- src/engine/tools/model-answer.ts:13-15 - the sources argument the sources line reads

## Transcript And Prompt

- src/session/transcript/transcript-repository.ts:50-66 - recordCall
- src/session/transcript/models/transcript-record.ts:76-130 - RecordedTurnStep and its three with methods
- src/session/transcript/transcript-turn-section.ts:26-43 - build, where the earlier turns block goes
- src/model/prompt/system-prompt.ts:31-41 - the section order
- src/model/prompt/system-prompt-sections/dictation-section.ts:3-14 - the section the statement follows
- src/model/prompt/tests/fixtures/release-3-prompt.txt:56-61 - the dictation lines the fixture ends on, with no trailing newline

## Eval Cases

- src/testUtils/evals/case/case-groups.ts:3-4 - WHEN_KEYS and THEN_KEYS
- src/testUtils/evals/case/eval-case.ts:14 - utterance
- src/testUtils/evals/case/eval-case.ts:42-46 and 64-67 - CaseExpectations and ConversationExpectations
- src/testUtils/evals/case/eval-case-parser.ts:55 and 81-85 - ThenParser.parse called, and parseUtterance
- src/testUtils/evals/case/then-parser.ts:19-32 - ThenParser.parse
- src/testUtils/evals/case/conversation-parser.ts:13-20 - the conversation keys, gaining reply
- src/testUtils/evals/run/turn-driver.ts:34-65 - drive, sending one utterance
- src/testUtils/evals/run/turn-driver.ts:72 - PanelRecorder built with the utterance
- src/testUtils/evals/run/run-record.ts:18-35 - RunRecord
- src/testUtils/evals/run/panel-recorder.ts:19-31 - the constructor dispatching the first utterance
- src/testUtils/evals/check/case-checker.ts:12-24 - check
- src/testUtils/evals/check/tool-call-check.ts:9 and src/testUtils/evals/check/conversation-check.ts:7 - the two check signatures
- src/testUtils/evals/check/checked-assertion.ts:2 - AssertionSection
- src/testUtils/evals/page/case-section.ts:34, src/testUtils/evals/results/run-log.ts:33 and src/testUtils/evals/report/failure-report.ts:18 - the utterance printed
- src/testUtils/evals/eval-config.ts:21 - EVAL_GROUP_ORDER
- src/testUtils/evals/eval-case-builder.ts:10 - the builder's default utterance
- src/testUtils/evals/case/tests/eval-case-parser.test.ts:80, results/tests/run-log.test.ts:24 and report/tests/failure-report.test.ts:13 - test literals setting utterance, each becoming utterances
- src/testUtils/evals/case/tests/eval-case-parser.test.ts and run/tests/eval-settings.test.ts - YAML documents with when: { utterance }, each becoming a list
- evals/cases, every group - the ten when.utterance cases, each becoming a list of one
- src/testUtils/evals/eval-case-builder.ts:17 - the expectations literal, gaining turns: new Map()
- src/testUtils/evals/run-record-builder.ts:7-20 - aRunRecord, gaining turns, defaulted to one turn built from its own calls, turnSteps, result and answers
- src/testUtils/evals/check/tests/conversation-check.test.ts:19, 27, 42 and 52, case-checker.test.ts:67 and 78, case/tests/eval-case-parser.test.ts:87 and 129, results/tests/results-folder.test.ts:254 and check/tests/vault-check.test.ts:31 - test literals of CaseExpectations or ConversationExpectations, each gaining turns or reply: null
- evals/cases/questions-about-my-notes/challenges-last-month.yaml and massage-therapist.yaml - the questions the follow-ups open on
- evals/cases/working-with-lists/plan-call-grandma.yaml - the scripted choose_note for the plan
