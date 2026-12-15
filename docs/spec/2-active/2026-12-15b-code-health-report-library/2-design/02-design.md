---
created: 2026-12-15
updated: 2026-12-15
---

# Design: Code Health Report Library

## Goal

Move scripts/report.mjs and scripts/report-page into scripts/code-health-report, a Bun workspace package with one bin that reads report.config.mjs from the directory it runs in and writes one output folder. Tyto runs it through bun run report and gets the same page and ranking.

Decisions D8 to D14 are in [decisions/1-index.md](decisions/1-index.md), all resolved. D9, D10 and D13 changed a requirements line each, noted in [10-review.md](10-review.md).

## Topic Files

- [03-package.md](03-package.md) - the package's path, files, bin, dependencies, and every Tyto file that changes around it
- [04-config.md](04-config.md) - report.config.mjs: every setting, its default, and what an unknown or malformed one does
- [05-runner-and-page.md](05-runner-and-page.md) - finding each tool, the setup check and --doctor, the step list, the page bundle, the source root and the priorities wording
- [06-interfaces.md](06-interfaces.md) - every new class and changed signature
- [07-readme.md](07-readme.md) - the package README's text
- [08-tyto-doc.md](08-tyto-doc.md) - docs/developer/3-code-health-report.md's replacement text
- [09-tasks.md](09-tasks.md) - the build order
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, per class

## Behaviour Change

| Concern                     | Today                                                    | New                                                                                       |
| --------------------------- | -------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| How Tyto starts it          | bun scripts/report.mjs                                   | bun run report builds the page bundle, then runs the code-health-report bin under Bun     |
| How another repo starts it  | Cannot                                                   | code-health-report from its root, under Node or Bun                                       |
| Settings                    | testFiles only, imported by path                         | Eight settings, each defaulting to Tyto's old value; file optional                        |
| Unknown or malformed config | Not checked                                              | Every problem printed, exit 1, outDir left untouched                                      |
| Finding fallow              | fallow on PATH, from Tyto's devDependencies              | The package's own pinned fallow, with its type-aware companion named explicitly           |
| Finding ESLint and Vitest   | On PATH                                                  | Resolved from the repo root; a missing one fails its step with a note                     |
| Setup check                 | None                                                     | Missing tools and environment problems printed with fixes; the run carries on             |
| --doctor                    | None                                                     | A full diagnosis of config, tools, steps and environment; writes nothing                  |
| Coverage folder             | reportsDirectory in vite.config.mts                      | Passed on the command line; the repo's reporters must include json                        |
| Coverage wrote no JSON      | report-page fails reading it                             | The coverage step fails, naming the missing file                                          |
| A switched-off step         | Not possible                                             | Outcome off in the summary and on the page, exit code unaffected                          |
| fallow health, coverage off | Not possible                                             | Runs without --coverage                                                                   |
| Light ESLint rules          | Two Tyto rule ids in the library at 3                    | eslintRuleWeights in config, each rule otherwise 10                                       |
| priorities.md wording       | Names bun run report, reports/ and describe callbacks    | Names code-health-report and index.html; each configured rule weight in the score line    |
| Page script                 | Bun.build at report time                                 | dist/page.js, built before the run and read from disk                                     |
| Page tree root              | src, written into four page files                        | data.sourceRoot                                                                           |
| Exit code                   | 0 when every tool ran, 1 otherwise                       | Unchanged, plus 1 for a config problem; an off step never sets it                         |

Tyto's outputs keep their paths, and its page and ranking their content. Its priorities.md changes in wording only.

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant User as bun run report [Tyto]
    participant Bin as code-health-report.mjs [Report]
    participant Config as ReportConfig [Report, new]
    participant Doctor as ReportDoctor [Report, new]
    participant Steps as ReportSteps [Report, new]
    participant Tool as tool process [Repo]
    participant Writer as ReportPageWriter [Report]

    alt "Today"
        User->>Bin: bun scripts/report.mjs
        Note over Bin: imports ../report.config.mjs, spawns vitest, fallow and eslint from PATH
        Bin->>Writer: write
        Note over Writer: Bun.build bundles the page script
    else "New"
        User->>Bin: bun scripts/code-health-report/bin/code-health-report.mjs
        Bin->>Config: load
        Config-->>Bin: raw default export, or empty when no file
        Bin->>Config: findProblems
        alt "Config has problems"
            Config-->>Bin: problems
            Note over Bin: prints each, exits 1, deletes nothing
        else "Config is valid"
            Bin->>Config: applyDefaults
            Config-->>Bin: settings
            Bin->>Doctor: examine
            Doctor-->>Bin: checks
            Note over Bin: prints warn and fail checks and carries on, --doctor prints all and exits
            Note over Bin: deletes outDir
            Bin->>Steps: build
            Steps-->>Bin: steps, the switched-off ones marked off
            loop "each step"
                Note over Bin: off records off, a missing bin records failed
                Bin->>Tool: spawn bin path
                Tool-->>Bin: exit code
            end
            Bin->>Writer: write
            Note over Writer: reads dist/page.js, inlines it
        end
    end
```

## Out Of Scope

- More than one source root. One root heads the tree; D13.
- Windows. The runner spawns each tool's bin by path, through its shebang, as it spawns tool names today.
- The package's own Vitest config and devDependencies: its tests run under Tyto's until it moves to its own repo (D1).
- A dead coverage link when a repo's Vitest config has no html reporter. The README says to list it.
- Toolbar.findNearest (Report) recursing forever on a path outside the tree, such as ?path=zzz. It does so today with src.
- Splitting report-page, which already holds 17 files against the 10-file package limit.

## References

- [1-requirements/1-requirements.md](../1-requirements/1-requirements.md) - the boundary this design draws in files
- [1-requirements/decisions/1-index.md](../1-requirements/decisions/1-index.md) - D1 to D7
- [2026-12-14b-fixing-report-findings](../../2026-12-14b-fixing-report-findings/index.md) - active, reads reports/; what it relies on is listed in [10-review.md](10-review.md)
- Every changed site, with today's line, is listed in [09-tasks.md](09-tasks.md) under the commit that touches it.
