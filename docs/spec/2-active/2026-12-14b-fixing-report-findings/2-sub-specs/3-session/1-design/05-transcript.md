---
created: 2026-12-14
updated: 2026-12-14
---

# Transcript

## The Record Values

transcript-record.ts holds five classes: TranscriptPart, StepRange, ProviderCall, RecordedTurnStep and RecordedEnding. Each moves byte for byte to its own file under a new transcript/models/record/ folder, named for the class.

| Today                                            | New                                                                                                                      |
| ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| transcript/models/transcript-record.ts           | record/transcript-part.ts, step-range.ts, provider-call.ts, recorded-turn-step.ts, recorded-ending.ts                    |
| RecordedTurnStep.partNamed, called by tests only | deleted; transcript-repository.test finds the part with parts.find                                                       |
| TranscriptSession exported, read only in file    | export kept: TranscriptSourceBuilder and the tests now build it with settings                                            |

StepRange.isEmpty and extendedTo are called in production, by transcript-turn-section.ts and transcript-repository.ts. Sub-spec 1's type-aware fallow clears both, so neither takes a comment.

## Grouping The Record (D3.4)

RecordedTurnStep's nine constructor parameters group by when each is set and which part of the transcript reads it. Each with method today repeats all nine.

| Today, on RecordedTurnStep                   | New value (record/)                                | Set                                         | Read by                                  |
| -------------------------------------------- | -------------------------------------------------- | ------------------------------------------- | ---------------------------------------- |
| turn, step                                   | StepPosition(turn, step)                           | when the step opens                         | the turn filters and sections            |
| history, progressLines                       | StepRanges(history, progressLines)                 | opens; progressLines extended as lines land | TurnStepHistoryReader, the Harness block |
| parts, budget, earlierTurnsSent              | RecordedRequest(parts, budget, earlierTurnsSent)   | once, when the step opens                   | TranscriptStepRequest, earlier turns     |
| charge, providerCall                         | RecordedResponse(charge, providerCall)             | later, by withCharge and withProviderCall   | TranscriptStepResponse, the metadata     |

```typescript
// src/session/transcript/models/record/recorded-turn-step.ts
constructor(readonly position: StepPosition, readonly ranges: StepRanges,
  readonly request: RecordedRequest, readonly response: RecordedResponse)
withProgressLines(progressLines: StepRange): RecordedTurnStep  // via ranges.withProgressLines
withCharge(charge: StepCharge): RecordedTurnStep                // via response.withCharge
withProviderCall(providerCall: ProviderCall): RecordedTurnStep  // via response.withProviderCall
// record/recorded-response.ts: what a step opens with, before either is charged.
static none(): RecordedResponse
```

TranscriptSource's seven group the same way: steps, endings and parts are what TranscriptRepository recorded, and settings joins the session, since the metadata table is the only reader of either and reads both.

| Today, on TranscriptSource       | New                                                                                |
| -------------------------------- | ---------------------------------------------------------------------------------- |
| session, settings                | session: TranscriptSession, which gains settings                                   |
| entries, chatHistory             | unchanged                                                                          |
| steps, endings, parts            | record: TranscriptRecord(steps, endings, parts) (new), in record/transcript-record.ts |
| stepsOfTurn, endingOfTurn        | move to TranscriptRecord, which holds what they read                               |

Gain, Change: a field added to a step goes in the one group that owns it, not in four nine-argument lists, and each transcript block reads the one group it writes from. Readers change from step.turn to step.position.turn and the like: about 33 sites in src/session and src/testUtils, and transcript-documents.ts's aStep, which gains an optional turn so the tests building turn 1 use it rather than the constructor. TranscriptRepository.recordCall came to 21 lines with the groups, so opening a step's ranges moves into a private openRanges(historyLength).

## StreamMedians, For Sub-spec 5

