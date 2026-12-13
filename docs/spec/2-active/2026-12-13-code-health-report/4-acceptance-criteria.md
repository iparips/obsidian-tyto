---
created: 2026-12-13
updated: 2026-12-13
---

# Acceptance Criteria

## Setup

- A clean checkout of main with bun install run
- Java 22 or newer, Node 22.19 or newer, and ccsh installed per the developer page, for the city checks

### The report runs with no account or network

```gherkin
Given a machine with the network turned off after bun install
When  the developer runs bun run report
Then  it finishes, writes every tool's output under reports/, and never asks for a login or key
```

If a tool fails offline, it is contacting a service, which breaks the requirements however useful its output.

### The report leaves the working tree clean

```gherkin
Given a checkout with no uncommitted changes
When  the developer runs bun run report and then git status
Then  git status shows no changed or untracked files
```

### The fallow map opens and reads

```gherkin
Given a finished report
When  the developer opens fallow's viz HTML in a browser
Then  it shows Tyto's source tree with its Health, Duplication and Unused lenses filled in
```

### Change risk uses measured coverage

```gherkin
Given a finished report
When  the developer reads the summary in reports/fallow/health.json
Then  istanbul_files_matched equals istanbul_files_total
And   no finding under src, outside tests folders and src/testUtils, has a coverage_source of estimated
```

A mismatch means fallow did not match Vitest's coverage-final.json paths to the source files. Findings outside the coverage scope are always estimated, since coverage leaves them out: tests folders, src/testUtils, and files outside src such as scripts/report.mjs.

### The city shows size, complexity, coverage and churn

```gherkin
Given a finished report with Java and ccsh present
When  the developer opens the month map in the CodeCharta Web Studio
And   picks rloc for area, max_complexity_per_function for height and line_coverage for colour
Then  each source file is a building with all three metrics, and number_of_commits is offered too
```

A file with no coverage metric is one the lcov paths failed to match, not an untested file.

### A missing Java skips only the city

```gherkin
Given a machine with no Java on the path
When  the developer runs bun run report
Then  it writes every other tool's output and says the city was skipped because Java is missing
```

### A failing tool is named and the rest still run

```gherkin
Given eslint.report.config.mjs with a syntax error typed into it by hand
When  the developer runs bun run report
Then  it exits 1, the summary shows eslint as failed with its log tail, and the fallow and coverage outputs are written
```

Revert the config afterwards. Findings alone never cause this: a fallow or ESLint run that finds something shows as ran with findings.

### The evaluation answers the build question

```gherkin
Given a first full report
When  the developer reads research/14-tool-evaluation.md
Then  each tool has a verdict on usefulness and noise, and the file says which gaps, if any, a custom tool would fill
```
