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
}
```

src/testUtils/evals/eval-config.ts, constants:

```typescript
// Pinned apart from DEFAULT_SETTINGS, so moving the settings default does not move the suite (D4).
export const EVAL_MODEL = 'mistral-medium-latest'
export const EVAL_CONCURRENCY = 4
// Where the sample vault keeps its skills, fixed for every case like the model.
export const EVAL_SKILLS_PATH = '0 - Meta/Skills'
export const API_KEY_VARIABLE = 'MISTRAL_API_KEY'
export const RESULTS_FOLDER = 'evals/results'
export const RETRY_DELAYS_MS = [2000, 4000, 8000]
```

src/testUtils/evals/run/daily-notes-settings.ts, a value read from evals/vault/.obsidian/daily-notes.json:

```typescript
export class DailyNotesSettings {
  // A key the file leaves out takes Obsidian's default: the vault root, YYYY-MM-DD, no template.
  static parse(source: string): Attempt<DailyNotesSettings>
  getNotePathFor(today: Date): string
  getTemplatePath(): string | null
  buildNoteText(templateText: string, noteName: string): string
}
```

src/testUtils/evals/run/sample-vault.ts:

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

src/testUtils/evals/run/retrying-chat-provider.ts:

```typescript
export class RetryingChatProvider implements ChatProvider {
  constructor(private provider: ChatProvider, private waitFn: (ms: number) => Promise<void> = wait)
  complete(messages: ChatMessage[], tools: ToolSchema[], signal?: AbortSignal): Promise<Outcome<ChatTurn>>
}
```

src/testUtils/evals/run/turn-driver.ts, one run against a fresh vault:

```typescript
export class TurnDriver {
  // transcriptVersion is the transcript's Plugin row: the version, eval and the commit.
  constructor(private sampleVault: SampleVault, private provider: ChatProvider, private transcriptVersion: string)
  drive(evalCase: EvalCase): Promise<RunRecord>
}
```

src/testUtils/evals/run/case-runner.ts:

```typescript
export class CaseRunner {
  constructor(private driver: TurnDriver)
  // Runs one after another, so a case's runs never compete with each other for the rate limit.
  runCase(evalCase: EvalCase): Promise<CaseTally>
}
```

src/testUtils/evals/suite.eval.ts declares one describe per group folder and one test.concurrent per case file in it, so Vitest's own output reads by group; skipped by describe.skipIf without the key, creates the ResultsFolder in beforeAll, writes each case's logs as it finishes, and writes results.json in afterAll. src/testUtils/evals/node-window.ts is its setup file: `globalThis.window ??= globalThis`.
