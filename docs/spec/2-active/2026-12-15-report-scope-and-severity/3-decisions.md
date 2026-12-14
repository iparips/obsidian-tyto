---
created: 2026-12-15
updated: 2026-12-15
---

# Decisions

## Requirements

### Decisions

### D1: Where does the report learn which files are test code? [resolved 2026-12-15]

A report setting of test globs, as recommended. The user, adding that Vitest and ESLint must not contradict it.

Agreement holds by construction: Tyto's test globs live in one module, and vite.config.mts, eslint.report.config.mjs, eslint.config.mjs and the report setting import that list rather than writing globs of their own. A unit test guards against a literal glob added beside it later: it loads each config and asserts its test-file globs equal the module's list. A config may add globs that are not about tests, such as vite's **/*.d.ts exclude, and the test ignores those.

The page splits files into source and test for its scope picker, the two rankings in priorities.md, and the "not in scope" coverage note. No tool's output says which is which, so something the project supplies must.

Scenario: the report is extracted into a library, and a second repo keeps its tests in spec/ folders.

- A report setting of test globs: the repo writes its globs once in the setting, and the page splits correctly.
- Parse vite.config.mts's coverage exclude: works only if the repo uses Vitest and excludes tests there in glob form the library can read.
- Read ESLint's config blocks: works only if the repo lints tests under a block the library can recognise as the test one.

| Option                     | Cost                                                                |
| -------------------------- | ------------------------------------------------------------------- |
| Report setting of globs    | One more config file; Tyto shares its globs with it from one module |
| Parse the Vitest config    | Ties the library to Vitest and to how a config spells its excludes  |
| Infer from ESLint's config | Fragile: nothing marks a flat-config block as the test one          |

Recommend a report setting of globs, fed in Tyto from the shared module.

### D2: Does CRAP colour a file outside coverage scope? [resolved 2026-12-15]

CRAP colours a file only where it is in coverage scope, as recommended. The user.

CRAP (change risk) combines a function's complexity with its test coverage. fallow scores a file without coverage as if nothing ran it, so a modest function reads as risky.

Scenario: a 20-line fake in a tests folder has one function with three branches, CRAP about 12.

- Band on CRAP everywhere: the fake shows ochre, with "highest CRAP 12, coverage not measured" in the panel.
- Band on CRAP in coverage scope only: the fake is grey unless it has a complexity finding.

| Option                      | Cost                                                               |
| --------------------------- | ------------------------------------------------------------------ |
| CRAP everywhere             | Test files go ochre for complexity a test file is allowed to have  |
| CRAP in coverage scope only | A complex test helper shows only once it passes a complexity limit |

Recommend coverage scope only. Complexity findings still colour a test file red.

### D3: How does the panel order files and show what set the colour? [resolved 2026-12-15]

Band, then the figure that set it, highest first, so the order follows the colour-by choice. The user.

Today the panel lists a folder's files in path order and shows findings, plus commit counts for Changes. A file coloured by its highest CRAP alone never appears, since CRAP is not a finding.

Scenario: the user selects src/session with Complexity and coverage chosen, and two cells are ochre with no findings.

- Sorted by band, then figure: the two ochre files come first, transcript-entry-lines.ts headed "0 findings, highest CRAP 12.7". Grey files with nothing to show are left out.
- Path order, figures added: the same two entries carry their figures, but sit among the rest alphabetically.

| Option                  | Cost                                                     |
| ----------------------- | -------------------------------------------------------- |
| Band, then figure       | The order changes as the colour-by choice changes        |
| Path order with figures | Finding the coloured files means scanning the whole list |

Recommend band, then the figure that set it, highest first.

Settled either way, by the user on 2026-12-15: every heading whose figure feeds a cell's colour takes that colour. The category heading takes the selected node's band, each file heading its own, and a figure such as highest CRAP is tinted where it set the band. A heading whose figure did not set the colour stays plain. For a single file, the user added that its violations run worst first, each heading in the colour of the band it alone would set.

### D4: Which spec fixes the harness findings the source limits add? [resolved 2026-12-15]

Sub-spec 5 of 2026-12-14b-fixing-report-findings redoes its design, after this spec is built. The user.

Measured as source, the 75 harness files meet the 120-line file limit and coverage gaps. 2026-12-14b-fixing-report-findings aims at zero findings, and its sub-spec 5 designed the harness against the 240-line test limit. That design awaits the user's review.

Scenario: this spec lands, and bun run report ranks the harness among source files with new findings.

- Sub-spec 5 redoes its design: it re-reads priorities.md, rebuilds its findings ledger, and fixes the harness to source limits before its review.
- A follow-up spec: sub-spec 5 builds as designed, and the new findings wait; sub-spec 6's gate cannot promote the rules for the harness until then.

| Option                   | Cost                                                                     |
| ------------------------ | ------------------------------------------------------------------------ |
| Sub-spec 5 redoes design | Its design is redone; the parent's gate stays whole                      |
| A follow-up spec         | Two passes over the same files; the gate excludes the harness for a time |

Recommend sub-spec 5 redoes its design, with this spec built first. Its design awaits the user's review, and its build has not started.

### D5: Do the source limits apply to the harness in full? [resolved 2026-12-15]

Yes: coverage, CRAP and the source ESLint limits, 120 lines a file and 20 a function, describe callbacks included. The user chose full source treatment over coverage and CRAP alone.

### D6: Does eslint.config.mjs treat the harness as source? [resolved 2026-12-15]

Yes: the harness loses the src/testUtils exemptions in eslint.config.mjs and is linted as source there too. The user, against the recommendation. This spec fixes the 41 errors in the same build as the config change, so verify never fails between them; they are errors verify enforces today, unlike D4's report findings.

The harness is the eval harness: the 75 files under src/testUtils/evals that run the eval suite, less their tests folders and the *.eval.ts entry file. They drive turns against the real model, check the results and write the reports. eslint.config.mjs, the lint verify runs, exempts all of src/testUtils from three rules: the package-import rule, which makes code enter a package through its index.ts, and two type rules that suit test doubles. D5 settles the report's limits, not these.

Scenario: this spec lands and someone runs bun run verify.

- Exemptions stay for all of src/testUtils: verify passes. The harness keeps importing model and engine files by path, which only matters if it is ever split into a package of its own.
- The harness loses them: verify fails with 41 errors in 18 files, 40 of them deep imports such as case/eval-case.ts reaching ../../../model/providers/types, until someone fixes them.

| Option                    | Cost                                                                   |
| ------------------------- | ---------------------------------------------------------------------- |
| Keep testUtils exemptions | The harness is source for the report, not for the package rules        |
| Harness loses exemptions  | 41 fixes, owned by this spec or sub-spec 5, before verify passes again |

The import rule is about packages, and src/testUtils is not one, so the exemption is not a test-code rule.

Recommend keeping the exemptions. The report's limits are what D5 chose; the package rules can follow if the harness ever becomes a package.

### Assumptions

- Vitest 4's v8 coverage lists every file its include matches in coverage-final.json, run or not, at 0% where nothing ran it. If it lists only files a test loaded, an untested harness file reads as out of scope, and coverage scope has to come from the include and exclude globs instead.
- fallow health scores a file missing from coverage-final.json as wholly uncovered, as turn-driver.ts's CRAP of 10.4 suggests. If it skips such files, D2 changes nothing on the page.
