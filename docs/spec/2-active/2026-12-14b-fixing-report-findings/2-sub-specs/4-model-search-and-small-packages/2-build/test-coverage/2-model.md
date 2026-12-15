# Test Coverage: Model

## MistralProvider (Model Providers)

### buildPayload and failureOf

```text
buildPayload(messages, offered)
  drop a message that says nothing                     [y]
  reasoning_effort set | unset                         [y] [y]
  tool_choice from offered.choice: auto | none         [y] [y]
failureOf(step, error)
  aborted -> cancelled                                 [y]
  else    -> failure "request failed: ..."             [y]
```

Tests: mistral-provider.test.ts (completing chat, cancelling), mistral-provider-stream.test.ts (a broken stream).

## CalendarSpan (Model)

### nameOf and weeksOf

```text
nameOf: month | year | rolling                         [y] [y] [y]
weeksOf: year -> ''                                    [y]
         month or rolling -> ", weeks a to b"          [y]
```

Tests: relative-date-resolver.test.ts, whose month, year and rolling cases assert describe's whole text.

## ModelCapabilities and OfferedTools (Model, new)

```text
hasCommands: none | some                               [y] [y]
definesSkills: none | some                             [y] [y]
OfferedTools.of: choice defaulted | 'none'             [y] [y]
```

Tests: model-capabilities.test.ts, offered-tools.test.ts.

## ToolCatalogue.offer and HarnessToolsService.buildCapabilities (Engine Tools)

```text
offer(capabilities, choice)
  schemas filtered by commands and search              [y]
  guarded schemas carry applicable_skills with skills  [y]
  choice carried beside the same schemas               [y]
buildCapabilities(skills): resolve catalogue once      [y]
```

Tests: tool-catalogue.test.ts, and the seven harness-tools tests through offeredSchemasOf.

## ModelRequestFactory, ModelService, ModelCaller, PromptFactory (Engine Turn, Model Prompt)

```text
build: StepContext from target, turn, today, budget    [y]
ask: offer(request.capabilities, toolChoice)           [y]
call: complete(messages, offered, signal, stopwatch)   [y]
PromptFactory: step.note present | absent              [y] [y]
```

Tests: model-request-factory.test.ts, conversation-turn-runner-endings*.test.ts, model-caller.test.ts, prompt-factory.test.ts, and both prompt fixtures.
