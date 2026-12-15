---
created: 2026-12-15
updated: 2026-12-15
---

# Unit Tests: main.ts And The Coverage Gate

## TytoPlugin

In src/tests/main.test.ts. Each test builds `new TytoPlugin(app, manifest)` over a FakeVault and a FakeSessionWorkspace, awaits onload, and reads what the Plugin mock recorded.

### onload

```text
register the owl icon
settings = migrate the saved settings
register the session view, whose props come from the session controller
add the ribbon icon and the start-session command, both opening the session
add the settings tab, building its inputs from the current settings
```

```text
nothing is saved and a legacy settings file exists
  adopts the legacy settings and saves them
Obsidian opens the session view
  the view reads its props from the session store
the user clicks the ribbon icon
  reveals the session leaf
the user runs the start-session command
  reveals the session leaf
the settings tab renders
  builds its inputs from the plugin's current settings
```

Which settings win, saved or legacy, is LegacySettingsMigration's rule, tested in settings. The one case reaches both of main.ts's data arrows.

### updateSettings

```text
settings = { ...settings, ...update }; save them
```

```text
merges the update into the settings and saves the result
```

### sessionController

```text
build the controller on first use, then return the same one
```

```text
two sessions are opened
  registers one file-open listener, so the newest engine follows rather than a second
```

### onObsidianBackgrounded

```text
listen for visibilitychange on the active document
call the listener only when the document is hidden
return a function removing the listener
```

```text
the document becomes hidden
  calls the listener
the document becomes visible
  does not call the listener
the returned function has run
  no longer calls the listener when the document hides
```

The test reaches it through the props' onObsidianBackgrounded, which the panel calls, after opening a session.

## CoverageGate

In scripts/code-health-report/report-page/tests/coverage-gate.test.mjs, which Tyto's vitest include already matches and the package's files list leaves out of a pack, over a coverage-final.json literal of one or two files.

### listGaps

```text
for each file in coverageFinal: CoverageGaps.toFindings(CoverageSummary.build(file))
tag each finding with the file's repo path
```

```text
every file has every function run and 80 percent of lines covered
  lists nothing
one of two files has a function no test runs
  lists that file's gap under its repo path
```

Which gaps count is CoverageGaps's rule, already tested in scripts/code-health-report/report-page/tests, so the gate's tests prove only that it reads every file and keeps the path.
