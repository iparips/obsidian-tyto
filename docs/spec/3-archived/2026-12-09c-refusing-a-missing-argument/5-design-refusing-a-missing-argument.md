---
created: 2026-12-09
updated: 2026-12-09
---

# Refusing A Missing Argument: Design

## Goal

ToolDispatcher (Engine) checks each offered call against its TOOL_SCHEMAS entry before any branch runs, and refuses a required argument that is missing or of the wrong type. MistralMapper.parseArgs (Model) reads any non-object arguments as empty, so a null or a list reaches the check rather than throwing.

## Behaviour Change

| Concern                                     | Today                                           | New                                                         |
|---------------------------------------------|-------------------------------------------------|-------------------------------------------------------------|
| grep_notes with no pattern                  | Greps for "undefined", reports nothing matched  | Refused: "grep_notes was not run: pattern is missing. ..."  |
| Required string sent as a number            | Runs on its String(), such as "3"               | Refused, naming the argument and both types                 |
| Required list missing (sources, paths)      | Read as [] by stringsArgument                   | Refused as missing                                          |
| Required list sent as one string            | Malformed sources refusal, or empty paths       | Unchanged: lists are checked for presence only              |
| applicable_skills missing                   | Skill gate refusal                              | Unchanged: TOOL_SCHEMAS does not list it                    |
| Tool defined but not offered                | Refused as turned off by its own branch         | Unchanged: the check skips it                               |
| Arguments "null"                            | ToolCall holds null and throws on first read    | ToolCall holds {}, and the check refuses                    |
| Arguments "[1]" or "3"                      | Every argument reads as "undefined"             | ToolCall holds {}, and the check refuses                    |
| Panel                                       | A run line, or nothing                          | One "Refused grep_notes" line                               |
| RepeatedRefusalCounter                      | Never sees the call as refused                  | Counts it, so a second identical call ends the turn stuck   |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Runner as ConversationTurnRunner [Engine]
    participant Executor as ToolCallExecutor [Engine]
    participant Dispatcher as ToolDispatcher [Engine]
    participant Checker as RequiredArgumentsChecker [Engine, new]
    participant Harness as HarnessToolsService [Engine]
    participant Counter as RepeatedRefusalCounter [Engine]

    Runner->>Executor: executeToolCalls
    Executor->>Dispatcher: execute
    Note over Dispatcher: cancellation, then refuseWhenNameIsNotOffered, both unchanged
    alt "Today"
        Dispatcher->>Harness: execute
        Note over Harness: grep reads pattern as the string undefined
        Harness-->>Dispatcher: HarnessResult, nothing matched
        Dispatcher-->>Executor: ToolCallOutcome.of
    else "New"
        Dispatcher->>Harness: getToolCallSchemas
        Harness-->>Dispatcher: offered schemas, names taken
        Dispatcher->>Checker: findRefusalReason [new]
        alt "A required argument missing or mistyped"
            Checker-->>Dispatcher: reason
            Note over Dispatcher: publishes ProgressLine.refused, no branch runs
            Dispatcher-->>Executor: ToolCallOutcome.refused
        else "Complete, or not offered"
            Checker-->>Dispatcher: null
            Dispatcher->>Harness: execute
            Harness-->>Dispatcher: HarnessResult
            Dispatcher-->>Executor: ToolCallOutcome
        end
    end
    Executor->>Counter: record
```

Arrows: uses-relationship (client to supplier).

## Where The Check Sits

Inside ToolDispatcher.execute, after refuseWhenNameIsNotOffered and before the load_skill branch, for three reasons.

- The dispatcher already knows the offered set: offeredToolNames (tool-dispatcher.ts:111) reads it from HarnessToolsService.getToolCallSchemas with TurnRepository.definesSkills, the same call ModelService makes when it sends the request. ToolCallExecutor holds neither collaborator.
- A refusal returned from the dispatcher reaches RepeatedRefusalCounter through executeToolCall (tool-call-executor.ts:112) and is kept out of LookupsAnsweredRepository by recordLookups (:120). Ahead of the dispatcher, the executor would have to repeat both by hand, as refuseRepeatedLookup does.
- Inside the dispatcher it runs after the cancellation check, so a stopped turn still says it was stopped.

The checker reads TOOL_SCHEMAS by name, never the offered schema. Only the offered copy carries applicable_skills in required (tool-schemas.ts:314), so the skill gate keeps that refusal without the checker naming an exclusion. The offered names only decide which calls are checked.

The checker lives in a new folder, engine/argument-checking, beside skill-gating, which answers the same kind of question. engine/tools already holds ten files, the package limit. The build adds this row to Engine's Folders in 4-the-turn.md:133-143, after skill-gating:

```text
| argument-checking | Whether a call carried the arguments its schema requires       |
```

## The Reason Text And New Interfaces

See [5-design-interfaces.md](5-design-interfaces.md): the wording the checker returns, and the signatures it adds.

## Unit Tests

See [6-unit-tests.md](6-unit-tests.md).

## Build Order

See [7-tasks.md](7-tasks.md).

## Out Of Scope

- ToolCall.argument's String(value), and LoadedSkills (Session) reading load_skill's name for the transcript.
- Enum values, and the per-tool checks the requirements keep.
- Lifting the three existing copies of the searching harness in engine tests onto the new builder.
- tool-dispatcher.ts is 347 lines, well past the file limit, before this change adds about ten. Splitting it is its own piece of work.

## References

- [2-requirements.md](2-requirements.md), [3-decisions.md](3-decisions.md)
- src/engine/tool-dispatcher.ts:64-82 execute, :71-72 the name check the new one follows, :111-115 offeredToolNames, :137-140 the refusal shape copied
- src/engine/turn/tool-call-executor.ts:102-114 executeToolCall, :117-121 recordLookups
- src/engine/tools/tool-schemas.ts:33 TOOL_SCHEMAS, :314-320 buildParametersWithSkills
- src/engine/tools/harness-tools-service.ts:52-61 getToolCallSchemas, fixed for the turn
- src/model/providers/mistral-mapper.ts:119-125 parseArgs
- src/model/providers/models/tool-call.ts:149-152 argument, which throws on null args
- docs/developer/architecture/4-the-turn.md:129-146 Engine's Folders
