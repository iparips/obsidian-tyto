---
created: 2026-12-10
updated: 2026-12-10
---

# Recommendation

Build the report from four free tools that run locally, need no account and write files: Vitest coverage, fallow, ESLint and CodeCharta. One command runs them as part of the build and leaves the reports in a gitignored folder.

## Constraints

- Free, with no paid tier needed for anything used. SonarQube Cloud, CodeScene and Codecov are out.
- No login or account, locally or in CI.
- Runs from a package script, so verify or a CI job can call it.
- Writes report files: JSON for scripts, HTML or Markdown for reading, a cc.json map for the city.

## Proposed toolchain

1. Vitest with @vitest/coverage-v8: coverage.include over src, reporters json, lcov, html and text-summary. Gives coverage-final.json for fallow and lcov for CodeCharta.
2. fallow health, dupes, dead-code and architecture, with --coverage pointing at coverage-final.json. Gives per-function cyclomatic and cognitive complexity, CRAP, hotspots by churn window, duplication, dead code and cycles, as JSON and Markdown, plus fallow viz for an HTML map. A saved baseline keeps the build green over existing findings.
3. A report-only ESLint config holding the size rules from [06-rule-flags.md](06-rule-flags.md) and the block checks from [07-ddd-checks.md](07-ddd-checks.md), written out with ESLint's JSON formatter.
4. A script that counts files per folder and turns the ESLint and fallow JSON into one CSV row per file.
5. CodeCharta: unifiedparser, coverageimport, gitlogparser per churn window and csvimport, merged into one map per window and viewed in the desktop Web Studio.

fallow takes the place of FTA, eslint-plugin-sonarjs, jscpd, knip and dependency-cruiser. Keep those as fallbacks if fallow disappoints on this codebase.

## Later, on demand

- A model judge for the rules no check can run, by hand and never in CI; see [10-model-judge.md](10-model-judge.md).
- A tool of Tyto's own that merges every collector into one report, once the glue scripts show what the report needs; see [11-unified-tool.md](11-unified-tool.md).
- StrykerJS mutation testing, for test strength. Too slow for every build.
- ArchUnitTS, if the block checks outgrow ESLint: it adds LCOM cohesion and folder-dependency rules as Vitest tests.
- type-coverage, once for a baseline. Tyto's lint already bans most unsafe any.

## Starting point in the repo

- vite.config.mts has no coverage block, and no coverage package is installed.
- eslint.config.mjs has no complexity, max-lines, max-depth or max-params rule, and nothing on where a class is constructed.
- src holds about 357 non-test TypeScript files, and 93 folders counting the tests folders. Git history runs from 2026-08-28, about 760 commits.
- bun run test runs Vitest under Node, so the v8 provider works without change.

## Costs to weigh

- ccsh needs Java 22 or newer on the machine, and in CI if the city is built there.
- Coverage slows the test run by an amount not yet measured.
- fallow is young and releases often; pin it. None of its commands named here contacts its cloud.
- ccsh gate and ArchUnitTS's HTML export are marked experimental and beta.
- The custom ESLint rules are code to maintain, and the block checks are heuristics that will raise false flags.

## Open questions

1. Does the report run in CI, by hand, or both? CI needs Java for the city and somewhere to keep the reports.
2. Do any findings fail the build, or is the report information only? fallow's baseline makes failing on new findings cheap.
3. Which of the three ways in [06-rule-flags.md](06-rule-flags.md) brings in the size flags, and do the block checks follow the same route?
4. Which churn windows matter: week, month, quarter, year and since start, or fewer?
5. Which block checks are worth writing as custom rules, given each is a heuristic to tune?
6. Is the city worth the Java dependency, given fallow viz already draws an HTML treemap without one?
