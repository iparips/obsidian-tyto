---
created: 2026-12-05
updated: 2026-12-05
---

# Design: New Interfaces For The Checks And The Report

What a run leaves, what judges it and how a case is reported, in build order after [2-interfaces-runner.md](2-interfaces-runner.md). The run record and trajectory reader live in the run folder.

## What A Run Leaves

src/testUtils/evals/run/run-record.ts, declaration only:

```typescript
export interface RecordedToolCall {
  name: string
  args: Record<string, unknown>
  result: string
}
export interface RunRecord {
  calls: readonly RecordedToolCall[]
  turnSteps: number
  result: TurnResult
  notesBefore: ReadonlyMap<string, string>
  notesAfter: ReadonlyMap<string, string>
  // From FakeApp.getNotesCreatedByCommands: the default changed_only allows them.
  createdByCommands: readonly string[]
  unscriptedAsks: readonly string[]
  // The plugin's transcript of the run, as the panel's copy button builds it.
  transcript: string
  // The run passed RUN_TIMEOUT_MS and was cancelled; CaseChecker errors it.
  timedOut: boolean
}
```

src/testUtils/evals/run/trajectory-reader.ts:

```typescript
export class TrajectoryReader {
  // Each assistant tool call paired by id with the tool message that answered it, in history order.
  static read(history: readonly ChatMessage[]): RecordedToolCall[]
}
```

## The Checks

src/testUtils/evals/check/run-outcome.ts, one class per state:

```typescript
export type RunOutcome = RunPassed | RunFailed | RunErrored
export class RunPassed { readonly kind = 'passed'; constructor(readonly assertions: readonly CheckedAssertion[]) }
export class RunFailed {
  readonly kind = 'failed'
  constructor(readonly assertions: readonly CheckedAssertion[])
  getBroken(): readonly CheckedAssertion[]
}
export class RunErrored { readonly kind = 'errored'; constructor(readonly reason: string) }
```

src/testUtils/evals/check/case-checker.ts, the entry the runner calls:

```typescript
export class CaseChecker {
  static check(evalCase: EvalCase, record: RunRecord): RunOutcome
}
```

One class per then section in the same folder, each answering every assertion it checked, held or broken, as CheckedAssertion (Evals, new):

```typescript
export class VaultCheck {
  // Takes the case, not the section: the target is the default note and the default changed_only.
  static check(evalCase: EvalCase, record: RunRecord): CheckedAssertion[]
}
export class ToolCallCheck {
  static check(expected: ToolCallExpectations | null, record: RunRecord): CheckedAssertion[]
}
export class ConversationCheck {
  static check(expected: ConversationExpectations | null, record: RunRecord): CheckedAssertion[]
}
```

src/testUtils/evals/check/vault-diff.ts, built on the diff package's createTwoFilesPatch:

```typescript
export class VaultDiff {
  static between(before: ReadonlyMap<string, string>, after: ReadonlyMap<string, string>): VaultDiff
  getChangedPaths(): readonly string[]
  buildPatch(): string
}
```

## The Report

src/testUtils/evals/report/case-tally.ts, a value:

```typescript
export type CaseVerdict = 'pass' | 'fail' | 'error'
export class CaseTally {
  static of(
    evalCase: EvalCase,
    outcomes: readonly RunOutcome[],
    records: readonly RunRecord[],
  ): CaseTally
  getVerdict(): CaseVerdict
  // Errored runs leave the denominator; under half the runs completing is an error verdict.
  getPassRate(): number
  // The assertion most failed runs broke, or the errored count; null for a passing case.
  getIssue(): string | null
}
```

src/testUtils/evals/report/failure-report.ts:

```typescript
export class FailureReport {
  // Description, issue and tally, then each failed run's broken assertions and the paths of its log and transcript.
  static build(tally: CaseTally, resultsPath: string): string
}
```

The results folder, the run log and the panel recorder are in [4-interfaces.md](../results/4-interfaces.md).
