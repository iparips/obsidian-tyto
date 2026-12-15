# Runner Coverage

Every runner branch is tested except node failing to start in SetupFacts (Report).

## ReportConfig (Report, new)

### load and applyDefaults

```text
load(root)
  [y] no report.config.mjs: null
  [y] import it and return its default export; [y] rethrow what the import throws
applyDefaults(raw)
  [y] defaults, then raw, then steps merged over the default switches
```

- report-config.test.mjs: load's three cases, applyDefaults' two

### findProblems

```text
findProblems(raw, root)
  [y] not a plain object: the one problem
  [y] unknown key: names it and lists the settings
  [y] globs not an array of strings
  [y] folder: absolute, holding .., ., not in normal form
  [y] sourceRoot not a folder; [y] outDir holding tracked files; [y] outDir git ignores
  [y] eslintConfig not a string or null; [y] naming no file
  [y] weights not an object; [y] a weight negative
  [y] steps not an object; [y] unknown switch; [y] non-boolean switch
  [y] several problems: every one
```

Gaps: none.

## ToolPaths (Report, new)

```text
findBin: [y] object bin by package name; [y] string bin; [y] not installed: null
findPackage: [y] installed: folder; [y] not installed: null
resolve: [y] fallow pair from packageUrl, eslint and vitest from root; [y] istanbul when v8 is absent
```

Gaps: none.

## SetupFacts (Report, new)

```text
read(root, packageDir, tools)
  [y] versions from the nearest package.json above each bin
  [y] fallowConfig found; [y] none
  [y] gitRoot from rev-parse; [y] null outside a work tree
  [y] node version and nodeIsBun false; [n] node will not start; [i] Bun's shim, checked by hand
  [y] pageBundle present; [y] absent
```

Gaps: node failing to start, and nodeIsBun true from a real shim. The bun --bun run check by hand saw the fail line.

## ReportDoctor, ToolChecks and EnvironmentChecks (Report, new)

```text
examine
  [y] settings null: judged as if every step is on
  tool: [y] resolved ok; [y] missing, every step running it off: off; [y] missing and needed: fail
  [y] type-aware missing: warn
  [y] provider: coverage off, no check; [y] missing with coverage on: fail
  fallow config: [y] found; [y] missing, all fallow off: off; [y] missing: warn
  [y] git missing: fail; [y] node null: fail; [y] node is Bun: fail; [y] no bundle: fail
hasFailures: [y] warn and off only; [y] one fail
renderSetupLines: [y] warn and fail lines; [y] empty when ok or off
renderDiagnosis: [y] not found line; [y] set and default; [y] problems, no Steps; [y] tools; [y] steps
```

Gaps: none.

## ReportSteps (Report, new)

```text
build(run)
  [y] today's order; [y] coverage folder and output; [y] health with coverage and need
  [y] health without either: coverage off, vitest missing, provider missing
  [y] missing per step; [y] hotspot switch covers five steps
  [y] eslint --config only when set, target sourceRoot
  [y] FALLOW_TYPE_AWARE_BIN when the companion resolved; [y] none when it did not
```

Gaps: none.

## StepOutcomes (Report, new)

```text
classify: [y] exit 0; [y] eslint exit 1 with findings; [y] vitest exit 1 failed
          [y] output declared and present; [y] declared and missing: wrote no
ofSwitchedOff: [y]   ofToolNotFound: [y]
```

Gaps: none.
