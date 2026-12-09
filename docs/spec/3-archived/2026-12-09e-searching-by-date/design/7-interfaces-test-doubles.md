---
created: 2026-12-09
updated: 2026-12-09
---

# Searching By Date: Test Double Interfaces

What testUtils and the eval harness gain. Production changes are in [6-interfaces-changes.md](6-interfaces-changes.md).

## testUtils

src/testUtils/fake-vault.ts:

```typescript
  // Mutable through withConfigDir alone, so one test can read a vault whose config folder is not .obsidian.
  configDir = '.obsidian'
  get adapter(): DataAdapter

  withConfigDir(dir: string): this

  withConfigFile(name: string, source: string): this
  // core-plugins.json with daily-notes on, and daily-notes.json holding the format.
  withDailyNotesFormat(format: string): this
```

The adapter is the existing FakeAdapter (testUtils), whose read throws on a missing file as Obsidian's does.

src/testUtils/builders.ts: EnginePartsOptions gains an optional dailyNoteFormatReader, which anEngine passes to TurnRunnerFactory after options.nowMsFn (builders.ts:113-131). aTurnState appends a defaulted parameter, so every existing call compiles unchanged:

```typescript
  dailyNoteFormat: DailyNoteFormat | null = null,
```

src/testUtils/**mocks**/obsidian.ts exports moment.

src/testUtils/evals/vault/sample-vault.ts appends a constructor parameter, filled by fromFiles, and a getter:

```typescript
    // .obsidian files by name, such as daily-notes.json, kept apart from the notes.
    private readonly configFiles: ReadonlyMap<string, string>,

  getConfigFiles(): ReadonlyMap<string, string>
```

src/testUtils/evals/run/fake-app.ts appends a defaulted parameter to forCase, so engine-factory.test.ts:26 and fake-app.test.ts:35 compile unchanged:

```typescript
    configFiles: ReadonlyMap<string, string> = new Map(),
```
