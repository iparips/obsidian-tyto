---
created: 2026-12-15
updated: 2026-12-15
---

# Doctor

Test files in scripts/code-health-report/runner/tests: setup-facts.test.mjs and report-doctor.test.mjs. ReportDoctor's tests build facts and tools inline, so they spawn nothing.

## ToolPaths.findPackage

```text
resolve packageName/package.json from fromFile; return its folder, or null
```

```text
an installed package
  returns its folder
a package not installed
  returns null
```

## SetupFacts.read

```text
configFound: report.config.mjs exists; versions: each resolved tool's package.json version
coverageProvider: first of @vitest/coverage-v8, -istanbul resolving from root, else null
fallowConfig: first of .fallowrc.json, .fallowrc.jsonc in root, else null
gitRoot: git rev-parse --show-toplevel in root, null on failure
nodeVersion and nodeIsBun: from node -p, null version when node will not start
pageBundle: packageDir/dist/page.js when it exists, else null
```

Each case uses a realpathSync temporary folder, with git init where the case needs a work tree.

```text
a folder with no config, git or fallow config
  reports each absent: configFound false, gitRoot null, fallowConfig null
a git work tree with .fallowrc.jsonc and @vitest/coverage-v8 installed
  reports the root, the config's name and the provider
a resolved tool
  reports its package.json version
a package folder holding dist/page.js
  reports the bundle's path
node on the PATH
  reports its version, and nodeIsBun false
```

## ReportDoctor.examine

```text
one check per step switch, then coverage provider, type-aware, fallow config, git, node, page bundle
switch false: off; tool null: fail with fix; else ok with path and version
settings null: no switch checks
```

```text
every tool and fact present
  returns every check ok
a switch off
  returns off for it, and no fail even though its tool is missing
eslint missing with the eslint switch on
  fails the eslint check, offering to add eslint to devDependencies
no coverage provider
  fails when coverage is on
  returns no provider check when coverage is off
fallow-type-aware missing
  warns
no fallow config with a fallow step on
  warns
not a git work tree
  fails
nodeIsBun true
  fails, naming bun --bun
no page bundle
  fails, naming the build script
settings null
  returns no switch checks, and the rest
```

## ReportDoctor.hasFailures

```text
true when any check is fail; warn and off do not count
```

```text
a warn and an off only
  is false
one fail
  is true
```

## ReportDoctor.renderSetupLines and renderDiagnosis

```text
renderSetupLines: one line per warn or fail, with its fix; empty when none
renderDiagnosis: Config, Tools, Steps, Environment sections, every check, settings marked default or set
```

```text
renderSetupLines
  writes one line per warn and fail, each with its fix
  writes nothing when every check is ok or off
renderDiagnosis
  marks a setting from the file as set, and an absent one as default
  lists config problems under Config, and leaves out Steps when settings is null
  shows each tool's version and path, or missing with its fix
```
