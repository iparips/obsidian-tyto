---
created: 2026-12-14
updated: 2026-12-14
---

# Handoffs: Other Sub-specs' Files And Union Members

What this sub-spec edits outside its eight packages, and which unused findings are D5's.

## Edits In Other Sub-specs' Files

Each is a call site or an import, which the parent's assumption resolves by hand at merge. None reshapes logic.

| File                                                        | Owner | Edit                                                                                                                     |
| ----------------------------------------------------------- | ----- | ------------------------------------------------------------------------------------------------------------------------ |
| src/engine/tools/search-tools-service.ts                    | 2     | requestOf builds a GrepNarrowing; GrepRequest and GrepHits imported from '../../search', TagListing from its models path |
| src/engine/turn/paths-returned-by-vault-repository.ts       | 2     | SearchHit imported from '../../search', in commit 8 with the move                                                        |
| src/engine/tests/harness-tools-open.test.ts                 | 2     | SearchHit import repointed in commit 8; two SearchHits built with a MatchTally in commit 11                              |
| src/engine/tests/paths-returned-by-vault-repository.test.ts | 2     | Import repointed in commit 8; aHit builds with a MatchTally in commit 11                                                 |
| src/engine/note-binding/note-opener.ts                      | 2     | Not edited here: sub-spec 2 switches hasEditor to MarkdownViews.findShowing                                              |

### Under D4.1 only

| File                                                                                        | Owner | Edit                                                                                                                                                                                         |
| ------------------------------------------------------------------------------------------- | ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| src/engine/turn/model-service.ts                                                            | 2     | ask passes `OfferedTools.of(schemas, toolChoice)`                                                                                                                                            |
| src/engine/tests/conversation-turn-runner-endings.test.ts                                   | 2     | Mocks at 150 and 263 read `offered.choice`; 163's destructuring reads offered.schemas and offered.choice; 169 and 307 read `[1].choice` where they read index 4                              |
| src/engine/tests/edit-engine-unbound.test.ts line 154, edit-engine-harness.test.ts line 981 | 2     | `mock.calls[0][1].schemas` in place of `mock.calls[0][1]`                                                                                                                                    |
| src/testUtils/evals/provider/retrying-chat-provider.ts, account-failure-breaker.ts          | 5     | complete takes and forwards OfferedTools                                                                                                                                                     |
| src/testUtils/evals/provider/tests/retrying-chat-provider.test.ts                           | 5     | Calls pass `OfferedTools.of([])`; the 'none' test at 86 to 96 passes `OfferedTools.of([], 'none')`, and its expected call lists and line 127's hold the OfferedTools in place of two entries |
| src/testUtils/evals/provider/tests/account-failure-breaker.test.ts                          | 5     | Calls pass `OfferedTools.of([])`; lines 54 and 56 pass and expect `OfferedTools.of([], 'none')`                                                                                              |

The signal and listener keep positions 2 and 3, so every mock reading them is untouched. Six expected values change their expression, not their claim: conversation-turn-runner-endings.test.ts 165, 169 and 307, retrying-chat-provider.test.ts's two at 93 and 127, and account-failure-breaker.test.ts 56. The build's self-review lists each for the user.

## Suppressions Sub-spec 6 Lands

Listed in [7-suppressions.md](7-suppressions.md).

## fallow Comments This Sub-spec Lands

- mistral-provider.ts's fetch: a next-line security ignore saying the origin is API_BASE and both callers pass a literal path (D3).
- skill-repository.ts and agents-md-repository.ts readFile: a clone ignore naming the other copy, if D4.2 is answered suppress.

## Union Members For D5

fallow reports these unused because each is reached through a union. Sub-spec 1's type-aware mode should clear them; any it leaves gets a fallow-ignore comment naming the union and its caller.

| Member                                              | Caller                                                                                                    |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| UnresolvedDate.kind, CalendarSpan.kind              | engine/tools/date-tool-service.ts's switch                                                                |
| NoChunkArrived, NoAnswerArrived, AnswerArrived kind | session/transcript/models/transcript-record.ts line 52                                                    |
| Failure.wasCancelled, Cancelled.wasCancelled        | session/views/SessionPanel.tsx line 94 and testUtils/evals/run/panel-recorder.ts line 67, through Outcome |
| SearchHit.describePath                              | SearchReport.rows                                                                                         |
| GlobMatches.wasTrimmed                              | SearchReport.trimmedLine, through GlobMatches or GrepHits                                                 |

The date classes' hasFailed are not here: nothing calls them, so [3-model.md](3-model.md) deletes them.
