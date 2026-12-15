---
created: 2026-12-14
updated: 2026-12-15
---

# Fixing The Code Health Report's Findings

## Motivation

bun run report now ranks every source file with a finding, and CI writes the ranking to each run's summary. On 2026-12-14 it listed 105 source files, 10 in Priority 1, 34 in Priority 2 and 61 in Priority 3, and 115 test files, 4, 35 and 76. The findings are measured against the code-generation skill's own limits, so each one is code the repo's conventions already say is wrong.

Nothing stops the counts growing. The report only reports: no finding fails verify or CI. Fixing files without a gate means the same findings return with the next feature.

The hottest files are the ones that keep changing: wiring's builders, the turn runner factory and the panel reducer. Their findings are paid for on every change, which is why the score weighs churn.

Test code carries 207 ESLint findings, led by 61 test files past 120 lines, plus 31 unused, 4 duplication and 1 complexity. src/testUtils/builders.ts carries its highest CRAP score: its anEngine helper, CRAP 37, is what 20 test files build an engine through, so a defect there misleads all of them at once.

## In Scope

- Fix the findings in all 105 source files and all 115 test files reports/priorities.md lists, every band, a whole file at a time.
- Every fix makes the code genuinely easier to read or to change, not merely quieter under a rule. The design judges each proposed fix against that, and lists any it doubts in its sub-spec's decisions file for the user to review before it is built.
- A fix counts as genuine when at least one of these holds, and the design says which:
  - A reader finds a behaviour faster: a name now says what a block does, or a concept the code already had gets a class of its own.
  - A likely change touches fewer places, or one place instead of several.
  - A test can reach a branch it could not reach before.
- A fix is not built when it only moves lines to satisfy a count. Signs of that: a function split into parts that are always called once, in order, from one place; a class that forwards calls without owning a concept; an options object wrapping parameters that do not travel together; a rename that says less than the old name. A finding that only such a fix would clear is suppressed in the source with its reason, after the user's review.
- Every fix is a refactor: no change a user, the model or a test can observe. No existing assertion changes its claim. A test's call sites and setup may change with the constructor or method it calls, and a test moves or renames with the code it tests.
- Three exceptions the user chose after seeing the cost, all in sub-spec 4:
  - MatchTally and OfferedTools change how some assertions read the value; the asserted value stays the same.
  - GrepHits moves the read-nothing rule from NoteGrep to SearchReport, so four NoteGrep assertions change their claim, and one duplicate test is deleted.
  - The sub-spec's design files list each changed assertion: 05-search.md, 09-model-request.md and 10-grep-hits.md.
- The system prompt stays byte for byte, so the release-3 fixture test and the every-section fixture test pass without being re-recorded. The release-3 fixture is the prompt with no commands, skills or search, so it holds none of search-section.ts's text. every-section-prompt.txt, recorded before sub-spec 4 split the prompt, holds every section.
- A split or rename keeps the rules in docs/developer/architecture/1-overview.md: dependency direction, construction only under src/wiring, Preact only under views/, and imports through a package's index.
- New and renamed code follows the code-generation skill: names, the Fn suffix, Outcome over Result, file and function limits, and bundling parameters into a value only where they travel together.
- A package that grows past 10 files from a split is split into sub-folders, counted as docs/developer/architecture/1-overview.md's Size section counts: files only, with index.ts and tests exempt. Engine's new layout goes in 4-the-turn.md's Engine's Folders table; session's, which no doc lists yet, gets a table of its own in 7-the-panel.md. Folders already past 10 files are split too, per D9.
- A finding judged a false positive, or kept after the user's readability review, is suppressed in the source with a comment stating why. The false positives are the two security findings in src and unused members called through a union. A limit in eslint.report.config.mjs is never raised, apart from two changes sub-spec 1 makes: the test block's file limit of 240 (D11) and the naming rule's filter for a Preact ref's `current` (D7).
- Declaration-only and prompt-text files are split like any other, into a new package where one is needed.
- A coverage finding, or a CRAP score raised by low coverage, is fixed by adding unit tests rather than reshaping the code. Source files carry 90 coverage findings: untested functions, and line coverage under 80 percent.
- Fixes to test code change no test's verdict: every test that passed still passes, and asserts what it did. A test may move or rename with the helper it uses.
- A test file may run to 240 lines, per D11; the test block of eslint.report.config.mjs sets that limit before any sub-spec fixes a test. A split test file keeps one test per branch: no test is dropped or duplicated across the halves.
- Rewritten test helpers follow the code-unit-tests skill: a builder hides only what the assertion ignores, and a builder that sets every field is deleted.
- Unused test code is deleted where nothing calls it, after fallow's --trace confirms so. Fake members production calls through the Obsidian type are suppressed per D14; entry files only a config names are declared to fallow per D15.
- A clone between test code and src is removed from the test side, since src never imports src/testUtils. Where the source side is private, the sub-spec owning that source file exposes it first.
- Once the findings are at zero, every report rule fails the build, for source and test code together: the ESLint rules as errors in eslint.config.mjs, and fallow's checks in verify and CI, over src only, per D17.
- The work is delivered as this parent spec with six numbered sub-specs, listed in D4 of [1-requirements/4-decisions.md](4-decisions.md). Each package's tests sit in the sub-spec that fixes its source. Sub-specs 2 to 5 run in concurrent sessions. Requirements, decisions and acceptance criteria common to all stay in this spec's 1-requirements folder; each sub-spec holds its own scope, design and build.

## Out of Scope

- Changing the report's weights, bands or limits, beyond the two changes D7 and D11 make. They are fixed by the two archived specs below; this work moves the code to meet them.
- Findings outside src: scripts, root configs, package.json and version-bump.mjs's security candidates, left to a follow-up spec per D17.
- The eval case files under evals/, which hold cases rather than code.
- Splitting a tests folder on its own account: it follows its package's layout, per D9.

## References

### Task

- reports/priorities.md - open first: the ranked files and their findings with line numbers. Regenerate with bun run report after each file.
- eslint.report.config.mjs - open when checking which limit a finding measures, and when promoting a rule into eslint.config.mjs. Its test block swaps in scripts/eslint/function-length-outside-describe.mjs, which skips describe callbacks.
- eslint.config.mjs - open when promoting a rule to an error, or adding a suppression; its per-file override blocks are the house style for a stated reason. It already has a no-restricted-syntax block for .tsx files, and a second block for the same rule replaces the first's options, so the loop rule merges into it.
- src/testUtils/builders.ts - open before reshaping an engine constructor: anEngine mirrors EngineFactory's construction, per D16.
- vite.evals.config.mts - open for D15: it names the eval harness's entry files.
- src/model/prompt/tests/fixtures/release-3-prompt.txt - open before touching anything under src/model/prompt, since search-section.ts is a Priority 2 file.

### Project

- [../../3-archived/2026-12-14-health-report-page/design/8-priorities.md](../../../3-archived/2026-12-14-health-report-page/design/8-priorities.md) - open when a file's rank surprises you: the weights, the churn multiplier and the priority bands.
- [../../3-archived/2026-12-13-code-health-report/3-decisions.md](../../../3-archived/2026-12-13-code-health-report/3-decisions.md) - open when a limit looks arbitrary: D5 records why max-depth is 1 and max-params 4.

### Architecture

- [../../../developer/architecture/1-overview.md](../../../../developer/architecture/1-overview.md) - open before moving or splitting a file across folders: packages, dependency direction and the construction rule.
