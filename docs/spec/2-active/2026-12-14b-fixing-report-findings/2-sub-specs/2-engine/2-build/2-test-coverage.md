---
created: 2026-12-14
updated: 2026-12-14
---

# Test Coverage: Sub-spec 2 Build

Every new branch is covered directly; the two uncovered branches in ToolDispatcher (Engine) predate this build. Legend: [y] covered directly, [n] not covered, [i] covered only through the edit-engine family.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Factory["TurnRunnerFactory [Engine]<br/>build, modelServiceFor, executorFor"]
    Opener["TurnOpener [Engine, new]<br/>open"]
    DispatcherFactory["ToolDispatcherFactory [Engine, new]<br/>build"]
    Service["ModelService [Engine]<br/>ask"]
    Request["ModelRequestFactory [Engine, new]<br/>build, getToolSchemas"]
    Caller["ModelCaller [Engine, new]<br/>call, recordCallEnded"]
    Dispatcher["ToolDispatcher [Engine]<br/>execute routes only"]
    Gate["ToolCallGate [Engine, new]<br/>findCallRefusal, findSkillsRefusal"]
    Answer["AnswerFromSearchTool [Engine, new]<br/>answer"]
    Skill["SkillLoadTool [Engine, new]<br/>load"]
    Ask["AskUserTool [Engine, new]<br/>ask"]
    Mover["TargetNoteMover [Engine, new]<br/>moveTo, followCommand"]
    Factory --> Opener
    Factory --> DispatcherFactory
    Factory --> Service
    Service --> Request
    Service --> Caller
    DispatcherFactory --> Dispatcher
    Dispatcher --> Gate
    Dispatcher --> Answer
    Dispatcher --> Skill
    Dispatcher --> Ask
    Dispatcher --> Mover
```

Arrows: uses-relationship (client to supplier).

## New Classes

### TurnOpener.open, ModelRequestFactory.build, ModelCaller.call

```text
[y] path no editor can show -> failure at apply
[y] markdown note -> targeted turn; [y] unbound -> vault-wide instructions; [y] search off -> no daily-note read; [y] search on -> the reader's format
[y] two turns share the paths the vault returned
[y] request: unbound, or a note written through the editor
[y] schemas: guarded ones carry applicable_skills when skills exist
[y] call: start, then end with the duration; usage recorded; signal and choice passed
[y] provider fails -> end recorded with no usage
```

- turn/tests/turn-opener.test.ts, model-request-factory.test.ts, model-caller.test.ts

Gaps: none.

### ToolCallGate, AnswerFromSearchTool, SkillLoadTool, AskUserTool

```text
[y] unnamed tool, long name quoted to 40, missing argument
[y] no skills defined, skill declared but unread
[y] search off, malformed sources, unknown source, sources as returned
[y] no such skill, already loaded, unreadable body, loaded
[y] answered, unanswered
```

- engine/tests/tool-call-gate.test.ts; tools/tests/answer-from-search-tool, skill-load-tool, ask-user-tool

Gaps: none.

### TargetNoteMover.moveTo, followCommand

```text
moveTo(path)
  [y] markdown and resolves -> session and turn bound
  [y] markdown, will not resolve -> unwritable, false
  [y] not markdown -> session unbound
followCommand(note)
  [y] opened nothing -> no move, refused
  [i] opened a note -> moveTo, of(description)
```

- note-binding/tests/target-note-mover.test.ts; the rebinding case in edit-engine-commands and edit-engine-retarget

Gaps: the rebinding branch is reached only through the engine tests, which the design's plan accepts.

## Changed Methods

### ToolDispatcher.execute and its handlers

```text
[y] gate refusal; [y] load_skill; [y] ask_user; [y] answer_from_search
[y] harness tool: step summary, further lines, outcome kind switch
[y] model-chosen open refused unless chosen
[n] open granted but the note will not resolve -> "not editable yet"
[n] edit published while no note is bound (the ?? null)
```

Gaps: both [n] lines were uncovered on main too; see Pre-existing in 1-design/10-review.md.

### ToolCallExecutor.runOrRefuse, NoteEditTool.refusalOf, SearchToolsService.recordFoundPaths

```text
[y] moved target; [y] second edit; [y] repeated lookup; [y] run
[y] noMatch and multipleMatches refusals; [y] glob and grep record paths, skipping the skills folder
```

- edit-engine-lookups, edit-engine-step-moves, edit-engine-edit-applies, harness-tools-glob, harness-tools-grep

Gaps: none.

### UtteranceQueue.enqueue, SilentTurnProgressPublisher

```text
[y] a rejected run rejects its own promise, and the next still runs; [y] every publish method accepted
```

Gaps: none.
