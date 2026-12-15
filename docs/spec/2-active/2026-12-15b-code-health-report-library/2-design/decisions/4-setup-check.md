---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions On Checking The Setup

## Decisions

### D14: How does a repo learn what the report is missing? [resolved 2026-12-15]

Every run checks its setup first and prints what is missing, then runs every step it can. `code-health-report --doctor` prints a full diagnosis, writing nothing. The user: the doctor gives detailed diagnostics, and a normal run still prints missing tools but does not stop if it can continue.

A repo adopting the report meets missing tools, a missing coverage provider or a run started under bun --bun. Without a check, each surfaces as a failed step and a log to read.

Scenario: a repo without ESLint installed runs the report for the first time.

- Check and continue: `Setup:` names eslint as missing with its fix, coverage and fallow run, the page shows ESLint as not run, and the exit is 1.
- Check and stop: the same line prints, and nothing runs until ESLint is installed or switched off.
- No check: the eslint step fails with a not-installed note, found only in the summary.

| Option              | Cost                                                                        |
| ------------------- | --------------------------------------------------------------------------- |
| Check and continue  | Two classes and a second output mode                                        |
| Check and stop      | One missing tool withholds the whole page                                   |
| No check            | A first run teaches by failing; bun --bun shows as a coverage stack trace    |

Only the config check stops a run, since a wrong config can delete the wrong folder. A step whose dependency is missing is not started: it records failed, naming what is missing. When coverage cannot run, fallow health runs without it, as when coverage is switched off.
