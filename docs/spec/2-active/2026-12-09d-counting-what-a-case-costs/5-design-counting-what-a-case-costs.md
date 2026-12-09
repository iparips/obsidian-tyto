---
created: 2026-12-09
updated: 2026-12-09
---

# Counting What A Case Costs: Design

## Goal

Each case in summary.md and results.json names what its runs spent: tokens, model calls, tool calls, model time, refusals by kind, and a cost where the model is priced. ToolCallExecutor (Engine) marks a refused tool result in the history so the suite can count refusals without guessing from text.

## Behaviour Change

| Concern                       | Today                                | New                                                                         |
|-------------------------------|--------------------------------------|-----------------------------------------------------------------------------|
| Refused tool result           | Stored like any result               | Built by ChatMessage.toolCallRefusal (Model), isRefusal() true              |
| RecordedToolCall (Evals)      | name, args, result                   | Adds refused, read off the paired message                                   |
| summary.md group              | One verdict table                    | Verdict table, then a spend table: median / highest per figure, refusals    |
| summary.md total              | Pass counts and stream medians       | Adds a line of sums over every run, and a cost where priced                 |
| summary.md failed runs        | Built in SummaryMarkdown             | Built in FailedRunsMarkdown (Evals), output unchanged                       |
| results.json                  | Verdicts and failed runs             | Each case gains spend with its per-run figures; the run block gains a total |
| run-N.md                      | Then, vault diff, transcript         | Adds a Spend section after Then                                             |
| session.json                  | Tool results stored without the mark | Unchanged: a restored refusal reads as a plain result until 2026-12-09f     |
| Panel, transcript, prompt     | Unchanged                            | Unchanged                                                                   |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Executor as ToolCallExecutor [Engine]
    participant Outcome as ToolCallOutcome [Engine]
    participant Message as ChatMessage [Model]
    participant Driver as TurnDriver [Evals]
    participant Reader as TrajectoryReader [Evals]
    participant Folder as ResultsFolder [Evals]
    participant Tally as CaseTally [Evals]
    participant Spend as CaseSpend [Evals, new]

    alt "Today"
        Executor->>Message: toolCallResult
        Note over Executor: refusals and results are stored alike
        Driver->>Reader: read
        Reader-->>Driver: RecordedToolCall with result only
    else "New"
        Note over Executor,Message: PHASE A - marking, in the turn
        Executor->>Message: toolCallRefusal [new]
        Note over Executor: its own three refusals
        Executor->>Outcome: buildChatMessage [new]
        Outcome->>Message: toolCallRefusal or toolCallResult
        Note over Outcome: picked by its own refusal field
        Note over Driver,Spend: PHASE B - counting, after the run
        Driver->>Reader: read
        Reader->>Message: isRefusal [new]
        Reader-->>Driver: RecordedToolCall with refused
        Folder->>Tally: getSpend [new]
        Tally->>Spend: of
        Spend-->>Tally: CaseSpend
        Note over Folder,Spend: SummaryMarkdown, ResultsJson and RunLog all read the same CaseSpend or RunSpend
    end
