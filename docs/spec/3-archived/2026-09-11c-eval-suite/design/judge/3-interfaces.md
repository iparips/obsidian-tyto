---
created: 2026-12-05
updated: 2026-12-05
---

# Design: New Interfaces For The Judge

What [2-judge.md](2-judge.md) needs, in build order. The judge has its own folder, src/testUtils/evals/judge, since the run folder is at ten files.

## The Case

src/testUtils/evals/case/eval-case.ts, two fields appended:

```typescript
export interface NoteExpectation {
  // ...existing fields
  judge: readonly string[]
}
export interface AnswerExpectation {
  // ...existing fields
  judge: readonly string[]
}
```

src/testUtils/evals/eval-config.ts, one constant added:

```typescript
// Larger than EVAL_MODEL, since a model grading its own output goes easy on it (D10).
export const EVAL_JUDGE_MODEL = 'mistral-large-latest'
```

## The Judge

src/testUtils/evals/judge/judged-question.ts, a value:

```typescript
export type JudgedSubject = 'note' | 'answer'
export class JudgedQuestion {
  constructor(
    readonly subject: JudgedSubject,
    readonly question: string,
    readonly held: boolean,
    readonly reason: string,
  ) {}
}
```

src/testUtils/evals/judge/judge-request.ts, a value:

```typescript
export interface JudgeRequest {
  subject: JudgedSubject
  questions: readonly string[]
  utterance: string
  text: string
  // The note before the run; null for an answer.
  textBefore: string | null
  evidence: readonly RecordedToolCall[]
}
```

src/testUtils/evals/judge/judge-prompt.ts:

```typescript
export class JudgePrompt {
  // A system message saying how to judge, then one user message holding the request's parts, each labelled.
  static build(request: JudgeRequest): ChatMessage[]
}
export const RECORD_VERDICTS_TOOL: ToolSchema
```

src/testUtils/evals/judge/judge.ts:

```typescript
export class Judge {
  // A RetryingChatProvider over MistralProvider(key, EVAL_JUDGE_MODEL).
  constructor(private provider: ChatProvider)
  // One call. Fails when the provider fails, the reply skips record_verdicts, or a question has no verdict.
  answer(request: JudgeRequest): Promise<Attempt<JudgedQuestion[]>>
}
```

## The Run

TurnDriver takes the Judge as an appended constructor parameter. After saveOpenEditors, and only when the turn did not fail, it asks the judge about each subject the case judges.

src/testUtils/evals/run/run-record.ts, one field appended:

```typescript
// Success with an empty list when the case judges nothing; a failure leaves the run errored.
judged: Attempt<readonly JudgedQuestion[]>
```

CaseChecker returns RunErrored with the judge's failure when judged failed. VaultCheck turns each note verdict into a CheckedAssertion in the vault section, and ConversationCheck each answer verdict in the conversation section.

The run block gains judgeModel beside model, in results.json and under each run log's heading.
