---
created: 2026-12-14
updated: 2026-12-14
---

# Harness Source Fixes

Every class here is in the evals harness, src/testUtils/evals, so the tables carry no system column. Paths are after the folder moves in [05-folders.md](05-folders.md).

## One Run's Session Gets A Class

TurnDriver's private methods driveTurn and buildRun, and the record drive assembles, all read the same six objects, typed today by `ReturnType<TurnDriver['buildRun']>`. That concept gets a class of its own (find). Its fields are then typed, which also gives fallow a declared PanelRecorder to resolve getAnswers against.

TurnDriver also stops taking model, effort and transcript version apart from the suite run they come from (change). suite.eval.ts reads all three off the same values it hands SuiteRunReader, so a fourth fact about the run today means editing both call sites.

| Part                      | Today                                                                 | New                                                                     |
| ------------------------- | --------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| TurnDriver constructor    | sampleVault, provider, transcriptVersion, runTimeoutMs, model, effort | sampleVault, provider, suiteRun, runTimeoutMs = RUN_TIMEOUT_MS          |
| TurnDriver.drive          | 30 lines: builds app, run and record                                  | Builds the app and a RunSession, drives, saves editors, asks the record |
| TurnDriver.driveTurns     | (run: Run, utterances), the loop and its stop rule                    | (session: RunSession, utterances); the loop is D5-1's                   |
| driveTurn, buildRun       | Private on TurnDriver, taking `run`                                   | RunSession.driveTurn, and RunSession's constructor                      |
| followOpens, notes shown  | Private statics on TurnDriver                                         | Private statics on RunSession                                           |
| Transcript version string | Built in suite.eval.ts                                                | Built by RunSession from suiteRun's pluginVersion and commit            |
| Files                     | run/turn-driver.ts                                                    | run/turn-driver.ts, run/run-session.ts (new)                            |

suite.eval.ts's runnerOf passes suiteRun in place of transcriptVersion, model and effort. The two tests constructing TurnDriver pass a SuiteRun whose model and effort are EVAL_MODEL and EVAL_REASONING_EFFORT, so every engine is built as before.

run/run-session.ts (new): one run's session, which every utterance of a case shares.

```typescript
// The one session a run's utterances share: the shipped engine over a FakeApp,
// and the panel and transcript recorders listening to it.
export class RunSession {
  // Records the notes as shown before any turn runs.
  constructor(app: FakeApp, evalCase: EvalCase, provider: ChatProvider, suiteRun: SuiteRun)
  recordUtterance(utterance: string): void
  driveTurn(utterance: string, limitMs: number): Promise<DrivenTurn>
  buildRecord(turns: readonly TurnRecord[], timedOut: boolean): RunRecord
}

// What one turn appended, and whether it ran past its limit.
export interface DrivenTurn {
  turn: TurnRecord
  timedOut: boolean
}
```

If the constructor passes 20 lines, the EngineFactory call moves into `private buildEngine(app: FakeApp, settings: TytoSettings, target: TFile | null): EditEngine`, reading the recorders off the fields already set, and named for the shipped wiring it reproduces. Sub-specs 2 and 6 reshape EngineFactory.build, so that call is where their merge lands.

## The Run Heading And Totals Live Once

report.html and summary.md each build the same totals sentence and the same commit, model and plugin sentence (change: one edit, not two). fallow reports them as the clone at summary-markdown.ts 43 to 50 and report-page.ts 37 to 44.

| Part                  | Today                                            | New                                                            |
| --------------------- | ------------------------------------------------ | -------------------------------------------------------------- |
| describeTotals        | Private static on ReportPage and SummaryMarkdown | CaseTotals.describe                                            |
| Commit, model, plugin | Inline in each describeRun                       | SuiteRunLabel.describe; each describeRun adds its own ending   |
| Files                 | page/report-page.ts, page/summary-markdown.ts    | plus report/case-totals.ts, suite-run/suite-run-label.ts (new) |

```typescript
// report/case-totals.ts (new): the sentence report.html and summary.md open with.
export class CaseTotals {
  static describe(tallies: readonly CaseTally[]): string
}

// suite-run/suite-run-label.ts (new): "Commit abc1234, with uncommitted changes. Model m. Plugin 0.5.6."
export class SuiteRunLabel {
  static describe(suiteRun: SuiteRun): string
}
```

Each page escapes the label with what it ends with, as it escapes the whole sentence today, so neither page's bytes move.

### What Waits On Sub-spec 3

The second clone, summary-markdown.ts 59 to 67 against transcript-metadata.ts 61 to 70, phrases a StreamMedians as "first answer 1.2 s median" and "41 tok/s median". The harness needs that phrase list, not TranscriptMetadata: it holds provider calls, not a TranscriptSource. Sub-spec 3's design adds the shape that serves both, on the model both already import by path, which keeps its path:

```typescript
// src/session/transcript/models/stream-medians.ts (Session), a method sub-spec 3's design adds.
// Each median as the transcript and summary.md phrase it, left out where no call reached it.
describeFigures(): string[]
```

describeStreamTimes then keeps only its "Over N calls" sentence. If sub-spec 3 ships another public shape, C13 calls that instead.

## Smaller Reshapes

| File                           | Today                                                                        | New                                                                                          | Gain   |
| ------------------------------ | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- | ------ |
| suite-run/suite-run-reader.ts  | read takes env and runGitFn only to forward them to GitState                 | read(provider, model, reasoningEffort, git: GitFacts = GitState.read())                      | change |
| results/run-log.ts             | static build(suiteRun, evalCase, runNumber, record, outcome, transcriptKept) | constructor(suiteRun, transcriptKept); build(evalCase, runNumber, record, outcome)           | find   |
| results/console-reporter.ts    | Passes suiteRun and false on every run                                       | Holds a RunLog built in its constructor                                                      | find   |
| results/results-folder.ts      | Passes suiteRun and true on every run                                        | create builds the RunLog; the private constructor gains it, appended last                    | find   |
| results/results-json.ts        | buildCase holds a 22-line failedRuns callback                                | Private buildFailedRun(outcome, run, evalCase): object names results.json's failed-run entry | find   |
| case/parse/given-parser.ts     | parse checks the editor needs a target inline                                | Private parseEditorText(given, target), returning the text or null, names the rule           | find   |
| case/parse/eval-case-parser.ts | parseAll pushes into an array inside a loop, returning from inside it        | Parses every file with map, then returns the first failure                                   | find   |

GitFacts becomes SuiteRunReader's parameter type, which clears its unused finding. A run log's two facts fixed for the reporter's life, its suite run and whether transcripts are kept, are said once where the reporter is made; today `true` and `false` stand bare at each call.

parseAll still returns the first failing file's message, since parse is pure and the files keep their order. No test reaches that branch today, so C9 adds one before the change. No test reaches results.json's errored entry either, so C7 adds one before buildFailedRun.

## Unused Exports And Names

| File                               | Finding                                 | Fix                                                                   |
| ---------------------------------- | --------------------------------------- | --------------------------------------------------------------------- |
| check/checked-assertion.ts         | AssertionSection exported, read in file | Drop the export                                                       |
| case/parse/given-parser.ts         | ParsedGiven exported, read in file      | Drop the export                                                       |
| case/parse/then-parser.ts          | ParsedThen exported, read in file       | Drop the export                                                       |
| report/case-tally.ts               | CaseVerdict: Verdict suffix, and unused | CaseVerdictKind, not exported: the repo names a literal union ...Kind |
| provider/retrying-chat-provider.ts | Promise executor's `resolve`            | resolveFn, as D7 settles                                              |
