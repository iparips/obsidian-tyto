---
created: 2026-12-14
updated: 2026-12-14
---

# Overview

## Goal

bun run report gains one in-process step, report-page, that joins every tool's JSON and a per-window git log into one self-contained reports/index.html. The page draws a tree, a treemap and a details panel from data embedded in it, so one file answers what is wrong with a folder or a file.

## Behaviour Change

| Concern                | Today                                          | New                                                                                   |
| ---------------------- | ---------------------------------------------- | ------------------------------------------------------------------------------------- |
| Where to start reading | Four fallow files, the ESLint JSON, coverage   | reports/index.html                                                                    |
| Steps                  | Every step spawns a process                    | report-page runs in the script's own process, after eslint-html and before the city   |
| A failed input         | Steps that need it are skipped                 | report-page still runs; each category whose input did not run says so                 |
| Change counts          | Only from the city's git log, scope sans tests | report-page runs its own git log per window over all of src, so the test toggle works |
| Summary row            | none for the page                              | report-page: ran, or failed with the error message as its note                        |
| Log                    | none                                           | reports/logs/report-page.log: empty, or the error's stack when the step failed        |
| Exit code              | 1 on a failed or skipped-for-failure step      | unchanged; a failed report-page fails the run like any other step                     |
| Test suite             | vitest runs src only                           | vitest also runs scripts/\*\*/tests/\*.test.mjs                                       |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant Dev as bun run report [Report]
    participant Script as report.mjs [Report]
    participant Writer as ReportPageWriter [Report, new]
    participant Inputs as ReportInputs [Report, new]
    participant Changes as ChangeCounts [Report, new]
    participant Data as PageData [Report, new]
    participant Html as PageHtml [Report, new]

    Dev->>Script: run
    alt "today"
        Script->>Script: runStep for each step, then printSummary
    else "new"
        Script->>Script: runStep for coverage to eslint-html
        Note over Script: each result is in the results map
        Script->>Writer: write
        Writer->>Inputs: read
        Note over Inputs: only steps that ran are read, the rest are null
        Inputs-->>Writer: ReportInputs
        Writer->>Changes: read
        Note over Changes: one git log per window, null when git fails
        Changes-->>Writer: counts per window
        Writer->>Data: build
        Data-->>Writer: page data
        Writer->>Html: build
        Note over Html: Bun.build bundles page/main.mjs into one script
        Html-->>Writer: html
        Writer->>Writer: writeFileSync reports/index.html
        alt "write succeeded"
            Writer-->>Script: resolved
            Note over Script: report-page ran
        else "anything threw"
            Writer-->>Script: rejected with the error
            Note over Script: report-page failed, stack in its log, run exits 1
        end
        Script->>Script: runStep for the city steps, then printSummary
    end
```

## The Change To report.mjs

Three edits, each beside the existing path, which stays as it is.

- An import of ReportPageWriter (Report, new) from ./report-page/report-page-writer.mjs, under the node:fs import at scripts/report.mjs:4.
- A step after eslint('eslint-html', ...) at scripts/report.mjs:106: name report-page, no tool, no needs, and an inProcess function calling ReportPageWriter.write with the results map, dates, WINDOWS, OUT and process.cwd() as the repo root.
- runStep at scripts/report.mjs:241 calls runInProcess(step) when the step has inProcess, and runProcess(step) otherwise. runInProcess (new) beside runProcess awaits the function, writes the log, and resolves to { code: 0 }, or to { code: 1, note: error.message } when it throws.

classify needs no change: a code of 1 from a tool outside FINDINGS_TOOLS is failed, and step.tool is undefined.

report-page has no needs, because it must run when an input failed. It reads each input's outcome from the results map rather than from whether a file exists, so the page and the summary table never disagree about what ran.

It runs before the city so the page exists even if a city step hangs to its timeout.
