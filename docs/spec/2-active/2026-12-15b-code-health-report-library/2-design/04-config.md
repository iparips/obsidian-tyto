---
created: 2026-12-15
updated: 2026-12-15
---

# report.config.mjs

A default-exported object in report.config.mjs at the directory the bin runs in, as 2026-12-15-report-scope-and-severity's D7 chose. Every setting is optional. ReportConfig (Report, new) loads, checks and defaults it before anything is deleted or run (D12).

## Settings

| Setting           | Type                                   | Default                       | Read by                                                         |
| ----------------- | -------------------------------------- | ----------------------------- | --------------------------------------------------------------- |
| sourceRoot        | folder below the repo root             | 'src'                         | the scope walk, the git log pathspec, ESLint's target, the tree |
| sourceFiles       | array of repo-relative globs           | ['**/*.{ts,tsx}']             | the scope: a file under sourceRoot matching one is in it        |
| excludedFiles     | array of repo-relative globs           | ['**/*.d.ts']                 | the scope: a file matching one is out, whatever else matches    |
| testFiles         | array of repo-relative globs           | ['**/*.{test,spec}.{ts,tsx}'] | the scope: a file matching one is a test file                   |
| outDir            | folder below the repo root             | 'reports'                     | every file the run writes, and the folder it deletes first      |
| eslintConfig      | file path from the repo root, or null  | null                          | both ESLint steps' --config; null leaves ESLint to find its own |
| eslintRuleWeights | object of rule id to number, 0 or more | {}                            | the priority ranking; an unlisted rule weighs 10                |
| steps             | object of step switch to boolean       | every switch true             | the step list; false switches a step off                        |

The globs match with minimatch (Report) and dot: true, so sourceFiles and excludedFiles match exactly what today's /\.tsx?$/ and /\.d\.ts$/ match. testFiles keeps today's minimatch call, without dot.

steps is merged over the defaults, so `steps: { coverage: false }` switches coverage alone off. Its switches:

| Switch              | Steps it covers              |
| ------------------- | ---------------------------- |
| coverage            | coverage                     |
| fallow-health       | fallow-health                |
| fallow-hotspots     | fallow-hotspots-week to -all |
| fallow-dupes        | fallow-dupes                 |
| fallow-dead-code    | fallow-dead-code             |
| fallow-architecture | fallow-architecture          |
| fallow-security     | fallow-security              |
| fallow-viz          | fallow-viz                   |
| eslint              | eslint and eslint-html       |

report-page has no switch. It is the report.

## When The File Is Missing

Every setting takes its default, and the run prints one line first: `No report.config.mjs, so every setting takes its default.`

## When The File Is Wrong

findProblems returns every problem at once, one line each. The bin prints them under `report.config.mjs:` and exits 1, before it deletes outDir or starts a step. A run with problems writes nothing.

| Problem                                                                                           | Line printed                                                                   |
| ------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| The module throws on import                                                                       | could not load: the error's message                                            |
| The default export is not a plain object                                                          | must export default an object of settings                                      |
| A key not in the table                                                                            | unknown setting fooBar; the settings are sourceRoot, sourceFiles, ...          |
| A value of the wrong type                                                                         | testFiles must be an array of glob strings                                     |
| sourceRoot or outDir empty, absolute, ., holding .., or not in normal form, such as lib/ or ./lib | outDir must be a folder below the repo root                                    |
| sourceRoot not an existing folder                                                                 | sourceRoot lib is not a folder                                                 |
| outDir holding a file git tracks                                                                  | outDir src holds files git tracks, and the report deletes it on every run      |
| eslintConfig naming no file                                                                       | eslintConfig eslint.report.mjs is not a file                                   |
| A weight negative, NaN or not a number                                                            | eslintRuleWeights max-lines must be a number, 0 or more                        |
| A steps key not in the switch table, or a non-boolean value                                       | unknown step switch fallow-dupe; the switches are coverage, fallow-health, ... |

The tracked-files check runs `git ls-files -- <outDir>` in the repo root. It is what stops `outDir: 'src'` deleting the source, which a path check alone cannot tell from `outDir: 'reports'`.

A load error is reported alone, since there is no object to check further.

## Tyto Against The Defaults

Tyto sets testFiles, eslintConfig and eslintRuleWeights, per [03-package.md](03-package.md). Its sourceRoot, sourceFiles, excludedFiles and outDir are today's values, which the defaults reproduce, and every step is on.
