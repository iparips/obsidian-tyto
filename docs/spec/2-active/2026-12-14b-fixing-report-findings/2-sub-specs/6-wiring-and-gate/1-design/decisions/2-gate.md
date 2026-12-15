---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions: The Gate's Shape

## D6.1: How do the report rules reach eslint.config.mjs? [open]

bun run lint runs eslint.config.mjs. The report's rules live in eslint.report.config.mjs, at warn, and only bun run report runs them. D2 makes every one an error.

Scenario: a later spec raises the function limit for hooks, and edits one config.

- Import: eslint.config.mjs spreads the report config's blocks with severity mapped to error. The edit lands in the report config, and both see it; a reader looks in two files to learn what lint checks.
- Move and retire: the rules live in eslint.config.mjs alone, and the report lints with it. The edit lands in the one config, and the report's ESLint findings are exactly lint's.
- Shared module: both configs import the rules from a third file. The edit lands there; three files, two of them thin.

| Option          | Cost                                                                                                                        |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Import          | Two config files for one rule set; the report config's name no longer says what it is                                       |
| Move and retire | G8 touches report.mjs, a script test and four doc lines; the report also shows obsidianmd findings, which lint fails anyway |
| Shared module   | A third file, and both configs still to read                                                                                |

Recommend move and retire: a rule cannot then be reported without being gated, or the reverse.

## D6.2: How does coverage fail the build? [open]

D2 left this to the design. The report lists two coverage findings: a function no test runs, and a file under 80 percent of lines. It measures lines its own way, as the most any statement starting on a line ran.

Scenario: src/wiring/session-panel-props-builder.ts on 2026-12-15, before this build.

- vitest thresholds, per file, lines 80 and functions 100: vitest measures 79.59 percent of lines, so a small rise passes verify. The report measures 63.26 percent and still lists the file.
- A gate script reusing the report's code: it reads coverage-final.json through CoverageSummary and CoverageGaps, measures 63.26 percent, and fails verify until the report would list nothing.

| Option            | Cost                                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------- |
| vitest thresholds | No new code; a file can pass verify and still be listed, since the two count lines differently |
| Gate script       | One small script and its test in scripts, which D17 leaves outside fallow's gate               |

Recommend the gate script: the gate exists so the report stays empty, and only the report's own measure guarantees that.

## D6.3: Which fallow checks join verify and CI, and at what thresholds? [open]

The report's fallow categories are unused code, complexity, duplication and security. Bare fallow, run as verify would run it, fails on error-severity unused code and on health findings, and reports clones without failing. It also warns on 40 private type leaks, which the report does not list.

Scenario: someone adds a clone of a 20-line function to src/search.

- Bare fallow alone: verify passes, and the report lists the clone.
- Bare fallow with --fail-on-issues: verify fails on the clone, and on the 40 type-leak warnings already there, so it can never pass.
- Bare fallow, then dupes and security each with --fail-on-issues: verify fails on the clone, the type leaks stay warnings, and a security candidate fails too.

| Option                        | Cost                                                         |
| ----------------------------- | ------------------------------------------------------------ |
| Bare fallow alone             | Duplication and security go ungated                          |
| Bare with --fail-on-issues    | Fails today on warnings no spec owns                         |
| Bare, then dupes and security | Three fallow calls in one script, about two seconds together |

Thresholds stay the report's: cyclomatic 20, cognitive 15 and CRAP 30, measured with coverage, plus fallow's default dupes settings. Nothing new is chosen.

Recommend bare fallow with coverage, then dupes and security each with --fail-on-issues, as 03-gate.md's lint:fallow script.
