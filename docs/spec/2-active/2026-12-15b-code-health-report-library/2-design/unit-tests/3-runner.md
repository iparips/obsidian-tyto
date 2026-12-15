---
created: 2026-12-15
updated: 2026-12-15
---

# Runner

Test files in scripts/code-health-report/runner/tests, one per class: tool-paths.test.mjs, step-outcomes.test.mjs, report-steps.test.mjs.

## ToolPaths

### findBin

```text
resolve packageName/package.json from fromFile, else null
bin is a string: that path; an object: its entry named packageName
return the absolute path beside package.json
```

```text
a package with an object bin
  returns the entry named after the package
a package with a string bin
  returns it
a package not installed
  returns null
```

### resolve

```text
fallow and fallowTypeAware from packageUrl; eslint and vitest from root/package.json
coverageProvider: first of @vitest/coverage-v8, -istanbul found by findPackage from root, else null
```

```text
a root with eslint and vitest installed, and a package with neither fallow
  returns eslint and vitest paths under root, and null for both fallow paths
a root with @vitest/coverage-istanbul only
  returns its folder as coverageProvider
```

The root is realpathSync(mkdtempSync(...)): on macOS tmpdir() is /var/folders, a link, and the resolver returns /private/var/folders.

## StepOutcomes

### classify

The moved branches keep no tests of their own today; each gets one here, with the new check.

```text
code 0, or 1 from a findings tool: ran, unless step.output is declared and missing
otherwise: failed, fatal, with the note or exit code
```

```text
exit 0 with no output declared
  ran
exit 1 from eslint
  ran with findings
exit 1 from vitest
  failed with exit 1
exit 0 with a declared output that exists
  ran
exit 0 with a declared output missing
  failed, noting wrote no and the path
```

### ofSwitchedOff and ofToolNotFound

```text
ofSwitchedOff
  is off, not ran, not fatal, noting report.config.mjs
ofToolNotFound
  is failed and fatal, naming the step's missing dependency and the root
```

## ReportSteps

### build

```text
today's list in today's order, each with command from tools, off from its switch
coverage on with vitest and a provider: health takes --coverage and needs coverage; otherwise neither
missing: the first unresolved dependency of the step, else null
eslint: --config only when set; target sourceRoot
fallow: env FALLOW_TYPE_AWARE_BIN when tools.fallowTypeAware is set
```

```text
every switch on
  names today's steps in today's order
  passes the coverage folder under outDir to vitest, and declares coverage-final.json as its output
  gives fallow-health the coverage file and the need
  passes --config and sourceRoot to both ESLint steps
  sets FALLOW_TYPE_AWARE_BIN on every fallow step
coverage switched off
  marks coverage off
  gives fallow-health neither --coverage nor a need
vitest missing
  sets coverage's missing to vitest
  gives fallow-health neither --coverage nor a need
no coverage provider
  sets coverage's missing to the provider
  gives fallow-health neither --coverage nor a need
eslint missing
  sets missing to eslint on both ESLint steps
fallow-hotspots switched off
  marks all five window steps off
eslintConfig null
  passes no --config
fallowTypeAware null
  sets no env on the fallow steps
```
