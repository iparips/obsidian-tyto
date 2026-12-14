---
created: 2026-12-14
updated: 2026-12-14
---

# Design: Report Setup And Shared Test Helpers

## Goal

Set the report up so sub-specs 2 to 5 rank against findings that are real: one fallow config file every fallow run reads, the two ESLint report changes D7 and D11 make, and the nine src/testUtils files fixed or suppressed. Every change is a refactor or a report setting; no test's verdict moves.

## Files

- [2-report-config.md](2-report-config.md) - the fallow config file, what each key clears, the type-aware probe, and the two ESLint report changes
- [3-test-helpers.md](3-test-helpers.md) - the testUtils folder split and each reshaped helper's Today | New structure
- [4-obsidian-mock.md](4-obsidian-mock.md) - the obsidian mock split into one file per class, per D1.1
- [7-suppressions.md](7-suppressions.md) - the one ESLint suppression handed to sub-spec 6, D1.2
- [../6-unit-tests.md](../6-unit-tests.md) - the tests each change moves or adds
- [../7-tasks.md](../7-tasks.md) - the build order, one commit each

## Why Each Fix Is Genuine

The parent's In Scope bar: a reader finds a behaviour faster, a likely change touches fewer places, or a test reaches a branch it could not. Each fix in 3-test-helpers.md names which. The four doubtful ones went to the user as D1.1 to D1.4 in [../3-decisions.md](../3-decisions.md): three are built as fixes, and twoSteps's length is suppressed in sub-spec 6.

## Report Changes This Leaves

What sub-specs 2 to 5 see once this lands, against reports/priorities.md of 2026-12-14:

| Finding                                                                     | Cleared by                                                            |
| --------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| suite.eval.ts and node-window.ts unused files                               | supportEntry (D15)                                                    |
| max-lines on test files of 121 to 240 lines                                 | the test block's 240 limit (D11)                                      |
| max-lines on builders.ts, fake-vault.ts, the obsidian mock                  | the same limit: src/testUtils is in the test block                    |
| `current` naming finding, useParkedAnswers.ts line 73                       | the naming filter (D7)                                                |
| 21 fake members, D14: type-aware mode and a new test clear 5                | one fallow-ignore-file comment per fake for the other 16              |
| builders.ts clone and EnginePartsOptions                                    | 3-test-helpers.md                                                     |
| fake-vault loop and `fn`, fake-workspace's four names                       | 3-test-helpers.md                                                     |
| Union-variant unused members and the 28 unused types                        | type-aware mode (D1.5); two members left for D5's suppressions        |
| Large function on 226 functions, 218 of them describes, new with the config | health.maxUnitSize past any function, since ESLint owns length (D1.6) |

## Out Of Scope

- anEngine's own findings in builders.ts, its CRAP, length and complexity: sub-spec 2 (D16).
- Every source file's findings, including the union variants' suppressions: the owning sub-spec, per the table in 2-report-config.md.
- Adding fallow to verify and CI, and promoting any rule: sub-spec 6. This sub-spec writes the config those runs will read.
- ESLint suppression comments for report-only rules: they land in sub-spec 6, per 7-suppressions.md.
- Findings outside src: D17's follow-up spec.

## References

- [../../2-requirements.md](../../2-requirements.md), [../../3-decisions.md](../../3-decisions.md) - D5, D7, D11, D14, D15, D16, D17
- reports/priorities.md, 2026-12-14 - T2, T10, T15, T35, T49, T50, T54, T69, T101 are this sub-spec's nine files
- eslint.report.config.mjs lines 14, 37 and 59 to 71
- docs/developer/3-code-health-report.md line 56: says fallow runs with no config
- vite.config.mts line 6: the alias that makes src/testUtils/\_\_mocks\_\_/obsidian.ts the obsidian module
- vite.evals.config.mts: names the eval entries
