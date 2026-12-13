---
created: 2026-12-13
updated: 2026-12-13
---

# Design: Code Health Report

## Goal

Add bun run report, a Bun script that runs Vitest coverage, fallow, a report-only ESLint config and CodeCharta's ccsh in turn, writing everything under a gitignored reports/ folder. It reports findings and fails only when a tool cannot run.

- [2-report-script.md](2-report-script.md) - the script: its steps, churn windows, the exit-code rule, and the reports/ layout
- [3-configuration.md](3-configuration.md) - every config and dependency change, with its text
- [4-docs.md](4-docs.md) - the developer page, the index lines that point at it, and the evaluation
- [5-tool-runs.md](5-tool-runs.md) - what each tool did when run once on Tyto, and what that settled
- [6-build.md](6-build.md) - unit tests, build order, out of scope and references

## Behaviour Change

| Concern                | Today             | New                                                                                   |
| ---------------------- | ----------------- | ------------------------------------------------------------------------------------- |
| Package scripts        | No report command | bun run report runs scripts/report.mjs                                                |
| Coverage               | None installed    | @vitest/coverage-v8, off by default, on under the report, written to reports/coverage |
| Complexity and churn   | Not measured      | fallow health, plus hotspots per churn window                                         |
| Duplication, dead code | Not measured      | fallow dupes, dead-code, architecture and security                                    |
| Skill limits           | Review only       | eslint.report.config.mjs, every rule at warn, run by the report alone                 |
| Code city              | None              | One CodeCharta map per churn window, skipped when Java or ccsh is missing             |
| Exit code              | Not applicable    | 0 when every tool ran, findings or not; 1 when any tool failed                        |
| Side effects           | None              | reports/ rewritten each run; fallow's .fallow/ cache, which ignores itself            |
| verify, test, lint, CI | Unchanged         | Unchanged, apart from lint ignoring reports/                                          |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Dev as Developer
    participant Script as report.mjs [Tyto, new]
    participant Vitest as Vitest [coverage-v8]
    participant Fallow as fallow [fallow]
    participant ESLint as ESLint [eslint.report.config]
    participant Ccsh as ccsh [CodeCharta]

    alt "Today"
        Note over Dev: no report command exists
    else "Proposed"
        Dev->>Script: bun run report
        Note over Script: deletes reports/, fixes the five window dates once
        Script->>Vitest: vitest run --coverage
        Vitest-->>Script: exit code, coverage files
        Script->>Fallow: health with coverage
        Note over Script: skipped when coverage failed
        loop "each churn window"
            Script->>Fallow: health --hotspots --since date
        end
        Script->>Fallow: dupes, dead-code, architecture, security, viz
        Script->>ESLint: eslint --config eslint.report.config.mjs src
        alt "Java 22 and ccsh present"
            Script->>Ccsh: unifiedparser, coverageimport
            loop "each churn window"
                Script->>Ccsh: gitlogparser log-scan, modify, merge
            end
        else "either missing"
            Note over Script: city skipped, reason printed
        end
        Script-->>Dev: summary table, exit 0 or 1
    end
```

Arrows: uses-relationship (client to supplier).

## Settled Here

- Tool behaviour was verified by running each tool once on a scratch copy of the checkout. The four requirements assumptions held, and three things the spec did not foresee changed it; [5-tool-runs.md](5-tool-runs.md) lists them.
- No open design decisions. D7 took its recommendation by default, recorded in [../3-decisions.md](../3-decisions.md).
- No TypeScript classes and no runtime logging, so the design format's New interfaces and Logging sections are dropped. The script's own output is the summary table in [2-report-script.md](2-report-script.md).
