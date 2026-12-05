---
created: 2026-12-05
updated: 2026-12-05
---

# Design: New Interfaces For The Run

The run, in build order; the checks and the report follow in [3-interfaces-checks.md](3-interfaces-checks.md). The fakes and the case come first, in [3-interfaces.md](../fakes/3-interfaces.md) and [5-interfaces.md](../cases/5-interfaces.md).

## The Run

src/testUtils/evals/case/eval-case-parser.ts:

```typescript
export class EvalCaseParser {
  // path is <group>/<id>.yaml under evals/cases. Fails naming the file and the field: a malformed case is the author's error, not the model's.
  static parse(path: string, source: string): Attempt<EvalCase>
  // Every case file, keyed <group>/<id>.yaml; two cases with one id fail naming both paths.
  static parseAll(sources: ReadonlyMap<string, string>): Attempt<EvalCase[]>
}
```

src/testUtils/evals/case/case-files.ts, the loader the suite and the seed-case test share:

```typescript
export class CaseFiles {
  // evals/cases/**/*.yaml through import.meta.glob, parsed with parseAll.
  static load(): Attempt<EvalCase[]>
}
```

src/testUtils/evals/case/case-selection.ts, so a trial run costs one case once rather than the suite:

```typescript
export class CaseSelection {
  // filter is EVAL_CASE, comma-separated ids; runs is EVAL_RUNS, overriding each chosen case's count. An unknown id fails.
  static select(
    cases: readonly EvalCase[],
    filter: string | undefined,
    runs: string | undefined,
  ): Attempt<EvalCase[]>
}
```

src/testUtils/evals/eval-config.ts, constants:

```typescript
// Pinned apart from DEFAULT_SETTINGS, so moving the settings default does not move the suite (D4).
export const EVAL_MODEL = 'mistral-medium-latest'
// Where the sample vault keeps its skills, fixed for every case like the model.
export const EVAL_SKILLS_PATH = '0 - Meta/Skills'
export const API_KEY_VARIABLE = 'MISTRAL_API_KEY'
export const RESULTS_FOLDER = 'evals/results'
export const RETRY_DELAYS_MS = [2000, 4000, 8000]
export const CASE_FILTER_VARIABLE = 'EVAL_CASE'
export const RUNS_VARIABLE = 'EVAL_RUNS'
export const RUN_TIMEOUT_MS = 5 * 60 * 1000
export const ACCOUNT_FAILURES_TO_STOP = 3
```

src/testUtils/evals/vault/daily-notes-settings.ts, a value read from evals/vault/.obsidian/daily-notes.json:

```typescript
export class DailyNotesSettings {
  // A key the file leaves out takes Obsidian's default: the vault root, YYYY-MM-DD, no template.
  static parse(source: string): Attempt<DailyNotesSettings>
  getNotePathFor(today: Date): string
  getTemplatePath(): string | null
  buildNoteText(templateText: string, noteName: string): string
}
```

src/testUtils/evals/vault/sample-vault.ts:

```typescript
export interface SampleNote {
  content: string
  mtime: number
}
export class SampleVault {
  // evals/vault through import.meta.glob, .obsidian/daily-notes.json included, and evals/modified.yaml.
  static load(): Attempt<SampleVault>
  static fromFiles(files: Record<string, string>, modifiedSource: string): Attempt<SampleVault>
  getNotesFor(evalCase: EvalCase): ReadonlyMap<string, SampleNote>
  getDailyNotesSettings(): DailyNotesSettings
}
```

src/testUtils/evals/run/fake-app.ts, the App a PluginScope is built over:

```typescript
export class FakeApp {
  readonly vault: FakeVault
  readonly workspace: FakeWorkspace
  static forCase(
    notes: ReadonlyMap<string, SampleNote>,
    evalCase: EvalCase,
    nowFn: () => Date,
    dailyNotes: DailyNotesSettings,
  ): FakeApp
  asApp(): App
  saveOpenEditors(): Promise<void>
  getNotes(): ReadonlyMap<string, string>
  // A note daily-notes or a declared command created, which changed_only allows by default.
  getNotesCreatedByCommands(): readonly string[]
}
```

src/testUtils/evals/run/scripted-answerer.ts, built per run:

```typescript
export class ScriptedAnswerer {
  constructor(private lists: ScriptedAnswerLists, private mode: OpenMode, private panel: PanelRecorder)
  buildAskers(): EngineAskers
  // Each question the case had no answer left for. A run with any fails (FR8).
  getUnscriptedAsks(): readonly string[]
}
```

src/testUtils/evals/provider/, the wrappers the suite builds around MistralProvider (Model), outermost first:

```typescript
// Shared by every case: after ACCOUNT_FAILURES_TO_STOP 401, 402 or 403 failures in a row it answers every call with its stop reason, so spent credit ends the suite with one message.
export class AccountFailureBreaker implements ChatProvider {
  constructor(private provider: ChatProvider)
  complete(messages: ChatMessage[], tools: ToolSchema[], signal?: AbortSignal): Promise<Outcome<ChatTurn>>
  // Null while the provider is still being called.
  getStopReason(): string | null
}
export class RetryingChatProvider implements ChatProvider {
  constructor(private provider: ChatProvider, private waitFn: (ms: number) => Promise<void> = wait)
  complete(messages: ChatMessage[], tools: ToolSchema[], signal?: AbortSignal): Promise<Outcome<ChatTurn>>
}
```

ProviderStatus (Evals, new) beside them reads the HTTP status out of MistralProvider's failure message for both.

src/testUtils/evals/run/turn-driver.ts, one run against a fresh vault:

```typescript
export class TurnDriver {
  // transcriptVersion is the transcript's Plugin row: the version, eval and the commit.
  // A run past runTimeoutMs, RUN_TIMEOUT_MS by default, is cancelled through EditEngine.cancelTurn and recorded as timedOut.
  constructor(private sampleVault: SampleVault, private provider: ChatProvider, private transcriptVersion: string, private runTimeoutMs?: number)
  drive(evalCase: EvalCase): Promise<RunRecord>
}
```

src/testUtils/evals/run/case-runner.ts:

```typescript
export class CaseRunner {
  constructor(private driver: TurnDriver, private reporter: CaseReporter)
  // Runs one after another, so a case's runs never compete with each other for the rate limit; each run is reported as it ends, then the case.
  runCase(evalCase: EvalCase): Promise<CaseTally>
}
```

src/testUtils/evals/suite.eval.ts declares one describe per group folder and one test.concurrent per case file in it, so Vitest's own output reads by group; skipped by describe.skipIf without the key, creates the ResultsFolder in beforeAll, writes each case's logs as it finishes, and writes results.json in afterAll. src/testUtils/evals/node-window.ts is its setup file: `globalThis.window ??= globalThis`.
