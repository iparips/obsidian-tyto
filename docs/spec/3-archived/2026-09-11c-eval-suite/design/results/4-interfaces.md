---
created: 2026-12-05
updated: 2026-12-05
---

# Design: New Interfaces For The Results

What [2-failed-runs.md](2-failed-runs.md) needs, beside the checks and the tally in [3-interfaces-checks.md](../runner/3-interfaces-checks.md).

## Recording The Panel

src/testUtils/evals/run/panel-recorder.ts, built per run. TurnDriver hands its publisher to EngineFactory.build, and its items to TranscriptSourceBuilder once the turn ends:

```typescript
export class PanelRecorder {
  // The run's TranscriptRepository, since SessionProgress advances its step range on every progress line.
  constructor(utterance: string, target: string | null, private transcriptRepository: TranscriptRepository)
  // SessionProgress's publisher over SessionListeners, each channel dispatched to PanelReducer as the panel does.
  buildPublisher(): TurnProgressPublisher
  // A scripted choice or question, requested then answered through the reducer, as the panel settles one.
  recordChoice(request: ChoiceRequest, chosen: string | null): void
  recordQuestion(request: AnswerRequest): void
  // How the panel settles a turn once processUtterance returns.
  recordResult(result: TurnResult): void
  // One PanelTurn opened on the utterance, for TranscriptSourceBuilder (Session).
  getItems(): readonly PanelItem[]
}
```

ScriptedAnswerer takes the recorder as an appended constructor parameter, and records each answer it gives.

The recorder drives the shipped PanelReducer (Session) rather than appending entries itself. An entry appended directly would skip the step-range bookkeeping in SessionProgress (Session), and the transcript's turn steps would index the wrong lines.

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

The writers live in src/testUtils/evals/results, since the report folder holds what both the console and the folder read. src/testUtils/evals/results/suite-run.ts, a value; ResultsFolder.create reads it from git, the environment and manifest.json. judgeModel joins it in group 11, with the judge:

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

src/testUtils/evals/results/run-log.ts:

```typescript
export class RunLog {
  // The case as written, intent to when, then every assertion with broken ones first, the vault diff and a link to the transcript.
  static build(
    suiteRun: SuiteRun,
    evalCase: EvalCase,
    runNumber: number,
    record: RunRecord,
    outcome: RunFailed | RunErrored,
    // False when the log is printed: the transcript section then says how to keep it.
    transcriptKept: boolean,
  ): string
}
```

GivenSection (Evals, new) beside it writes the case's given as lines and fences, for RunLog alone.

src/testUtils/evals/results/results-folder.ts uses Node's fs, and git-state.ts beside it child_process. ResultsJson builds the file's object from values alone, so no settings object reaches it:

```typescript
// Where a suite run's results go: a ResultsFolder for several cases or --report, else a ConsoleReporter. Each call lands as its run or case ends, so a suite stopped part way keeps what finished.
export interface CaseReporter {
  reportRun(evalCase: EvalCase, runNumber: number, record: RunRecord, outcome: RunOutcome): void
  reportCase(tally: CaseTally): void
  reportSuite(): void
  // Null when nothing is written to disk.
  getResultsPath(): string | null
}
export class SuiteRunReader {
  // Git, GITHUB_SHA and manifest.json; env and runGitFn default to process.env and git itself.
  static read(
    provider: string,
    model: string,
    env?: Record<string, string | undefined>,
    runGitFn?: RunGitFn,
  ): SuiteRun
}
export class ResultsFolder implements CaseReporter {
  // evals/results/<timestamp>-<commit>[-dirty]-<model>, named once in beforeAll.
  static create(suiteRun: SuiteRun, root?: string): ResultsFolder
  // Every run's log and transcript, under <group>/<case id>, as the run ends.
  reportRun(evalCase: EvalCase, runNumber: number, record: RunRecord, outcome: RunOutcome): void
  // results.json and report.html rewritten with every case so far, finishedAt null.
  reportCase(tally: CaseTally): void
  // results.json and report.html once more, finishedAt stamped now.
  reportSuite(): void
  getResultsPath(): string
}
export class ConsoleReporter implements CaseReporter {
  // Prints each failed run's RunLog, its transcript marked not kept.
  constructor(suiteRun: SuiteRun, printFn?: (text: string) => void)
}
```

src/testUtils/evals/eval-config.ts, one constant added, since group folders carry no number:

```typescript
// The order the report lists groups in; a group not named here follows, alphabetically.
export const EVAL_GROUP_ORDER = ['questions-about-my-notes', 'working-with-lists', 'editing-a-note']
```

GroupTitles (Evals, new) in report/ sorts groups by EVAL_GROUP_ORDER and titles them, for SuiteSummary and ResultsJson both. TextCut (Evals, new) holds the 600-character cut FailureReport and RunLog share.

src/testUtils/evals/report/suite-summary.ts:

```typescript
export class SuiteSummary {
  // One block per group in EVAL_GROUP_ORDER, a line per case: verdict, passes over runs, issue.
  static build(tallies: readonly CaseTally[]): string
}
```

src/testUtils/evals/page/, report.html built from values alone, as results.json is:

```typescript
export class ReportPage {
  // finishedAt is null while cases are still running.
  static build(suiteRun: SuiteRun, tallies: readonly CaseTally[], finishedAt: Date | null): string
}
export class CaseSection {
  static build(tally: CaseTally): string
  // The id a Needs a look link jumps to: <group>--<case id>.
  static getAnchor(tally: CaseTally): string
}
export class RunSection {
  static build(
    evalCase: EvalCase,
    runNumber: number,
    record: RunRecord,
    outcome: RunOutcome,
  ): string
}
export class GivenHtml {
  static build(evalCase: EvalCase): string
}
export class HtmlText {
  static escape(text: string): string
}
```
