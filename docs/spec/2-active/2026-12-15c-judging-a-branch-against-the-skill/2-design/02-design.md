---
created: 2026-12-15
updated: 2026-12-15
---

# Design: Judging A Branch Against The Skill

## Goal

code-health-report gains `--base <revision>`. With it, the page and priorities.md narrow to the files changed since the merge base, and a judge step sends each changed file to an isolated claude -p against the code-generation skill, shown as an unscored Coding Guidelines Compliance category.

Decisions D8 to D13 are in [decisions/1-index.md](decisions/1-index.md), all settled by this design on evidence gathered 2026-12-15. D9 corrects one requirements line; the requirements' reference to the bin now says it parses --doctor, which the library design added.

## Topic Files

- [03-change-set.md](03-change-set.md) - the option, the git commands, what narrows, and where the base revision is named
- [04-judge.md](04-judge.md) - the exact claude -p invocation, what isolates it, signing in, the schema, the cap and retries
- [05-judge-prompt-and-log.md](05-judge-prompt-and-log.md) - the system prompt, a file's prompt, the rubric hash, findings.json and what logs/judge.log holds
- [06-compliance.md](06-compliance.md) - the settings, the category, the page and the Coding Guidelines Compliance list in priorities.md
- [07-ci-and-config.md](07-ci-and-config.md) - the Build workflow, the secret and Tyto's config
- [08-docs.md](08-docs.md) - the text the package README and Tyto's doc gain
- [09-interfaces.md](09-interfaces.md) - every new class
- [10-changed-signatures.md](10-changed-signatures.md) - every signature that changes on a library class
- [11-tasks.md](11-tasks.md) - the build order, four commits
- [unit-tests/1-index.md](unit-tests/1-index.md) - the unit-test plan, per class

## Behaviour Change

| Concern                       | Library as designed                    | New                                                                                             |
| ----------------------------- | -------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Arguments                     | --doctor only                          | --doctor and --base <revision>                                                                  |
| Files on the page and ranking | every file in scope                    | with --base, only those changed since the merge base, untracked ones included                   |
| Tools                         | run over the whole repo                | unchanged: still the whole repo, only what is shown narrows (D2)                                |
| Unknown base revision         | not applicable                         | printed, exit 1, outDir untouched                                                               |
| Judge step                    | none                                   | with --base, judges up to 30 changed files; without, off                                        |
| Page categories               | seven                                  | eight: Coding Guidelines Compliance, after ESLint                                               |
| Page status line              | generated date, steps that did not run | plus base revision, merge base and file count; model and rubric hash when judged                |
| priorities.md                 | ranking only                           | plus a change-set line and an unscored Coding Guidelines Compliance list after the ranking (D6) |
| summary.txt                   | churn windows and step table           | plus a change-set line with --base                                                              |
| Settings                      | eight                                  | eleven, with judgeModel, judgeMaxFiles and judgeSkipRules; switch judge                         |
| Setup check                   | seven checks                           | claude through the judge switch, and a rubric row, both off without --base                      |
| Exit code                     | 1 when a step that is on failed        | unchanged; a judge that cannot run is such a step, its findings never are                       |
| Build workflow, pull request  | whole-repo report                      | report against origin/main, judge signed in from CLAUDE_CODE_OAUTH_TOKEN                        |

## Behaviour Sequence

```mermaid
sequenceDiagram
    participant User as bun run report --base origin/main [Tyto]
    participant Bin as code-health-report.mjs [Report]
    participant Set as ChangeSet [Report, new]
    participant Judge as BranchJudge [Report, new]
    participant Claude as ClaudeCaller [Report, new]
    participant Writer as ReportPageWriter [Report]

    alt "Library as designed"
        User->>Bin: run
        Note over Bin: config, setup check, every step, then report-page over the whole scope
        Bin->>Writer: write
    else "New"
        User->>Bin: run
        Note over Bin: config and setup check as designed, judge rows included
        rect rgba(46, 160, 67, 0.35)
            Bin->>Set: resolveMergeBase
        end
        alt "Unknown revision"
            rect rgba(46, 160, 67, 0.35)
                Set-->>Bin: null
            end
            Note over Bin: prints the problem, exits 1, deletes nothing
        else "Merge base found"
            rect rgba(46, 160, 67, 0.35)
                Set-->>Bin: merge base
                Bin->>Set: read
                Set-->>Bin: changed files in scope
            end
            Note over Bin: deletes outDir, runs the tool steps over the whole repo
            rect rgba(46, 160, 67, 0.35)
                Bin->>Judge: judge
                loop "each file under the cap, first alone, then four at a time"
                    Judge->>Claude: ask
                    Claude-->>Judge: answer or failure
                    Note over Judge: one retry, then keeps findings on changed lines only
                end
                Judge-->>Bin: done, or throws naming the files it could not judge
            end
            Bin->>Writer: write with the change set
            Note over Writer: scope narrowed to the change set, Coding Guidelines Compliance read from judge/findings.json
        end
    end
```

Green: calls the change adds.

## Where The Library Leaves No Seam

The library design (2026-12-15b, 2-design files as they stand in the working tree on 2026-12-15) gives this change four places to change rather than extend:

- The bin rejects every argument but --doctor. RunArguments (Report, new) takes over the parsing, and the rejection line names both arguments.
- runInProcess writes an in-process step's log itself, empty on success. It now creates the log, passes its path to the step, and appends the stack on failure, so the judge's log survives.
- StepOutcomes.switchedOff (Report) always notes the config, and a step has no field for another note. A step gains disabledReason, which runStep passes on, so the judge can say it runs only with --base.
- ToolPaths (Report) resolves packages only, and ReportDoctor.examine (Report) knows nothing of the arguments. ToolPaths finds claude on the PATH, and examine takes the base revision, so the judge switch's check is off without one.
- DetailsPane (Report) explains a notInScope cell only as a test file. It shows the cell's note when there is one, for a file the judge did not reach.

Nothing else in the library changes shape. The category, the inputs and the page reach Coding Guidelines Compliance through the lists they already read.

## Out Of Scope

- A cache of judgements by file hash. Every branch run judges again.
- Running each file more than once to measure agreement. The acceptance check on hand-labelled findings comes first.
- Judging a pull request from a fork, which gets no secrets. Tyto has none; the requirements' assumption stands.
- A flag to skip the judge with --base. steps.judge in report.config.mjs switches it off.
- Every requirements Out of Scope item: whole-repo judging, the folder-size rule, posting to the pull request, repo guidance in the rubric, fixing findings.

## References

- [1-requirements/1-requirements.md](../1-requirements/1-requirements.md) and [decisions/1-index.md](../1-requirements/decisions/1-index.md) - D1 to D7, implemented as written
- [2026-12-15b library design](../../../3-archived/2026-12-15b-code-health-report-library/2-design/02-design.md) - 03-package.md, 04-config.md, 05-runner-and-page.md and 06-interfaces.md, which this design extends
- Every site this change touches is listed in [11-tasks.md](11-tasks.md), with today's line where the file exists today
