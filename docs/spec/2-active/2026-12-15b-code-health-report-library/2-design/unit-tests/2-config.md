---
created: 2026-12-15
updated: 2026-12-15
---

# Config

Test file: scripts/code-health-report/runner/tests/report-config.test.mjs.

## ReportConfig

### load

Vitest cannot import a module from outside the project root: a scratch test importing a report.config.mjs from os.tmpdir() failed with "Cannot find module" on 2026-12-15, and passed from inside the root. So load's tests read two committed fixtures in runner/tests/fixtures: valid/report.config.mjs and throws/report.config.mjs.

```text
if no report.config.mjs in root: return null
return (await import(file)).default
```

```text
no file in the root
  returns null
a valid file
  returns its default export
a file that throws on import
  rejects with the file's error
```

### findProblems

```text
if raw is not a plain object: return [must export default an object]
collect, for every key: unknown key, or the key's type and path checks
sourceRoot: folder check on disk; outDir: git ls-files in root, a failed git counting as none tracked
eslintConfig: file check on disk; weights and steps: per entry
```

```text
an empty object
  returns no problems
a default export that is not an object
  returns the one problem, and checks nothing further
an unknown key
  names it and lists the settings
a glob setting that is not an array of strings
  names the setting
a folder setting
  rejects an absolute path
  rejects a path holding ..
  rejects .
  rejects a sourceRoot that is not a folder in root
  rejects an outDir holding a file git tracks
  accepts an outDir git ignores
eslintConfig naming no file
  names the path
eslintRuleWeights with a negative weight
  names the rule
steps
  rejects an unknown switch, listing the switches
  rejects a non-boolean value
several problems
  returns every one
```

The two git cases run git init and git add in a temporary folder; no commit is needed, since ls-files lists the index.

### applyDefaults

```text
return { ...DEFAULT_SETTINGS, ...raw, steps: { ...DEFAULT_SETTINGS.steps, ...raw.steps } }
```

```text
an empty object
  returns DEFAULT_SETTINGS
steps naming one switch
  keeps every other switch on
```
