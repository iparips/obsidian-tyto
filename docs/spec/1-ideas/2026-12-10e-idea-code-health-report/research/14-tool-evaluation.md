---
created: 2026-12-13
updated: 2026-12-13
---

# Tool Evaluation

Judged from one full bun run report on 2026-12-13, run offline on a clean checkout: 36 steps, all ran, 41 seconds, exit 0, working tree clean afterwards. Coverage and the city earn their place as they come. fallow and the report lint need a small config each before their counts can be trusted. Do not build the unified tool yet.

## Verdicts

| Tool                 | Seconds  | Findings                        | Known false or noise           | Usable as it comes                     |
| -------------------- | -------- | ------------------------------- | ------------------------------ | -------------------------------------- |
| Vitest coverage      | 10-21    | 4 summary figures, 262 files    | none                           | yes                                    |
| fallow health        | 2        | 6 functions, score 82.7 (B)     | 4 outside the coverage scope   | the score, not yet the findings        |
| fallow hotspots      | 0.2 each | 85 to 273 files per window      | over half are test files       | no: tests crowd out production code    |
| fallow dupes         | 0.1      | 7 clone groups, 0.5% of lines   | 3 groups involve src/testUtils | yes                                    |
| fallow dead-code     | 0.1      | 99 issues                       | at least 8                     | after entry points are configured      |
| fallow architecture  | 0.1      | 0                               | n/a: no boundaries configured  | no: needs a config to check anything   |
| fallow security      | 0.2      | 4 tainted sinks                 | 4 of 4 not actionable          | no                                     |
| fallow viz           | 0.3      | 1.1 MB map of the module graph  | none seen                      | yes                                    |
| ESLint report config | 2-3      | 158 warnings in 81 of 262 files | about 22                       | yes, as a list of the skill's breaches |
| CodeCharta city      | 11       | 5 maps of 262 buildings each    | none                           | yes, with three clicks per load        |

## Coverage

- Statements 96.3%, branches 94.4%, functions 95.5%, lines 97.0%, over src less tests, src/testUtils and declarations.
- fallow matched all 262 coverage files by path, and the city carried line_coverage on all 262 buildings.
- The run cost 10 to 21 seconds against 8 for bun run test, so D1's choice to keep it out of verify still holds.

## fallow

### health and hotspots

- Of the 6 health findings, 4 carry estimated coverage because they sit outside the coverage scope: 1 in src/testUtils/builders.ts and 3 in scripts/report.mjs, the report's own untested script.
- The two in scope are real: the reducer in src/session/models/panel-reducer.ts at cyclomatic 22, and an arrow function in src/session/views/obsidian/entry-markdown-render.ts at CRAP 30 with measured coverage.
- The score's largest penalty is unit size, 10 of the 17.3 points lost, which agrees with the lint's 34 long functions.
- Hotspots rank tests with production code. In the month window 99 of 151 ranked files are tests or src/testUtils, and 6 of the top 10.

### dupes and dead code

- dupes found 103 duplicated lines in 14 instances. The four production pairs, such as src/agents/agents-md-repository.ts against src/skills/skill-repository.ts, read as candidates for a shared helper.
- dead-code's 99 issues: 51 unused class members (23 in src/testUtils), 28 unused types, 9 unused exports, 5 unused files, 2 unused dev dependencies, 2 unlisted binaries, 1 unlisted dependency and 1 duplicate export.
- Known false: all 5 unused files are entry points fallow does not recognise (version-bump.mjs, vite.evals.config.mts, eslint.report.config.mjs and two eval suite files). So are the fallow dev dependency and the ccsh and claude binaries, which scripts call by name.
- Likely real: vite imported by src/testUtils/evals without being listed, tslib listed but unused, and TurnSpendReport exported from two files. The class members, types and exports were not checked one by one.

### architecture and security

- architecture reports no cycles, and runs no boundary or policy detector without a config. As it comes it says nothing the main lint does not.
- security's 4 findings: 2 command-injection sinks in version-bump.mjs, an SSRF sink in src/model/providers/mistral-provider.ts and an HTML sink in src/session/views/TytoOwl.tsx. Each takes a value the code builds itself, not user input.

## ESLint Report Config

- naming-convention 38, max-lines-per-function 34, max-params 29, no-restricted-syntax 15, max-classes-per-file 14, max-depth 13, max-lines 10, complexity 3, no-param-reassign 2.
- Noise: 6 Fn-suffix flags on resolve, the parameter a Promise executor is handed. 2 max-lines flags on declaration-only files, src/engine/tools/tool-schemas.ts and a prompt section, as D7 expected.
- Disputed: 14 max-classes-per-file flags, most on files holding a union's states, where the skill's own union rule puts one class per state together. Either the rule exempts union files or the skill says which wins.
- The rest are breaches of the skill as written: 11 Result type names, 9 listener parameters without Fn, 10 files over 120 lines, 34 long functions.
- engine and session hold 96 of the 158 warnings.

## CodeCharta City

- Every map holds the 262 coverage files with rloc, max_complexity_per_function and line_coverage. number_of_commits covers the files touched in the window: 153 in the week map, 262 in all.
- The month map opened in the CodeCharta Web Studio with area rloc, height max_complexity_per_function and colour line_coverage. src/engine/tool-dispatcher.ts and src/session/models/panel-reducer.ts stand out as tall, and the gitlog import also offers temporal_coupling edges.
- Each load starts on default metrics, so the three choices are made by hand every time.

## Gaps A Custom Tool Would Fill

Most noise above is configuration, not a missing tool. In order:

1. A fallow config naming the entry points, and keeping tests out of hotspots, removes at least 8 false dead-code findings and the test-heavy rankings. No custom code.
2. Two exemptions in the report lint, for union files and Promise executors, remove about 20 warnings. No custom code.
3. The one gap left is a single per-file view. Findings sit in 20 files across three formats, and the city cannot show ESLint or fallow findings. Option 1 of [11-unified-tool.md](11-unified-tool.md), glue that writes lint and fallow counts per file into the city as CSV, closes it at the least cost.
4. Naming, blocks, state and comments stay unchecked by every tool here, as [10-model-judge.md](10-model-judge.md) expected.

Build option 2 of 11-unified-tool.md only if the glue's city still leaves a question the report cannot answer.
