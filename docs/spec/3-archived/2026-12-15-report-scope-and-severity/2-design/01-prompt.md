---
created: 2026-12-15
updated: 2026-12-15
---

# Prompt: Design Report Scope And Severity

Hands the design to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-15-report-scope-and-severity. This is design only: write no production or test code, and change nothing under src, scripts or the config files.

Read up front: index.md, 1-requirements/1-requirements.md, 1-requirements/3-decisions.md, 1-requirements/2-acceptance-criteria.md and 1-requirements/4-review.md. D1 to D6 are resolved and implemented, not reopened.

The change: the report page stops hard-coding which files are test code and reads it from a setting Tyto feeds from one module of globs, shared with vite.config.mts and eslint.report.config.mjs. The eval harness under src/testUtils/evals becomes source everywhere, eslint.config.mjs included, and its 41 resulting lint errors are fixed in the same build. The details panel then explains every cell's colour: files worst first for a folder, violations worst first for a file, with each heading in the colour its figure sets.

Load the sdd skill and run its Write Design workflow, which ends with the design review and writing 3-build/1-prompt.md. Load code-generation, with its TypeScript reference, and code-unit-tests before naming anything. Repo conventions: CLAUDE.md, docs/developer/3-code-health-report.md, and scripts/report-page/tests for the shape of the report's tests. The report page is plain .mjs under scripts, outside src's package rules.

design-format.md's Logging section has no content here: the report logs nothing. Keep the Behaviour change table and sequence diagram for the panel only.

Verify before trusting, as read on 2026-12-15:
- ScopeFiles.isTest at scripts/report-page/scope-files.mjs:22 is the only place the page decides test versus source; FolderTree, PriorityRanking and PageData read file.isTest.
- eslint.config.mjs exempts src/testUtils at lines 54, 92 and 134. The 41 errors were measured with a scratch config that dropped those for the harness; re-measure, since sibling builds may have moved imports.
- Vitest lists every included file in coverage-final.json, run or not.

The decisions with teeth:
- What "worst" means per category, for both file order and violation order. ESLint warnings carry no severity, so say what ranks two of them: how far past the limit, or the rule. Say how a violation's own colour is derived where the category's bands count findings per file, such as 2 ESLint warnings for ochre.
- The report setting's form and where it lives, so a second repo could supply it once the report is a library, without designing that library.

Secondary: the guard test that the configs and the module agree, and the 41 import fixes, which are mechanical: import through each package's index.ts.

Plan unit tests against scripts/report-page/tests and scripts/report-page/page/tests. A coverage or ranking behaviour already tested moves with its subject.

Sub-spec 5 of 2026-12-14b-fixing-report-findings redesigns after this builds, from 2-sub-specs/5-eval-harness/1-design/02-prompt-redesign.md. Do not edit that spec; note in 2-design/11-review.md anything this design changes that its redesign must know.

Do not run bun run report, bun run verify or the evals: verify reformats the repo and the report deletes reports/. bun run test is fine.

At handover, commit this spec folder alone, with its path as the git commit pathspec.

If the spec is wrong, fix it in this folder and report it, rather than designing around it.
```
