---
created: 2026-12-05
updated: 2026-12-05
---

# Design: New Interfaces For The Results

What [5-design-results.md](5-design-results.md) needs, beside the checks and the tally in [5-design-interfaces-checks.md](5-design-interfaces-checks.md).

## Recording The Panel

src/testUtils/evals/run/panel-recorder.ts, built per run. TurnDriver hands its publisher to EngineFactory.build, and its items to TranscriptSourceBuilder once the turn ends:

```typescript
export class PanelRecorder {
  constructor(private utterance: string)
  // The callbacks the panel takes, appending the entries the panel would show.
  buildPublisher(): TurnProgressPublisher
  // A scripted choice or question, settled, as the panel shows one once answered.
  recordEntry(entry: PanelEntry): void
  // One PanelTurn opened on the utterance, for TranscriptSourceBuilder (Session).
  getItems(): readonly PanelItem[]
}
```

ScriptedAnswerer takes the recorder as an appended constructor parameter, and records each answer it gives.

## One Checked Assertion

src/testUtils/evals/check/checked-assertion.ts, a value:

```typescript
// given holds the one assertion no case writes: every question the model asked had a scripted answer.
export type AssertionSection = 'given' | 'vault' | 'tool_calls' | 'conversation'
export class CheckedAssertion {
  static held(
    section: AssertionSection,
    assertion: string,
    expected: string,
    actual: string,
  ): CheckedAssertion
  static broken(
    section: AssertionSection,
    assertion: string,
    expected: string,
    actual: string,
  ): CheckedAssertion
  readonly section: AssertionSection
  readonly assertion: string
  readonly expected: string
  readonly actual: string
  readonly held: boolean
}
```

## Writing The Results

src/testUtils/evals/report/suite-run.ts, a value; ResultsFolder.create reads it from git, the environment and manifest.json:

```typescript
export interface SuiteRun {
  commit: string
  uncommittedChanges: boolean
  provider: string
  model: string
  pluginVersion: string
  startedAt: Date
}
```

src/testUtils/evals/report/run-log.ts:

```typescript
export class RunLog {
  // The case, every assertion with broken ones first, a link to the transcript, then the vault diff.
  static build(
    suiteRun: SuiteRun,
    evalCase: EvalCase,
    runNumber: number,
    record: RunRecord,
    outcome: RunFailed | RunErrored,
  ): string
}
```

src/testUtils/evals/report/results-folder.ts, the one file using Node's fs and child_process:

```typescript
export class ResultsFolder {
  // evals/results/<timestamp>-<commit>[-dirty]-<model>, named once in beforeAll.
  static create(provider: string, model: string): ResultsFolder
  getPath(): string
  getSuiteRun(): SuiteRun
  // Each failed or errored run's log and transcript, under the case id, as the case finishes.
  writeCaseLogs(tally: CaseTally): void
  // The run block, finishedAt stamped now, then each case.
  writeResults(tallies: readonly CaseTally[]): void
}
```
