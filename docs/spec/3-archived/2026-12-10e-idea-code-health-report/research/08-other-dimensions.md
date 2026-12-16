---
created: 2026-12-10
updated: 2026-12-10
---

# Other Dimensions

Seven more dimensions are worth a report, and every tool below is free, runs locally without an account and writes a file. Versions and dates are from the npm registry on 2026-12-10.

## Dimensions and tools

| Dimension             | What it shows                                                       | Tool                                       | Licence      | Version, last update    | Report formats           |
| --------------------- | ------------------------------------------------------------------- | ------------------------------------------ | ------------ | ----------------------- | ------------------------ |
| Change risk (CRAP)    | functions both complex and untested: CC^2 x (1 - coverage)^3 + CC   | fallow health with Vitest coverage         | MIT          | 3.56.0, 2026-12-09      | JSON, Markdown, SARIF    |
| Hotspots              | files both complex and often changed, in a window such as 90d or 1y | fallow health --hotspots --since           | MIT          | as above                | as above                 |
| Duplication           | copied blocks across files                                          | jscpd, or fallow dupes                     | MIT          | jscpd 5.4.3, 2026-11-08 | HTML, JSON, Markdown     |
| Dead code             | unused files, exports, types, class members and dependencies        | knip, or fallow dead-code                  | ISC, MIT     | knip 6.55.0, 2026-12-09 | JSON, Markdown           |
| Dependency structure  | import cycles, forbidden imports between folders, the import graph  | dependency-cruiser, or fallow architecture | MIT          | 18.9.1, 2026-12-08      | HTML, dot, Mermaid, JSON |
| Coupling and cohesion | fan-in, fan-out, LCOM, distance from the main sequence              | ArchUnitTS metrics; fallow file scores     | MIT          | 2.5.5, 2026-11-13       | HTML (beta)              |
| Test strength         | mutants the tests fail to kill, which coverage alone cannot show    | StrykerJS with its Vitest runner           | Apache-2.0   | 10.1.1, 2026-10-23      | HTML, JSON               |
| Type safety           | share of identifiers typed other than any                           | type-coverage                              | MIT          | 2.31.2, 2026-11-04      | text, JSON               |
| Change coupling       | files that change together in 35% or more of commits                | CodeCharta gitlogparser repo-scan          | BSD-3-Clause | 2.4.0, 2026-11-10       | cc.json, in the city     |

## fallow covers most of these in one tool

fallow is a Rust analyser for JS and TS, MIT-licensed, run with npx fallow. One run reports dead code, duplication, cycles, boundary rules and complexity. Its health command adds per-function cyclomatic and cognitive complexity, per-file maintainability index, fan-in and fan-out, hotspots from git churn over a window, and a 0 to 100 score. fallow viz writes a self-contained HTML treemap and import graph.

- It reads Vitest's coverage-final.json, Istanbul format, for measured CRAP scores. Vitest writes that file through its default json reporter.
- A baseline file lets it report only new findings, so it can join a build over code that already breaks its limits.
- Everything named here is free and local. Fallow Cloud, the paid product, adds continuous runtime monitoring; only the license, trial and cloud coverage commands touch it. Telemetry is off by default.
- These claims rest on its README and the reference docs in its repo, read on 2026-12-10. It has not been run on Tyto. It releases often, so pin the version.

## Older or weaker options

- madge draws the import graph and finds cycles, but its last release, 8.0.0, is from August 2024. dependency-cruiser does the same and more, and is maintained.
- tsarch, an architecture-test library like ArchUnitTS, last released in December 2024.
- Mutation testing is slow: StrykerJS runs the tests covering each mutant once per mutant. It suits a weekly or on-demand run, not every build.

## Not researched

Bundle size of main.js over time, dependency vulnerabilities and outdated dependencies. Each is a one-line command rather than a tool choice.
