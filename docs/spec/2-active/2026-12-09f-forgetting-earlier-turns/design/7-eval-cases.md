---
created: 2026-12-10
updated: 2026-12-10
---

# Eval Cases Over Several Turns

when.utterances is a list, run live in order in one session (D1). It is the only spelling, and a list even for one utterance. Checks on a turn sit under turn N, which holds the same tool_calls and conversation sections a single-utterance case holds at the top of then.

## The Syntax

```yaml
when:
  utterances:
    - What did I find challenging in the last month
    - Tell me more about the swim
then:
  turn 1:
    conversation:
      ending: answered
  turn 2:
    tool_calls:
      no_edit: true
    conversation:
      reply:
        contains: evening
  vault:
    changed_only: []
```

- when takes utterances alone: a list of at least one string. when.utterance is gone, and the ten cases that used it move to a list of one, so a case has one way to write it.
- With several utterances, then allows turn 1 to turn N, where N is the number of utterances. A single-utterance case keeps its checks at the top of then and has no turn N sections. Each is a mapping of tool_calls and conversation, read by the existing ToolCallsParser and ConversationParser, the latter gaining reply.
- In a several-utterance case, a top-level tool_calls or conversation fails, naming the turn N form. Which turn it meant would be a guess.
- vault, runs and pass_rate stay at the top of then. Vault checks hold after the last turn.
- A single-utterance case is checked as before; only its when changes, to a list of one.

## The Reply Check

Requirements ask what a turn's answer contains, but a follow-up such as "which notes was that from" may end replied, with no answer_from_search to check. conversation gains reply.contains: the text the turn ended on, an answer or a reply, matched case-insensitively. ConversationParser gains the 'reply' key; answer keeps meaning a published answer, so no existing case changes meaning.

## Running And Checking A Case

- TurnDriver sends each utterance through processUtterance in turn, each under its own RunTimeLimit, and records a TurnRecord per turn.
- A turn's calls are TrajectoryReader over the messages it appended to chatHistory(), its steps the transcript steps it added, its answers the panel answers it added. Slicing chatHistory needs nothing from commit 3, and nothing is appended between turns.
- The driver stops after a turn that failed or timed out, since later utterances would run on a broken session.
- RunRecord keeps its fields: calls, turnSteps and answers over the whole run, result the last turn's. A single-utterance run is therefore read as today.
- CaseChecker errors the run where any turn failed or timed out, checks vault once, and checks each turn N against record.turns[N - 1]. A turn that never ran gives one broken assertion, "turn N ran", in turn N conversation.
- Each per-turn assertion is labelled turn N tool_calls or turn N conversation, so every printer of a section names the turn without changing.

## New Interfaces

src/testUtils/evals/case/eval-case.ts, existing types.

```ts
export interface EvalCase {
  // Replaces utterance: string. At least one entry.
  utterances: readonly string[]
}
export interface CaseExpectations {
  // Keyed by turn number from 1. Empty for a single-utterance case.
  turns: ReadonlyMap<number, TurnExpectations>
}
export interface TurnExpectations {
  toolCalls: ToolCallExpectations | null
  conversation: ConversationExpectations | null
}
export interface ConversationExpectations {
  reply: ReplyExpectation | null
}
export interface ReplyExpectation {
  contains: readonly string[]
}
```

The readers of utterance move to utterances: TurnDriver, PanelRecorder's construction, CaseSection, RunLog and FailureReport, which number them where there are several. EvalCaseBuilder defaults utterances to ['do the thing'].

src/testUtils/evals/case/case-groups.ts: WHEN_KEYS becomes ['utterances']. ThenParser.parse gains a last parameter, utteranceCount: number, and allows THEN_KEYS plus, when utteranceCount is above one, turn 1 to turn utteranceCount.

src/testUtils/evals/run/run-record.ts, existing types.

```ts
// What one turn of a run leaves for the per-turn checks.
export interface TurnRecord {
  calls: readonly RecordedToolCall[]
  turnSteps: number
  result: TurnResult
  answers: readonly PublishedAnswer[]
}
export interface RunRecord extends TurnRecord {
  turns: readonly TurnRecord[]
}
```

ToolCallCheck.check and ConversationCheck.check take a TurnRecord in place of a RunRecord. RunRecord extends it, so their callers compile unchanged. turns and reply are required, so every literal of the three types gains them in commit 1; [9-references.md](9-references.md) lists each site.

PanelRecorder (Evals) gains recordUtterance(utterance: string): void, dispatching the transcript action its constructor dispatches for the first.

src/testUtils/evals/check/checked-assertion.ts, existing class.

```ts
export type AssertionSection =
  | 'given' | 'vault' | 'tool_calls' | 'conversation'
  | `turn ${number} ${'tool_calls' | 'conversation'}`

  inTurn(turn: number): CheckedAssertion
```

## The Follow-Up Cases

A new group, evals/cases/following-up, added last to EVAL_GROUP_ORDER. Each case follows docs/developer/evals/5-writing-a-case.md: a rationale point per assertion, naming the notes it rests on.

| Case                 | Utterances                                                                                                   | Checks                                                                                |
| -------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------- |
| tell-me-more-swim    | The challenges question, then "Tell me more about the swim"                                                  | turn 2: no edit, reply contains a detail only the Week-44 notes hold, such as evening |
| which-notes-swim     | The challenges question, two small log edits to today's note, then "Which notes was the swim challenge from" | turn 4: no edit, reply names a Week-44 note, such as contains 10-2                    |
| reminder-from-answer | The Fernhollow massage therapist question, then "Add a reminder about that to this week's plan"              | vault: Plan.md under To do contains Priya; changed_only the plan                      |
| heading-level-two    | "Add a level three heading called Evening to today's note", then "Actually make that heading level two"      | vault: today's note has the heading ## Evening                                        |

- which-notes-swim names the swim, since "that" after two edits would mean the last edit. Its first turn is three back by turn 4, so it is reduced once that level lands.
- reminder-from-answer scripts choose_note as plan-call-grandma does. The exact strings are the builder's to settle against the sample vault, by running each alone, as 5-writing-a-case.md says.
