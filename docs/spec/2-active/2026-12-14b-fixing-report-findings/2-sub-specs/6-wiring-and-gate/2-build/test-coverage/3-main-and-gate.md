# Test Coverage: main.ts And The Gate

## TytoPlugin (Plugin)

In src/tests/main.test.ts, through the recording Plugin mock.

### onload and addStartSessionEntryPoints

```text
onload()
  [i] register the owl icon
  [y] settings = migrated settings, adopting a legacy file and saving it
  [y] the view creator binds props read from the session store
  [y] the ribbon icon reveals the session leaf
  [y] the command reveals the session leaf
  [y] the settings tab builds its inputs from the current settings
```

- one test per line above, under onload

Gaps: none. Which settings win, saved or legacy, is LegacySettingsMigration's rule, tested in settings.

### updateSettings

```text
[y] merge the update and save it
```

- merges the update into the settings and saves the result

Gaps: none.

### sessionController

```text
[y] build on first use, then return the same controller
```

- registers one file-open listener, so the newest engine follows rather than a second

Gaps: none.

### onObsidianBackgrounded

```text
[y] call the listener when the document is hidden
[y] skip it when the document is visible
[y] the returned function removes the listener
```

- one test per line above, through the ribbon session's props

Gaps: none.

## CoverageGate (Report, new)

In scripts/code-health-report/report-page/tests/coverage-gate.test.mjs.

### listGaps

```text
listGaps(coverageFinal, root)
  [y] every file's gaps through CoverageSummary and CoverageGaps
  [y] each tagged with its path relative to root
```

- lists nothing when every function ran and lines pass 80 percent
- lists that file's gaps under its repo path when one of two files has a function no test runs

Gaps: none. Which gaps count is CoverageGaps's rule, tested beside it.
