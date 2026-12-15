---
created: 2026-12-15
updated: 2026-12-15
---

# Prompt: Design Code Health Report Library

Hands the design to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-15b-code-health-report-library. This is design only: write no production or test code, and change nothing under src, scripts, the config files or package.json.

Read up front: index.md, 1-requirements/1-requirements.md, 1-requirements/2-acceptance-criteria.md, 1-requirements/decisions/ (all three files) and 1-requirements/3-review.md. D1 to D7 are resolved and implemented, not reopened. The design's decisions number from D8.

The change: scripts/report.mjs and scripts/report-page become a self-contained package inside Tyto, run as one command that reads report.config.mjs and writes one output folder. It runs under Bun and Node, pins fallow, runs the repo's own ESLint and Vitest, lets steps switch off, and takes per-rule ESLint weights from config. Tyto's page and priorities come out the same.

Load the sdd skill and run its Write Design workflow, which ends with the design review and writing 3-build/1-prompt.md. Load code-generation, with its TypeScript reference, and code-unit-tests before naming anything. Repo conventions: CLAUDE.md, docs/developer/3-code-health-report.md, and scripts/report-page/tests for the shape of the report's tests. The report is plain .mjs outside src's package rules.

design-format.md's Logging section has no content here: the runner's logs/ and summary.txt are its output, covered under behaviour. Keep the Behaviour change table to what a repo or Tyto sees differently.

Verify before trusting, as read on 2026-12-15:
- src is hard-coded at scope-files.mjs:11-12, change-counts.mjs:23, and in the page at folder-tree.mjs:15, main.mjs:15-18, toolbar.mjs:97 and url-state.mjs:36.
- Bun.build at page-html.mjs:11 is the only Bun-specific call.
- fallow-health declares needs: ['coverage'] in scripts/report.mjs, and LIGHT_FINDINGS in priority-ranking.mjs holds the two rule ids D6 moves to config.
- vite.config.mts includes scripts/**/tests/*.test.mjs and sets coverage's reportsDirectory and reporters, which the library is to pass on the command line instead.
- A symlinked package resolves its own imports from its real path. The reviewer showed this with a scratch test; the design's choice of fallow lookup depends on it.

The decisions with teeth:
- The package's shape: its path, how Tyto depends on it (Bun workspaces or a file dependency), its bin, and how its tests stay in bun run test.
- report.config.mjs's full schema: every setting, its default, and what happens on an unknown or malformed one.
- How the runner finds each tool: fallow from the package, ESLint and Vitest from the repo, under both runtimes.
- How the page bundle is built and committed or generated, and how verify catches a stale one.

Secondary: the priorities.md wording changes, and the split of docs/developer/3-code-health-report.md into the package README and Tyto's settings.

Plan unit tests against scripts/report-page/tests, scripts/report-page/page/tests and scripts/tests. A behaviour already tested moves with its subject.

2026-12-14b-fixing-report-findings is still active and reads the report. Do not edit that spec; name in 2-design's review anything this design changes that it relies on, such as the reports/ paths or the ESLint step.

Do not run bun run report, bun run verify or the evals: verify reformats the repo and the report deletes reports/. bun run test is fine.

At handover, commit this spec folder alone, with its path as the git commit pathspec.

If the spec is wrong, fix it in this folder and report it, rather than designing around it.
```
