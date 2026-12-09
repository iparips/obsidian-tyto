# Test Coverage: Refusing A Missing Argument

Every new branch is covered directly, except one unreachable guard and one type no schema requires.

Legend: [y] covered directly, [n] not covered, [i] indirect or incidental.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Dispatcher["ToolDispatcher [Engine]<br/>refuseWhenRequiredArgumentIsMissingOrMistyped [new]"]
    Checker["RequiredArgumentsChecker [Engine, new]<br/>findRefusalReason"]
    Harness["HarnessToolsService [Engine]<br/>getToolCallSchemas"]
    Schemas["TOOL_SCHEMAS [Engine]"]
    Mapper["MistralMapper [Model]<br/>parseArgs, isArgumentsObject [new]"]

    Dispatcher --> Checker
    Dispatcher --> Harness
    Checker --> Schemas
```

Arrows: uses-relationship (client to supplier).

## RequiredArgumentsChecker (Engine)

### findRefusalReason

```text
findRefusalReason(call)
  [y] call.name not offered -> null
  [i] no TOOL_SCHEMAS entry -> no problems (unreachable: offered names come from TOOL_SCHEMAS)
  for each required name, in order:
    [y] value absent -> "<name> is missing"
    [y] value null -> "<name> is missing"
    [y] declared type not string, number or boolean -> presence only
    [y] declared string, sent a number -> "must be a string, not a number"
    [y] sent a list -> "not a list"
    [y] sent an object -> "not an object"
    [i] declared number or boolean (no schema requires one)
  [y] no problems -> null
  [y] problems joined by "; " in schema order
```

- required-arguments-checker.test.ts: every case under findRefusalReason.

Gaps

- The declared number and boolean path shares the string path's code, and no tool requires either type today.

## ToolDispatcher (Engine)

### execute and refuseWhenRequiredArgumentIsMissingOrMistyped

```text
execute(call)
  [i] cancelled -> cancelled result (unchanged, ahead of the check)
  [i] name not defined -> unknown-name refusal (unchanged)
  reason = checker built from offeredToolNames()
  [y] reason -> publish ProgressLine.refused, return ToolCallOutcome.refused
  [y] no reason -> existing branches
```

- edit-engine-missing-argument.test.ts: refused result, step list, complete grep runs, empty arguments, stuck after two, repeat not taken for a lookup, malformed sources kept, search off kept, skill gate kept.
- edit-engine.test.ts: replace_text with a mistyped and a missing argument.

Gaps

- None. The cancellation order is pinned by the existing cancellation tests, which send complete calls.

## MistralMapper (Model)

### parseArgs

```text
parseArgs(raw)
  [y] JSON.parse throws -> {}
  [y] parsed null -> {}
  [y] parsed a list -> {}
  [y] parsed a number -> {}
  [y] parsed an object -> as sent (existing reply-with-tool-calls cases)
```

- mistral-mapper.test.ts: "when a tool call's arguments are not an object".

Gaps

- None.
