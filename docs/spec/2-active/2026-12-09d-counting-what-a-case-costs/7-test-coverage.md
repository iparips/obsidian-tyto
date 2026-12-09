# Test Coverage: Counting What A Case Costs

Every new branch is covered directly; three plan scenarios are reached only indirectly. Markers: [y] covered directly, [n] not covered, [i] indirect.

## Affected Classes And Changed Members

```mermaid
flowchart LR
    Executor["ToolCallExecutor [Engine]<br/>refuse, executeToolCall"]
    Outcome["ToolCallOutcome [Engine]<br/>buildChatMessage"]
    Message["ChatMessage [Model]<br/>toolCallRefusal, isRefusal"]
    Reader["TrajectoryReader [Evals]<br/>read"]
    Tally["CaseTally [Evals]<br/>getSpend"]
    CaseSpend["CaseSpend [Evals, new]"]
    RunSpend["RunSpend [Evals, new]"]
    Counts["RefusalCounts and RefusalKinds [Evals, new]"]
    Summary["SummaryMarkdown [Evals]<br/>build"]
    SpendMd["SpendMarkdown [Evals, new]"]
    Json["ResultsJson [Evals]<br/>build"]
    SpendJson["SpendJson [Evals, new]"]
    Log["RunLog [Evals]<br/>build"]

    Executor --> Outcome
    Executor --> Message
    Outcome --> Message
    Reader --> Message
    Tally --> CaseSpend
    CaseSpend --> RunSpend
    RunSpend --> Counts
    Summary --> SpendMd
    Summary --> Tally
    Json --> SpendJson
    Json --> Tally
    Log --> SpendMd
    Log --> RunSpend
```

Arrows: uses-relationship (client to supplier).

## Marking

### ChatMessage.toolCallRefusal and isRefusal, ToolCallOutcome.buildChatMessage

```text
buildChatMessage(id)
  [y] refusal set -> toolCallRefusal          tool-call-outcome.test.ts, asRefusal included
  [y] else -> toolCallResult                  plain, answered, edited
isRefusal
  [y] true only from toolCallRefusal          chat-message.test.ts, mistral-mapper.test.ts
```

### ToolCallExecutor.refuse and executeToolCall

```text
  [y] second edit marked, first unmarked      edit-engine.test.ts
  [y] moved target marked                     edit-engine-harness.test.ts
  [y] repeated lookup marked, first unmarked  conversation-turn-runner-endings.test.ts
  [y] dispatcher refusal marked               anchor, skills, unchosen note, malformed sources
  [y] dispatcher result unmarked              grep result, cancelled call
```

### TrajectoryReader.read

```text
  [y] refusal -> refused true                 trajectory-reader.test.ts
  [y] plain result -> refused false
  [y] no result -> '' and false
```

## Spend

### RefusalKinds, RefusalCounts, MedianAndHighest, ModelPrices

```text
  [y] each kind, three skills reasons built from SkillDeclarationNotSatisfied [Engine]
  [y] unmarked lookalike never counted; sum adds per kind
  [y] odd, even, nulls, none
  [y] priced and unpriced model
```

### RunSpend and CaseSpend

```text
RunSpend.of
  [y] all usage, partial, none, no calls
RunSpend.total
  [y] partial beside whole, every run unknown
getCostUsd
  [y] priced, unknown tokens
CaseSpend figures
  [y] five-run scenario, partial run, unknown run, cost with an unknown run
  [i] getTotal refusals                       through RunSpend.total's test
```

Gaps: CaseSpend's getTotal test does not assert refusals, which the plan names.

## Reports

### SpendMarkdown, SpendJson, SummaryMarkdown, ResultsJson, RunLog

```text
buildTable
  [y] priced, unpriced, partial, unknown, refusals by kind, none
describeTotal
  [y] sums with partial runs, cost when priced, nothing recorded
  [i] errored runs included                   CaseTally getSpend test
  [n] unknown run beside known ones           self-review finding 1
describeRun
  [y] whole, partial, unknown, unpriced
SpendJson
  [y] case shape, run shape, nulls for unknown and unpriced
SummaryMarkdown, ResultsJson, RunLog
  [y] whole-output tests, total placement, unpriced model, errored run log
```

Gaps: describeTotal has no case for a run with unknown tokens, which is where finding 1 lives.