```

Arrows: uses-relationship (client to supplier).

## How The Mark Travels

- ChatMessage (Model) gains a private refused field, set only by a sixth factory, toolCallRefusal. The constructor is already private, so no caller ever passes the boolean; each factory states it. isRefusal() reads it.
- ToolCallExecutor.refuse (Engine) calls toolCallRefusal for its own three refusals: second edit, moved target, repeated lookup.
- The dispatcher branch asks ToolCallOutcome.buildChatMessage (Engine) for the message. The outcome already holds result and refusal together, so the choice of factory sits beside the field that decides it, and the executor gains no branch.
- ToolCallOutcome.refusal is set on every dispatcher refusal: unknown tool, skills, unchosen note, answer_from_search, a command that opened nothing, a harness tool's refusal, and every edit that changed nothing. A cancelled call and a declined choice are results, not refusals, and stay unmarked. A refusal site added later must return ToolCallOutcome.refused, or it goes uncounted.
- RecordedToolCall (Evals) gains refused, set by TrajectoryReader (Evals) from the paired message. The suite reads RunRecord.calls as every check already does, and nothing else in the suite learns about ChatMessage.
- StoredMessages (Session) is untouched, so a restored session loses the mark. 2026-12-09f-forgetting-earlier-turns stores it.

## Where Spend Is Computed

A new spend package under src/testUtils/evals holds the figures, so each page reads one value rather than summing providerCalls itself.

- RunSpend (Evals, new) is one run's figures, built from a RunRecord. Its tokens are a TokenUsage (Model) summed over calls that carry usage, null where every call lacks it, with a count of calls that lacked it (D4).
- CaseSpend (Evals, new) holds a case's RunSpends and answers median and highest per figure through MedianAndHighest (Evals, new). CaseTally.getSpend (Evals) builds it, so SummaryMarkdown and ResultsJson take it from the tally both already hold.
- RunSpend.total sums any list of runs into a RunSpend, which is the suite total and a case's total alike.
- RefusalKinds (Evals, new) sorts a marked result's text into a kind (D2). Unmarked results are never sorted, so a lookalike text in an ordinary result cannot count.
- ModelPrices (Evals, new) finds a price in MODEL_PRICES, the table eval-config.ts gains (D3). Cost is computed from a RunSpend and a price, never stored.

## How SummaryMarkdown Makes Room

SummaryMarkdown is 128 lines with its imports, about 114 by the code-generation count, so the spend table alone would carry it past 120.

- The failed-runs section, buildFailedRuns through describeBroken, moves to FailedRunsMarkdown (Evals, new), byte for byte.
- escape moves to MarkdownText (Evals, new), beside HtmlText (Evals), since both builders need it.
- The spend table and total line are SpendMarkdown (Evals, new). SummaryMarkdown calls it once per group and once for the total, and ends near 100 lines.

## Build Order

1. Mark refusals: ChatMessage.toolCallRefusal and isRefusal, ToolCallOutcome.buildChatMessage, ToolCallExecutor's two sites, the snapshot comment's counts. Engine and model tests.
2. Carry the mark: RecordedToolCall.refused, TrajectoryReader, aRecordedCall's default.
3. The spend package: RefusalKinds, RefusalCounts, MedianAndHighest, RunSpend, CaseSpend, ModelPrices with MODEL_PRICES, and CaseTally.getSpend.
4. Shed SummaryMarkdown: MarkdownText and FailedRunsMarkdown, output unchanged, existing tests green untouched.
5. Report it: SpendMarkdown into SummaryMarkdown and RunLog, SpendJson into ResultsJson, and the three whole-output tests [unit-tests/5-reports.md](unit-tests/5-reports.md) names updated in the same commit.
6. Docs: the replacement text in [5-design-docs.md](5-design-docs.md).

Run bun run test and bun run typecheck after each; not bun run verify.

## Out Of Scope

- Storing the mark in session.json: 2026-12-09f-forgetting-earlier-turns.
- report.html and the console summary.
- Exporting the engine's refusal texts so RefusalKinds can import them. The engine keeps them module-private or inline, so RefusalKinds' tests pin the literals the engine's tests pin, and the acceptance check on refusals by kind catches drift.

## References

- [2-requirements.md](2-requirements.md), [3-decisions.md](3-decisions.md), [5-design-interfaces.md](5-design-interfaces.md), [5-design-spend.md](5-design-spend.md), [5-design-reports.md](5-design-reports.md), [5-design-docs.md](5-design-docs.md), [unit-tests/1-index.md](unit-tests/1-index.md)
- src/model/providers/models/chat-message.ts:9-14 constructor, :32-34 toolCallResult
- src/engine/turn/tool-call-executor.ts:97-100 refuse, :107-109 the dispatcher branch
- src/engine/tool-call-outcome.ts:7-26 fields, :37-39 refused
- src/session/models/session-snapshot.ts:30-31 the factory-count comment, :58 the rebuild
- src/testUtils/evals/run/run-record.ts:4-8 RecordedToolCall; src/testUtils/evals/run/trajectory-reader.ts:7-16 read; src/testUtils/evals/run-record-builder.ts:22-26 aRecordedCall
- src/testUtils/evals/report/case-tally.ts:9-22 constructor and of
- src/testUtils/evals/page/summary-markdown.ts:17-29 build, :67-78 buildGroup, :87-118 failed runs, :120-127 escape
- src/testUtils/evals/results/results-json.ts:13-21 run block, :38-70 buildCase
- src/testUtils/evals/results/run-log.ts:23-34 build
- src/testUtils/evals/eval-config.ts:1-27, and docs/user/7-choosing-a-model.md:13-20 for the ids and :30-37 for the prices
