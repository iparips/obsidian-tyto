---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions: The Gate's Shape

## D6.1: How do the report rules reach eslint.config.mjs? [taken by default]

bun run lint runs eslint.config.mjs. The report's rules live in eslint.report.config.mjs, at warn, and only bun run report runs them. D2 makes every one an error.

Scenario: a later spec raises the function limit for hooks, and edits one config.

- Import: eslint.config.mjs spreads the report config's blocks with severity mapped to error. The edit lands in the report config, and both see it; a reader looks in two files to learn what lint checks.
- Move and retire: the rules live in eslint.config.mjs alone, and the report lints with it. The edit lands in the one config, and the report's ESLint findings are exactly lint's.
- Shared module: both configs import the rules from a third file. The edit lands there; three files, two of them thin.

| Option          | Cost                                                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Import          | Two config files for one rule set; the report config's name no longer says what it is                                                 |
| Move and retire | G8 touches report.config.mjs, a script test and the report's docs; the report also shows obsidianmd findings, which lint fails anyway |
| Shared module   | A third file, and both configs still to read                                                                                          |

Recommend move and retire: a rule cannot then be reported without being gated, or the reverse.

Taken by default on 2026-12-15, unanswered when G1 to G8 needed it.

## D6.2: How does coverage fail the build? [taken by default]

D2 left this to the design. The report lists two coverage findings: a function no test runs, and a file under 80 percent of lines. It measures lines its own way, as the most any statement starting on a line ran.

Scenario: src/wiring/session-panel-props-builder.ts on 2026-12-15, before this build.

- vitest thresholds, per file, lines 80 and functions 100: vitest measures 79.59 percent of lines, so a small rise passes verify. The report measures 63.26 percent and still lists the file.
- A gate script reusing the report's code: it reads coverage-final.json through CoverageSummary and CoverageGaps, measures 63.26 percent, and fails verify until the report would list nothing.

| Option            | Cost                                                                                                           |
| ----------------- | -------------------------------------------------------------------------------------------------------------- |
| vitest thresholds | No new code; a file can pass verify and still be listed, since the two count lines differently                 |
| Gate script       | A class and its test in the report package, and an entry script in scripts, both outside fallow's gate per D17 |

Recommend the gate script: the gate exists so the report stays empty, and only the report's own measure guarantees that.

Taken by default on 2026-12-15, unanswered when F1 needed it.

## D6.3: Which fallow checks join verify and CI, and at what thresholds? [taken by default]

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

Taken by default on 2026-12-15, unanswered when F2 needed it.

## D6.6: Where does the coverage gate live, now the report is a package? [taken by default]

The report is a workspace package at scripts/code-health-report that imports nothing from Tyto and is meant to move to its own repo (its D1). Its package.json has a bin and no exports field. CoverageSummary, CoverageGaps and FileFindings sit in its report-page folder.

Scenario: the package moves to its own repo and gains an exports field, as a published package does.

- Gate in Tyto, deep imports: scripts/coverage-gate.mjs holds CoverageGate and imports report-page/coverage-summary.mjs and coverage-gaps.mjs through the package name. After the move the exports field hides both paths, and verify breaks.
- Gate in the package, one export: CoverageGate sits in report-page beside the classes it calls, and the package.json gains an exports entry naming it. Tyto's scripts/coverage-gate.mjs imports code-health-report/coverage-gate, which still resolves after the move.
- A bin flag: the bin gains a gate mode. It rejects every argument but --doctor today, and a mode reading a file the run did not write mixes the gate into the run.

| Option                      | Cost                                                                     |
| --------------------------- | ------------------------------------------------------------------------ |
| Gate in Tyto, deep imports  | Tyto reads the package's internal paths, which break once it has exports |
| Gate in the package, export | The package gains a public entry, its exports field and a README section |
| A bin flag                  | A second mode in the bin, its argument parsing and its doctor checks     |

Recommend the gate in the package with one export: the gap rule is the package's, and an export is the boundary a published package keeps.

Taken by default on 2026-12-15, unanswered when F1 needed it.

## D6.7: How does the report reach eslint.config.mjs at G8? [taken by default]

report.config.mjs names eslint.report.config.mjs as eslintConfig, which the report passes with --config. Its config check fails the run when the named file is missing, so G8 changes report.config.mjs in the commit that deletes the file. The package's default, null, passes no --config, and ESLint's own lookup finds eslint.config.mjs, as bun run lint does.

Scenario: a later change renames eslint.config.mjs to eslint.config.ts.

- Name eslint.config.mjs: the report's config check fails until report.config.mjs is edited too. A reader sees the config named.
- Drop the setting: ESLint's lookup finds the renamed file for the report as for lint. report.config.mjs sets two things.

| Option                 | Cost                                                        |
| ---------------------- | ----------------------------------------------------------- |
| Name eslint.config.mjs | A path kept in step with the file lint already finds        |
| Drop the setting       | The config a reader looks for is implied, stated in the doc |

Recommend dropping the setting: the report then finds its config exactly as lint does, which is D6.1's point.

Taken by default on 2026-12-15, unanswered when G8 needed it.

## D6.8: Where does test:coverage write coverage-final.json? [taken by default]

vite.config.mts names no coverage folder since the report became a package: the report passes --coverage.reportsDirectory=reports/coverage itself, and deletes reports/ at the start of every run. A bare vitest run --coverage writes to vitest's default, coverage/, which .gitignore already lists.

Scenario: a developer runs bun run verify, then bun run report.

- Vitest's default, coverage/: verify writes coverage/, the report rewrites reports/, and neither touches the other's folder. The gate and lint:fallow read coverage/coverage-final.json.
- The report's folder, passed with --coverage.reportsDirectory: verify writes into a folder the package owns and deletes, and Tyto's scripts tie to the package's layout, which its D9 keeps to itself.

| Option              | Cost                                                   |
| ------------------- | ------------------------------------------------------ |
| Vitest's default    | A second coverage folder on disk, both ignored by git  |
| The report's folder | One flag, and a dependency on where the package writes |

Recommend vitest's default: no flag, and Tyto's gate never reads a folder the report owns.

Taken by default on 2026-12-15, unanswered when F1 needed it.
