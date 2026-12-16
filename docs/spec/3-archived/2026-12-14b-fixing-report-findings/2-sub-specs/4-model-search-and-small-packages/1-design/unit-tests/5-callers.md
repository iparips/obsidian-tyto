---
created: 2026-12-14
updated: 2026-12-14
---

# Unit Tests: Changed Callers

A method whose body changes only to call a reshaped value or service. Each keeps its existing tests, reshaped where the design file named lists; none gains a case, since no branch is added.

| Method                                                           | Test file                                                                                                  | Design                                |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| ToolCallGate.offeredToolNames                                    | src/engine/tests/tool-call-gate.test.ts                                                                    | 09-model-request.md                   |
| PromptFactory.build                                              | src/model/prompt/tests/prompt-factory.test.ts                                                              | 09-model-request.md                   |
| ModelRequestFactory.build                                        | src/engine/turn/tests/model-request-factory.test.ts                                                        | 09-model-request.md                   |
| ModelService.ask                                                 | src/engine/turn/tests/conversation-turn-runner-endings.test.ts and endings-refused.test.ts                 | 09-model-request.md                   |
| ModelCaller.call                                                 | src/engine/turn/tests/model-caller.test.ts                                                                 | 09-model-request.md                   |
| RetryingChatProvider.complete, AccountFailureBreaker.complete    | src/testUtils/evals/provider/tests/retrying-chat-provider.test.ts, account-failure-breaker.test.ts         | 09-model-request.md                   |
| SearchToolsService.grep, reported, reportOf, requestOf           | src/engine/tools/tests/harness-tools-grep.test.ts and harness-tools-grep-span.test.ts                      | 10-grep-hits.md, 05-search.md         |
| NoteOpener.hasEditor                                             | src/engine/note-binding/tests/note-opener.test.ts                                                          | 06-small-packages.md, MarkdownViews   |
| SkillRepository.read and readBody, AgentsMdRepository.readFolder | src/skills/tests/skill-repository.test.ts, src/agents/tests/agents-md-repository-fallback.test.ts          | 06-small-packages.md, VaultFiles      |
| HarnessToolsService constructor, ToolCatalogue.isOffered         | src/engine/tools/tests/harness-tools-choose.test.ts, src/engine/tools/schemas/tests/tool-catalogue.test.ts | 07-handoffs.md, choiceOffered Deleted |

ToolCall.numberArgument is deleted with no test to change: nothing called it.