| Today                                                                  | New                                                                 |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------- |
| TranscriptMetadata.streamMedians builds firstAnswer and rate, then joins | maps StreamMedians.of(calls).describeFigures() to ", piece" and joins, as today |
| summary-markdown.ts lines 59 to 67 build the same two pieces           | unchanged here; sub-spec 5's C13 calls describeFigures once this merges    |

```typescript
// src/session/transcript/models/stream-medians.ts, the path sub-spec 5 imports.
// Each median as the transcript and summary.md phrase it, left out where no call reached it.
describeFigures(): string[]
```

Gain, Change: how a median is phrased is one method, read by both documents. stream-medians.ts keeps its path and gains imports of Seconds and TokenRate.

## The Turn Step

TranscriptTurnStep.build takes six parameters, and the file is 126 lines holding the Request, Response and Harness blocks with their helpers.

| Today                                                       | New                                                                                  |
| ----------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| static build(step, history, progressLines, ending, skills, repeats) | TranscriptTurnSection.build makes new TranscriptTurnStep(this.skills, repeats) per turn; build(step, history, progressLines, ending) |
| request, requestLines, turnBudgetLines, toldSuffix, PART_LABELS | TranscriptStepRequest (new), built by TranscriptTurnStep's constructor from skills: lines(step, sent) |
| response, responseLines, saidNothing, chargedNothingRecorded, toolCallLines, both reply constants | TranscriptStepResponse (new), built by TranscriptTurnStep's constructor from repeats: lines(answered, charge, providerCall) |
| isModelText, read by request and response                   | TranscriptStepResponse.isFromModel(message), true for a call or the model's text; request keeps what it is not |
| harness                                                     | stays on TranscriptTurnStep                                                          |
| blockUnder here and in transcript-earlier-turns.ts           | FencedListItem.of(item, language, body) (new), read by all three                     |
| TurnStepHistory exported, used only here                     | moves to turn-step-history-reader.ts, which returns it                               |

Gain, Find: each block is a class named for the heading it writes, and the test files already split the same way, transcript-step-request and transcript-step-response. Change for FencedListItem: how a block nests under a list item is one place, clearing the clone.

The request today filters on !hasToolCalls() && !isModelText; isFromModel is hasToolCalls() || isModelText, so the request's filter becomes !isFromModel, the same set by De Morgan.

## The Turn Section

transcript-turn-section.ts is 126 lines and its step method 21. Eight of its methods read only the source's history and steps, never the progress lines or skills it also holds.

| Today                                                                 | New                                                                              |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| slice, tail, nextStepStartsAt, answered, harnessNotesAfter, callsOf, closesWithTheModelsOwnWords, lastModelNoteAt, isModelText, resultsByCallId | TurnStepHistoryReader (new), built in TranscriptTurnSection's constructor from its source: getHistoryOf(step, next, ending), getCallsOf(step, next) |
| step(step, steps, at, repeats), ending from at === steps.length - 1   | step(step, next, turnStep): ending is next ? null : the turn's, the same test     |
| setup, previousTurnEndedAt, progressLinesOf                           | stay                                                                             |

Gain, Find: which slice of the chat history a step is written from is one class, named for it, apart from how the section is laid out. Its methods are a collaborator split by the signal of a constructor field one half never reads.

## Smaller Fixes

| File                        | Today                               | New                                                             |
| --------------------------- | ----------------------------------- | --------------------------------------------------------------- |
| repeated-calls.ts           | CallsOfStep and RepeatedCalls       | calls-of-step.ts holds CallsOfStep                              |
| transcript-turn-step.ts     | harnessNotes lambda, line 109, untested | a test of a session's last step with a retarget note         |
| transcript-entry-lines.ts   | of: 29 lines, an 11-kind switch      | unchanged, suppressed per D3.3                                  |
| text-diff.ts                | while and for loops over two indices | unchanged, suppressed per D3.5                                  |

Gain, Find for calls-of-step.ts. Test for the harness note: the line is reachable only from a session whose last step was followed by a system message.
