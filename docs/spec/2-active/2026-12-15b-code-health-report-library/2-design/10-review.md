---
created: 2026-12-15
updated: 2026-12-15
---

# Review: Code Health Report Library Design

## Design Review

2026-12-15, verdict not ready. Eight findings, all fixed; the design is ready to build. D14, the setup check and --doctor, was added on the user's request after this review and has had no review of its own.

### Des-1: bun --bun runs every tool under Bun, failing coverage [fixed]

03-package.md gave Tyto's script as `bun --bun code-health-report`. --bun puts a node shim pointing at Bun on the PATH, so the tools' node shebangs ran Bun, and Vitest failed with "Coverage APIs are not supported". Confirmed with a scratch package script: its child's node reported Bun under `bun --bun`, Node under `bun <path>`.

Fixed: the script runs `bun scripts/code-health-report/bin/code-health-report.mjs`; 03-package.md says why, and the README and the Node assumption warn against --bun.

### Des-2: Moving the code out of scripts/ fails bun run lint [fixed]

eslint-plugin-obsidianmd exempts `**/scripts/**` as tooling (node_modules/eslint-plugin-obsidianmd/dist/lib/index.js:328). Under packages/, the moved files raised 31 warnings against lint's --max-warnings 0.

Fixed: the package sits at scripts/code-health-report (D8). The vite include and .fallowrc.jsonc already cover it, so both changes left the design.

### Des-3: No test heading for ChangeCounts.read [fixed]

Its signature gained sourceRoot and root; the plan covered only readWindow.

Fixed: unit-tests/5-report-page.md has a heading and a case.

### Des-4: The ToolPaths test would fail on macOS [fixed]

tmpdir() gives /var/folders, a link; the resolver returns /private/var/folders, so a starts-with check fails.

Fixed: unit-tests/3-runner.md roots the test at realpathSync of the temporary folder.

### Des-5: ofToolNotFound lacked root, and report-page's exemption was unstated [fixed]

The note names the root, which ofToolNotFound was not given; and report-page has no command, so a bare null check would fail it.

Fixed: ofToolNotFound(step, root) in 06-interfaces.md; 05-runner-and-page.md says report-page never reaches the check.

### Des-6: 10-review.md linked before it existed [fixed]

02-design.md linked this file for the requirement changes and for what 2026-12-14b relies on.

Fixed: this file, with both sections below.

### Des-7: The fallow workspace assumption was checkable [fixed]

decisions/2-package-and-tools.md assumed a declared workspace leaves fallow's findings unchanged.

Fixed: a scratch repo gave the same dead code with and without a workspace under ignorePatterns, which D8 now states; the assumption is gone.

### Des-8: CONTRIBUTING.md's line goes stale [fixed]

CONTRIBUTING.md:33 says the Tyto doc covers what each output holds, which moves to the README.

Fixed: 08-tyto-doc.md carries its new wording, and commit 7 in 09-tasks.md makes it.

## Requirements Lines The Design Changed

- D9: the library passes the coverage folder only; Vitest replaces a config's reporter list with any given on the command line, so json stays in the repo's config.
- D10: the bundle is generated before each run and pack, so verify needs no staleness check.
- D13: one source root, since the page's tree has one root.

1-requirements.md and 2-acceptance-criteria.md were edited to match; the acceptance criteria also gained a check that a wrong config deletes nothing.

## What 2026-12-14b-fixing-report-findings Relies On

That spec reads the report and is still active. This design keeps or changes:

- Kept: bun run report as the command, reports/priorities.md and reports/coverage/coverage-final.json at their paths, and every rank, since the ranking's weights come out the same.
- Kept: eslint.report.config.mjs at Tyto's root with its rules, which sub-spec 6 promotes into eslint.config.mjs; .fallowrc.jsonc unchanged; Tyto's own fallow and fallow-type-aware devDependencies for sub-spec 6's gate.
- Changed: priorities.md's generated, usage and score lines are reworded. No sub-spec quotes them.
- Changed: scripts/report.mjs and scripts/report-page move to scripts/code-health-report. Its requirements cite scripts/report-page/page and coverage-gaps.mjs in D-notes on findings (1-requirements/4-decisions.md:352-354); those paths go stale, but no sub-spec edits them.
- Changed: bun run report now builds the page bundle first, and runs under Bun as before.
