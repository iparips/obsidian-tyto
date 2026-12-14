---
created: 2026-12-13
updated: 2026-12-13
---

# Decisions

## Requirements

### Decisions

### D1: Does coverage also run in verify? [resolved 2026-12-13]

Report only. The user took the recommendation.

Coverage needs the unit suite run with instrumentation, which slows it by an amount not yet measured. The report runs it either way; the question is whether every verify does too.

Scenario: a developer runs bun run verify before committing.

- Report only: verify runs as fast as today, and coverage is seen only when someone runs the report.
- Also in verify: every verify prints a coverage summary, and is slower by the instrumentation cost.

| Option      | Cost                                                      |
| ----------- | --------------------------------------------------------- |
| Report only | Coverage is out of sight until someone runs the report    |
| Also verify | Every verify pays the slowdown, before its value is known |

Recommend report only, until the evaluation shows the figure is worth watching on every run.

### D2: Which churn windows does the report cover? [resolved 2026-12-13]

All five windows: week, month, quarter, year and since start. The user took the recommendation.

Churn is the number of commits touching a file in a period. fallow's hotspots and each CodeCharta map are computed for one window at a time, so each window is a separate run and a separate map.

Scenario: the developer wants to see what changed most in the past month, and what has been changing all year.

- All five, week, month, quarter, year and since start: every question has a map ready, at five runs of the git-based steps.
- Month, quarter and since start: three runs. Tyto's history starts on 2026-08-28, so a year and since start are nearly the same map today.

| Option   | Cost                                                              |
| -------- | ----------------------------------------------------------------- |
| All five | Five maps to keep apart, two of them near duplicates until August |
| Three    | A week's churn needs a manual rerun with a different window       |

Recommend all five. The git steps are cheap, and the near-duplicate pair diverges on its own.

### D3: Does the report run in CI? [resolved 2026-12-13]

Local only. The user took the recommendation.

The CI build runs on every push. Running the report there would keep a history of reports as build artefacts, but needs Java on the runner for the city.

Scenario: the developer wants last week's report without having run it last week.

- Local only: the report exists when someone ran it, and only on that machine.
- CI as well: every push leaves a report artefact, and the CI job gains Java and the report's run time.

| Option     | Cost                                                                |
| ---------- | ------------------------------------------------------------------- |
| Local only | No history of past reports                                          |
| CI as well | A slower CI job and Java on the runner, before the tools are judged |

Recommend local only. The evaluation decides whether the report earns a place in CI.

Revisited 2026-12-14: CI as well. With the code city gone, CI needs no Java, and the report takes under a minute. The Build workflow runs it in a job of its own beside the build, which findings never fail, and uploads reports/ as an artefact with priorities.md on the run's summary page.

### D4: How is CodeCharta's ccsh installed? [resolved 2026-12-13]

A global install, pinned to a version the developer page names. The user took the recommendation.

ccsh comes from the npm package codecharta-analysis and needs Java 22 or newer. It could be a dev dependency, so bun install brings it, or a global install each developer makes once.

Scenario: a contributor clones the repo and runs bun run report.

- Dev dependency: the city builds if Java is present; every bun install, CI's included, downloads ccsh whether or not anyone builds the city.
- Global install: the city is skipped with a message naming the install command until the contributor runs it.

| Option         | Cost                                                             |
| -------------- | ---------------------------------------------------------------- |
| Dev dependency | Every install, CI's too, carries a Java tool most runs never use |
| Global install | One extra setup step, documented on the developer page           |

Recommend a global install, pinned to a version named on the developer page, since the city is optional and Java is already a step of its own.

### D5: What limits does the ESLint report config use? [resolved 2026-12-13]

File 120 lines and function 20 lines, both skipping blank lines and comments; max-depth 1; complexity 10; max-params 4. The user took the recommendation.

The report config flags code against limits. The code-generation skill gives three: 120 lines of code per file, imports and doc comments excluded; 20 lines per function; one level of branching. It names no number for complexity or parameters, so those two are choices.

Scenario: a 30-line function with two nested ifs and four parameters.

- Limits drawn from the skill: flagged for length over 20 and depth over 1. Complexity 10 and max-params 4 do not fire.
- ESLint's defaults (max-lines 300, max-lines-per-function 50, max-depth 4, complexity 20, max-params 3): flagged only for four parameters.

| Option                | Cost                                                                    |
| --------------------- | ----------------------------------------------------------------------- |
| Limits from the skill | Many findings on day one, which is the point of a report-only run       |
| ESLint defaults       | Measures a standard the repo does not hold; stricter only on parameters |

Recommend the skill's three limits, with skipping blank lines and comments as the nearest ESLint gets to its line count, plus complexity 10 and max-params 4 as chosen limits.

### D6: Are security tools beyond fallow's in this task? [resolved 2026-12-13]

fallow only in this round. The user took the recommendation.

fallow's security command flags risky sinks such as HTML written into the DOM and network calls. Separate tools find committed secrets (gitleaks), vulnerable dependencies (osv-scanner) and more DOM patterns (ESLint plugins).

Scenario: an API key committed to the history months ago.

- fallow only: the report does not find it.
- With gitleaks: the report lists the commit and file.

| Option      | Cost                                                                 |
| ----------- | -------------------------------------------------------------------- |
| fallow only | Secrets and dependency advisories go unchecked                       |
| All of them | Two more binaries outside npm, and more output to judge in one round |

Recommend fallow only in this round, so the evaluation judges the core toolchain first, with the rest as a follow-up.

### D7: Does the report config lint test files, and exempt declaration-only files? [resolved 2026-12-13]

src only, with tests folders and src/testUtils excluded, and no exemption list. Taken by default: the design went ahead on the recommendation with no answer from the user.

Revisited 2026-12-14 at the user's request: the report config lints tests folders and src/testUtils too. A describe only groups tests and its callback was most of the 587 function-length warnings there, so in tests the limit is tests/max-lines-per-function: ESLint's rule wrapped to skip describe callbacks. Every it, hook and helper is held to 20 lines; on 2026-12-14 that flagged 34 its, 4 hooks and 30 helpers.

The skill's limits are for production code. Tests follow the code-unit-tests skill, and declaration-only files (schemas, config, constants) are exempt from the file limit. ESLint cannot tell a declaration-only file from its contents.

Scenario: a 300-line test file, and a 200-line constants file.

- src only, no exemption: the test file is not flagged; the constants file is, and the evaluation notes it as an expected false flag.
- src and tests, with a path-based exemption list: both are checked, against a list of exempt files someone keeps by hand.

| Option                   | Cost                                                            |
| ------------------------ | --------------------------------------------------------------- |
| src only, no exemption   | A few known false flags on declaration-only files               |
| Tests and an exempt list | Test findings against limits not meant for them; a list to keep |

Recommend src only, tests folders and src/testUtils excluded, and no exemption list.

## Design

No open decisions. The four requirements assumptions were checked by running each tool on 2026-12-13 and all held, so they are gone; [design/5-tool-runs.md](design/5-tool-runs.md) records what each run showed.
