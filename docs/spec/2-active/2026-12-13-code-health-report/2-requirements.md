---
created: 2026-12-13
updated: 2026-12-13
---

# Code Health Report From Existing Tools

## Motivation

Nothing measures Tyto's code today beyond lint and the unit suite passing. There is no coverage figure, no complexity figure, no view of where change concentrates, and no check of the code-generation skill's size limits beyond review.

The research in 2026-12-10e-code-health-report found free, local tools for each of these, and sketched a custom tool to unify them. Before building anything custom, this task wires up the existing tools as they come and judges what they produce on Tyto. The judgement decides whether the custom tool is worth building, and which gaps it would fill.

## In Scope

### One command, report files out

- A package script, bun run report, that runs every tool below and writes its output under a gitignored reports/ folder at the repo root, one subfolder per tool.
- It reports and never fails on findings. It fails only when a tool cannot run, and says which. A tool that signals findings through its exit code, as fallow does with 1, has not failed.
- It needs no account, no login, no API key and no paid tier, and contacts no service beyond what installing a package already does.
- verify, test, lint and the CI build stay as they are, per D1 and D3.
- prettier and the main ESLint run ignore reports/.
- Any cache or state folder a tool writes, such as fallow's .fallow/, is gitignored or pointed under reports/.

### Coverage

- @vitest/coverage-v8 as a dev dependency, pinned to the installed Vitest's version.
- A coverage block in vite.config.mts: include src/**/*.{ts,tsx}, exclude tests folders, src/testUtils and declaration files; reporters json, lcov, html and text-summary.
- Coverage stays off for bun run test. The report turns it on with --coverage.

### fallow

- fallow as a pinned dev dependency.
- health, with Vitest's coverage-final.json as its coverage input, so change risk (CRAP) uses measured coverage. Hotspots over each churn window in D2.
- dupes, dead-code and architecture.
- security, which is opt-in.
- viz, writing its self-contained HTML map.
- JSON and Markdown output for each command that offers both.
- No license, trial, coverage-cloud or telemetry command is run.

### ESLint report config

- A second flat config, eslint.report.config.mjs, run only by the report, using rules that already exist in ESLint core and typescript-eslint. No custom rules.
- The size and shape rules from research/06-rule-flags.md: max-lines, max-lines-per-function, max-depth, complexity, max-params, at the limits in D5.
- The block and naming rules from research/07-ddd-checks.md that an existing rule covers: max-classes-per-file, no-param-reassign with props, naming-convention for the Fn suffix and against Result and Verdict type names, and no-restricted-syntax against for, while and do loops.
- It lints src only, per D7, and sets up its own TypeScript parser, since a config given with --config does not inherit the main one.
- Every rule at warn, written with ESLint's JSON formatter.

### Code city

- CodeCharta's ccsh, per D4: unifiedparser over the coverage scope, coverageimport of the lcov file, and gitlogparser log-scan over a git log cut to each churn window in D2 and to the same scope.
- The coverage scope is the coverage block's: src, less tests folders, src/testUtils and declaration files. Over all of src, every test file would be a building with no coverage.
- ccsh modify re-roots each churn map at src, since git paths start at the repo root and the other maps at src.
- ccsh merge into one .cc.json.gz map per churn window.
- When Java or ccsh is missing, the report skips the city, says why, and runs the rest.

### Developer docs

- A page under docs/developer on running the report, what each output file holds, and how to open the city in the CodeCharta Web Studio. Listed in CONTRIBUTING.md's index of docs/developer.

### Judging the tools

- After a first full run, a written evaluation of each tool on Tyto: what it found, how many findings were false or noise, run time, and whether its output was usable as it comes.
- It closes with the gaps the custom tool in research/11-unified-tool.md would fill, if any. It goes in the research folder as research/14-tool-evaluation.md, beside the recommendation it tests.

## Out of Scope

- Custom ESLint rules, ts-morph scripts and ArchUnitTS: the block checks that no existing rule covers wait for the evaluation.
- The model judge (research/10-model-judge.md) and the unified tool and treemap view (research/11 and 12).
- Glue that converts one tool's output into another's input, such as ESLint flags or folder counts into the city as CSV. The evaluation says whether it is wanted.
- Security tools outside fallow: gitleaks, osv-scanner and the ESLint security plugins (research/13-bugs-and-security.md), per D6.
- Fixing anything the report finds. Findings are input to later work.
- The skill's 10-files-per-folder limit. No existing rule counts files in a folder; the city shows a folder's file count as its area.
- Mutation testing, type-coverage and other on-demand tools from research/08-other-dimensions.md.

## References

### Task

- [research/09-recommendation.md](../../1-upcoming/2026-12-10e-code-health-report/research/09-recommendation.md) - open first: the toolchain this task implements, minus the parts named out of scope
- [research/06-rule-flags.md](../../1-upcoming/2026-12-10e-code-health-report/research/06-rule-flags.md) and [research/07-ddd-checks.md](../../1-upcoming/2026-12-10e-code-health-report/research/07-ddd-checks.md) - open when choosing the ESLint report config's rules
- [research/05-code-city.md](../../1-upcoming/2026-12-10e-code-health-report/research/05-code-city.md) - open when writing the ccsh commands and the git log for each window
- vite.config.mts - the Vitest config the coverage block joins
- eslint.config.mjs - the main config, whose ignores gain reports/ and whose rules the report config builds on
- package.json - the scripts and dev dependencies the report adds to

### Project

- [CONTRIBUTING.md](../../../../CONTRIBUTING.md) - open when adding the developer page to its index
