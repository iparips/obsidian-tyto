---
created: 2026-12-15
updated: 2026-12-15
---

# Review: Code Health Report Library Build

## Build Review

2026-12-15, self-review of a8871b0..58d4acb, verdict ready with one open finding (Build-4) for the user. Test coverage is in [test-coverage/1-index.md](test-coverage/1-index.md).

### Build-1: npm pack shipped every tests folder [fixed]

package.json's files listed runner and report-page whole, so the tarball held runner/tests, report-page/tests and their fixtures: 74 files.

Fixed: files gains "!**/tests"; npm pack --dry-run lists no tests path. 03-package.md matches.

### Build-2: A sourceRoot of lib/ passed the config check [fixed]

runner/report-config.mjs accepted lib/, so ScopeFiles wrote lib//a.ts while git log wrote lib/a.ts, and the tree's prefix check missed every file.

Fixed: isFolderBelowRoot requires posix normal form with no trailing slash; a test covers it, and 04-config.md's table says so.

### Build-3: New branches in ReportConfig and the doctor had no test [fixed]

eslintConfig of the wrong type, eslintRuleWeights or steps not an object, a fallow config judged off, node not starting and the not-found config line had no case.

Fixed: one test each in report-config.test.mjs and report-doctor.test.mjs.

### Build-4: report-page/page-data.mjs is one line over the file limit [open]

The sourceRoot line takes it to 121 lines of code against the code-generation skill's 120. Fix: move getChangeStatuses, perWindow and mapByPath into a class of their own beside it. The design leaves splitting report-page out of scope, so this waits for the user.

### Checks

| Check             | Result                                                                                                        |
| ----------------- | ------------------------------------------------------------------------------------------------------------- |
| Design delta      | Four deviations, each written back into the design: below                                                     |
| Unrequested edits | None. The bin's header comment and vite's comment change because their facts did                              |
| New branch tests  | Pass after Build-3, bar the bin, ReportPageWriter and node failing to start: test-coverage/1-index.md         |
| Leftovers         | None: no TODO, debug output, local path or story number in the diff                                           |
| Acceptance        | All seven criteria pass; Tyto's page differs only in fallow's time-weighted hotspot scores and one flaky file |

The design deviations:

- scripts/report.mjs was never executable, so commit 1 sets the bit rather than keeping it (03-package.md).
- ReportConfig.load carries a described eslint-disable for no-unsanitized/method, which the obsidianmd preset applies to scripts/ too (03-package.md).
- The doctor checks per tool, not per switch, so a missing fallow prints once; ToolChecks and EnvironmentChecks hold the checks, and SetupFacts has no configFound (05-runner-and-page.md, 06-interfaces.md, unit-tests/7-doctor.md).
- The README and Tyto's doc gain a table of contents; Tyto's doc links the README (07-readme.md, 08-tyto-doc.md).

### Open questions

- Build-4: split page-data.mjs now, or leave it with report-page's other splits.
- 2026-12-15c's design names "the judge switch's check" in ReportDoctor. With per-tool checks that becomes the claude check in ToolChecks, whose SWITCH_TOOLS map gains judge. Its design should say so before its build.

### Pre-existing

- bin/code-health-report.mjs holds 213 lines of code; scripts/report.mjs was already 231 lines.
- report-page/file-findings.mjs is at 121 lines of code, untouched here.
- src/wiring/session-panel-props-builder.ts's coverage flips between 63% and 80% across runs, before and after the move.
- scripts/check-architecture-links.sh reports one broken link, from an archived spec.
- npm 10.9.3 cannot install vitest 4.1.12 with typescript-eslint in a fresh repo without --legacy-peer-deps, with or without this package.
