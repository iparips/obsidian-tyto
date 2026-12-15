---
created: 2026-12-14
updated: 2026-12-14
---

# Model: Provider, Dates And Sweeps

Model's fourteen files, less search-section.ts, which [03-prompt.md](03-prompt.md) covers. Paths are under src/model.

## Findings And Their Fixes

| File                                                           | Finding                          | Fix                                                           | Gain        |
| -------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------- | ----------- |
| providers/mistral-provider.ts                                  | security, line 105               | fallow next-line ignore: API_BASE plus a literal path, per D3 | S (D3)      |
| providers/mistral-provider.ts                                  | complete, 28 lines               | Extract buildPayload                                          | R           |
| providers/mistral-provider.ts                                  | complete, 5 params               | OfferedTools, per 09-model-request.md                         | R, C (D4.1) |
| providers/mistral-provider.ts                                  | loop, line 85                    | Suppress                                                      | S (D4.6)    |
| providers/mistral-provider.ts                                  | max-depth, line 115              | Extract failureOf from request's catch                        | R           |
| providers/server-sent-events.ts                                | two loops, two depths            | Suppress                                                      | S (D4.6)    |
| providers/models/stream-timing.ts                              | three classes                    | Suppress                                                      | S (D4.3)    |
| providers/models/chat-message.ts                               | constructor, 5 params            | Suppress                                                      | S (D4.4)    |
| providers/models/tool-call.ts                                  | 124 lines; numberArgument unused | Delete numberArgument; checked to leave 120 counted lines     | M           |
| history/history-abridger.ts                                    | TURN_SIZE_CAP unused export      | Drop its export                                               | M           |
| model-request.ts                                               | constructor, 9 params            | Four parts, per 09-model-request.md                           | R, C (D4.1) |
| relative-date-resolver.ts                                      | two classes                      | UnresolvedDate to its own file                                | R           |
| relative-date-resolver.ts, calendar-span.ts, resolved-date.ts  | hasFailed unused or untested     | Delete hasFailed                                              | R, M        |
| calendar-span.ts                                               | constructor, 5 params            | Store phrase, unit, first and last; describe writes the text  | R, C        |
| prompt/system-prompt-sections/models-role.ts, skill-section.ts | function length                  | models-role split, skill-section suppressed, per 03-prompt.md | R, S (D4.5) |

## mistral-provider.ts

| Today                                                              | New                                                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| complete(messages, tools, signal?, listener?, toolChoice = 'auto') | complete(messages, offered, signal?, listener?)                                      |
| complete builds the payload inline, 28 lines                       | private buildPayload(messages, offered) returns the body object; complete sends it   |
| request's catch maps an abort or an error inline                   | private static failureOf(step, error) returns cancelled or failure; catch returns it |

buildPayload keeps the comment about dropping a message that says nothing, and the reasoning_effort spread. failureOf keeps the comment that an abort is the user stopping the turn.

complete's new signature, and OfferedTools, are in [09-model-request.md](09-model-request.md). Commit 7 lands buildPayload and failureOf on today's signature; commit 18 changes what buildPayload reads.

## CalendarSpan

| Today                                                                       | New                                                                    |
| --------------------------------------------------------------------------- | ---------------------------------------------------------------------- |
| CalendarSpan(phrase, name, first, last, weeks)                              | CalendarSpan(phrase, unit, first, last)                                |
| name: text each factory writes, such as "a month, not a day: November 2026" | private nameOf(): a switch on unit, writing today's three texts        |
| weeks: text each factory writes, or '' for a year                           | private weeksOf(): '' for a year, else the ISO weeks of first and last |
| ofMonth, ofRolling and ofYear build the two texts                           | each passes its unit and its two dates                                 |

`type SpanUnit = 'month' | 'year' | 'rolling'`, in calendar-span.ts and not exported. Gain R and C: the fields say what the span is rather than holding rendered text, and the wording of a span now changes in one method rather than in the factory that built it. Rolling's weeks run to today, which is its last, so one weeksOf serves month and rolling. describe's output is unchanged byte for byte: relative-date-resolver.test.ts's month, year and rolling cases, and harness-tools-resolve-date.test.ts, assert the full text.

## The Date Values

| Today                                                                   | New                                                                   |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| relative-date-resolver.ts holds UnresolvedDate and RelativeDateResolver | unresolved-date.ts holds UnresolvedDate; the resolver file imports it |
| hasFailed on ResolvedDate, CalendarSpan and UnresolvedDate              | Deleted from all three                                                |

DateToolService narrows by `switch (resolution.kind)`, and no production code calls hasFailed on a date. The predicate is a second, unused way to ask the same question, and the code-generation skill keeps a narrowing predicate only where a caller reaches a state's fields through it. The union's comment changes to say the switch on kind narrows. relative-date-resolver.test.ts's helper at line 26 narrows by kind instead: setup, not an assertion.

model's root holds 8 files after the move.

## Tests

- mistral-provider.test.ts, 426 counted lines, splits in two. mistral-provider.test.ts keeps transcribing, completing chat, usage, non-2xx and cancelling, today's describes at 92 to 332. mistral-provider-stream.test.ts takes `when the chat reply streams`, 333 onwards. The response builders and RecordingListener at lines 9 to 77 move to src/testUtils/model/mistral-responses.ts.
- history-turn.test.ts line 99's 22-line test: a describe-level `answerCall(id, sources)` builds the answer_from_search ToolCall that test and its neighbour at line 123 each spell out. Gain C.
