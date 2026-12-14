---
created: 2026-12-14
updated: 2026-12-14
---

# Model: Provider, Dates And Sweeps

Model's fourteen files, less search-section.ts, which [2-prompt.md](2-prompt.md) covers. Paths are under src/model.

## Findings And Their Fixes

| File                                                           | Finding                                   | Fix                                                           | Gain        |
| -------------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------- | ----------- |
| providers/mistral-provider.ts                                  | security, line 105                        | fallow next-line ignore: API_BASE plus a literal path, per D3 | S (D3)      |
| providers/mistral-provider.ts                                  | complete, 28 lines                        | Extract buildPayload                                          | R           |
| providers/mistral-provider.ts                                  | complete, 5 params                        | OfferedTools                                                  | R, C (D4.1) |
| providers/mistral-provider.ts                                  | loop, line 85                             | Suppress                                                      | S (D4.6)    |
| providers/mistral-provider.ts                                  | max-depth, line 115                       | Extract failureOf from request's catch                        | R           |
| providers/server-sent-events.ts                                | two loops, two depths                     | Suppress                                                      | S (D4.6)    |
| providers/models/stream-timing.ts                              | three classes; three kinds unused         | Suppress; kinds per D5                                        | S (D4.3)    |
| providers/models/chat-message.ts                               | constructor, 5 params                     | Suppress                                                      | S (D4.4)    |
| providers/models/tool-call.ts                                  | 124 lines; numberArgument unused          | Delete numberArgument; checked to leave 120 counted lines     | M           |
| providers/mistral-mapper.ts                                    | ApiMessage unused type                    | Drop its export                                               | M           |
| history/history-abridger.ts                                    | TURN_SIZE_CAP unused export               | Drop its export                                               | M           |
| model-request.ts                                               | constructor, 9 params                     | Suppress                                                      | S (D4.4)    |
| relative-date-resolver.ts                                      | two classes                               | UnresolvedDate to its own file                                | R           |
| relative-date-resolver.ts                                      | DateResolution unused type                | Drop its export                                               | M           |
| relative-date-resolver.ts, calendar-span.ts, resolved-date.ts  | hasFailed unused or untested; kind unused | Delete hasFailed; kind per D5                                 | R, M        |
| calendar-span.ts                                               | constructor, 5 params                     | Suppress                                                      | S (D4.4)    |
| prompt/system-prompt-sections/models-role.ts, skill-section.ts | function length                           | Suppress                                                      | S (D4.5)    |

## mistral-provider.ts

| Today                                                              | New                                                                                  |
| ------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| complete(messages, tools, signal?, listener?, toolChoice = 'auto') | complete(messages, offered, signal?, listener?)                                      |
| complete builds the payload inline, 28 lines                       | private buildPayload(messages, offered) returns the body object; complete sends it   |
| request's catch maps an abort or an error inline                   | private static failureOf(step, error) returns cancelled or failure; catch returns it |

buildPayload keeps the comment about dropping a message that says nothing, and the reasoning_effort spread. failureOf keeps the comment that an abort is the user stopping the turn.

If D4.1 is answered suppress, complete keeps its five parameters and buildPayload takes (messages, tools, toolChoice).

## OfferedTools

New, in providers/models/offered-tools.ts, exported through providers/index.ts and model/index.ts. ChatProvider.complete in providers/types.ts takes it in place of tools and toolChoice.

```typescript
// The tools a request lists, and whether the model may call them. Together
// because a summary request lists the same tools with none callable.
export class OfferedTools {
  private constructor(
    readonly schemas: readonly ToolSchema[],
    readonly choice: ToolChoice,
  ) {}

  static of(schemas: readonly ToolSchema[], choice: ToolChoice = 'auto'): OfferedTools
}
```

A static factory rather than a public constructor, so engine builds one without a `new` across packages. model-service.ts's ask then passes `OfferedTools.of(schemas, toolChoice)`.

## The Date Values

| Today                                                                   | New                                                                   |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------- |
| relative-date-resolver.ts holds UnresolvedDate and RelativeDateResolver | unresolved-date.ts holds UnresolvedDate; the resolver file imports it |
| `export type DateResolution`                                            | `type DateResolution`, in relative-date-resolver.ts                   |
| hasFailed on ResolvedDate, CalendarSpan and UnresolvedDate              | Deleted from all three                                                |

DateToolService narrows by `switch (resolution.kind)`, and no production code calls hasFailed on a date. The predicate is a second, unused way to ask the same question, and the code-generation skill keeps a narrowing predicate only where a caller reaches a state's fields through it. The union's comment changes to say the switch on kind narrows. relative-date-resolver.test.ts's helper at line 26 narrows by kind instead: setup, not an assertion.

model's root holds 8 files after the move.

## Tests

- mistral-provider.test.ts, 426 counted lines, splits in two. mistral-provider.test.ts keeps transcribing, completing chat, usage, non-2xx and cancelling, today's describes at 92 to 332. mistral-provider-stream.test.ts takes `when the chat reply streams`, 333 onwards. The response builders and RecordingListener at lines 9 to 77 move to src/testUtils/mistral-responses.ts.
- Calls to complete in that file pass `OfferedTools.of(TOOLS)`, and `OfferedTools.of(TOOLS, 'none')` for the tool-choice test.
- history-turn.test.ts line 99's 22-line test: a describe-level `answerCall(id, sources)` builds the answer_from_search ToolCall that test and its neighbour at line 122 each spell out. Gain C.
