---
created: 2026-12-15
updated: 2026-12-15
---

# References And Out Of Scope

## Spec

- [../1-requirements/1-requirements.md](../1-requirements/1-requirements.md) - what changes and why
- [../1-requirements/3-decisions.md](../1-requirements/3-decisions.md) - D1 to D6 from requirements, D7 to D9 from this design

## Sites Touched, As Read On 2026-12-15

| File                                       | Line         | What                                        |
| ------------------------------------------ | ------------ | ------------------------------------------- |
| scripts/report.mjs                         | 5, 89-96     | imports and the ReportPageWriter.write call |
| scripts/report-page/report-page-writer.mjs | 11-12        | write and its ReportInputs.read call        |
| scripts/report-page/report-inputs.mjs      | 25, 36       | read's signature and ScopeFiles.list call   |
| scripts/report-page/scope-files.mjs        | 9, 17, 21-24 | list, its isTest call, and isTest           |
| scripts/report-page/page-data.mjs          | 48-58        | buildFile: crapMax and coverageHref         |
| scripts/report-page/page-data.mjs          | 113-118      | buildCoverage                               |
| scripts/report-page/file-findings.mjs      | 21-32        | fromHealth                                  |
| scripts/report-page/file-findings.mjs      | 77-87        | fromEslint                                  |
| scripts/report-page/file-findings.mjs      | 134-139      | groupByPath                                 |
| scripts/report-page/page/details-pane.mjs  | 45-54        | createCategory                              |
| scripts/report-page/page/details-pane.mjs  | 62-76        | createFileFindings                          |
| scripts/report-page/page/details-pane.mjs  | 84-99        | sortByGroup and createFindingItem           |
| scripts/report-page/page/details-pane.mjs  | 78-81        | listFindings, which moves to FolderTree     |
| scripts/report-page/page/folder-tree.mjs   | 59-62        | getFileCell, beside which listFindings goes |
| scripts/report-page/page/page.css          | 417          | #details h3, beside which the tint rules go |
| vite.config.mts                            | 23           | coverage exclude                            |
| eslint.report.config.mjs                   | 46           | TESTS                                       |
| eslint.config.mjs                          | 54           | import rule's ignores                       |
| eslint.config.mjs                          | 92, 134      | test-double blocks' files                   |
| src/testUtils/evals/case/case-fields.ts    | 71           | the unnecessary assertion                   |

The 40 import sites are listed by the rule itself: run bun run lint after the config change. [06-lint-fixes.md](06-lint-fixes.md) gives them by package.

## Tests That Move With Their Subject

- scripts/report-page/tests/scope-files.test.mjs lines 55 to 71: the four isTest cases test Tyto's hard-coded split, which goes. They give way to the glob cases in [unit-tests/1-index.md](unit-tests/1-index.md).
- scripts/report-page/tests/page-data.test.mjs lines 87 to 95: coverage not in scope now follows coverage-final.json, not isTest.
- scripts/report-page/tests/report-inputs.test.mjs: both read calls take the object form.
- scripts/report-page/tests/file-findings.test.mjs: expected findings gain overLimitRatio.

## Out Of Scope

- The report's other Tyto assumptions, the src root and the reports folder, and any library extraction. report.config.mjs holds one setting, testFiles, and nothing reads it but scripts/report.mjs.
- Fixing the findings the harness gains as source. Sub-spec 5 of 2026-12-14b-fixing-report-findings owns them, per D4.
- The architecture rule that only src/wiring constructs across packages, which the harness breaks and nothing lints.
- The import-rule exemption for the harness's tests folders and suite.eval.ts, which stays as today.
- The Coverage section's code and wording, which stay as they are; it skips test files' CRAP only because their crap is now null. The tinted CRAP figure is the one in the category section.
- .fallowrc.jsonc, whose supportEntry already names the harness's entry files.
