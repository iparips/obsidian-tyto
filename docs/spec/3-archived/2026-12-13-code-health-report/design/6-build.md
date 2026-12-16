---
created: 2026-12-13
updated: 2026-12-13
---

# Build

## Unit Tests

None. The script is a table of commands, a three-column exit-code rule and a date calculation for five windows.

- A test of the step table would restate it, and a test of the exit rule would restate its three rows.
- vite.config.mts includes test files under src only, and the coverage scope is src. A test beside scripts/ would need both widened, for code that runs on a developer's machine and never in the plugin.
- What can go wrong is in how real tools behave, which a unit test fakes. The acceptance checks run the real tools, and one of them breaks a tool on purpose to see the failure reported.

If the script grows logic of its own, such as parsing a tool's output, that logic is the part to test: scripts/tests/report.test.mjs, with vite.config.mts's include widened to scripts/**/*.test.mjs.

## Build Order

Each commit leaves bun run verify green. Run verify once at the end and commit its reformatting separately, per AGENTS.md.

1. Ignore reports: the .gitignore entries and the eslint.config.mjs ignores line, so nothing a later commit writes is tracked, linted or analysed.
2. Add coverage: @vitest/coverage-v8 and the vite.config.mts block. Check bun run test still prints no coverage, and vitest run --coverage writes reports/coverage.
3. Add the report config: eslint.report.config.mjs. Check eslint --config eslint.report.config.mjs src exits 0 with warnings.
4. Add the report script: fallow as a dev dependency, scripts/report.mjs with the coverage, fallow and eslint steps, and the report package script.
5. Add the city: the preflight and the city steps in scripts/report.mjs. Run bun run report with ccsh installed, and once with it off the path.
6. Document the report: the developer page, the CONTRIBUTING.md line and the AGENTS.md line.
7. Write the evaluation: research/14-tool-evaluation.md, from a full run, and its line in research/01-index.md.

## Out Of Scope

- A fallow config file. fallow runs as it comes, so its boundary and policy detectors stay off and it analyses tests too. The evaluation says whether a config is worth adding.
- fallow --production. It drops test files but keeps src/testUtils, and changes what dead-code reports.
- ccsh repo-scan, which computes the full history itself and cannot be cut to a window.
- A minimum-commits change for hotspots. fallow's default of 3 stays, so a quiet week shows few hotspots.
- Everything the requirements' Out of Scope names.

## References

- [../2-requirements.md](../2-requirements.md) - what the report runs and writes
- [../3-decisions.md](../3-decisions.md) - D1 to D7
- [research/09-recommendation.md](../../../1-ideas/2026-12-10e-idea-code-health-report/research/09-recommendation.md), [05-code-city.md](../../../1-ideas/2026-12-10e-idea-code-health-report/research/05-code-city.md), [06-rule-flags.md](../../../1-ideas/2026-12-10e-idea-code-health-report/research/06-rule-flags.md), [07-ddd-checks.md](../../../1-ideas/2026-12-10e-idea-code-health-report/research/07-ddd-checks.md) - the research this implements
- CodeCharta GitLogParser README at tag ana-2.4.0, analysis/analysers/parsers/GitLogParser/README.md - the git log and ls-files commands
- fallow schema (npx fallow schema, exit_codes) - the exit-code table

Sites the change touches, as of 2026-12-13:

- package.json:18 - the evals script, after which report goes
- package.json:39 - vitest ^4.1.12, which the coverage package matches
- vite.config.mts:18 - passWithNoTests, after which the coverage block goes
- eslint.config.mjs:13 - the ignores list
- eslint.config.mjs:19 - the Node scripts block, which needs no change
- .gitignore:20 - the coverage line the reports entries follow
- CONTRIBUTING.md:32 - the Evals entry the new page follows
- AGENTS.md:92 - the last line of the Build block
- scripts/evals.mjs - the style the report script follows
