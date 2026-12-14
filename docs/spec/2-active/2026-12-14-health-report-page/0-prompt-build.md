---
created: 2026-12-14
updated: 2026-12-14
---

# Build Prompt

Hands the build of the health report page to a fresh session.

```text
Build the health report page specified in docs/spec/2-active/2026-12-14-health-report-page: a report-page step in bun run report writing reports/index.html, and the modules under scripts/report-page/ behind it.

Read up front: 1-index.md, 2-requirements.md, 3-decisions.md, design/1-index.md, design/2-overview.md, design/3-data.md, design/5-data-shape.md, 7-tasks.md for the build order, and unit-tests/1-index.md. Then read before the commit that needs it:
- commits 1 to 3: design/6-modules.md, unit-tests/2-report.md and unit-tests/3-page-data.md
- commits 4 and 5: design/4-page.md, design/7-page-modules.md and unit-tests/4-page.md
- commits 6 and 7: 4-acceptance-criteria.md

Load code-generation and code-unit-tests before writing code. Repo conventions are in AGENTS.md. Leave each commit's work in the tree and say what is ready to commit; do not commit unasked. Do not run bun run verify until the last commit, since it reformats the repo; commit its whitespace changes separately.

Verify before trusting:
- fallow is still 3.57.0 and the fields in design/3-data.md's Inputs table are where it says, from a fresh bun run report.
- report.mjs's line numbers in 7-tasks.md's References, before the commit 6 edits.
- Bun.build with no outdir still returns the bundle in memory under the installed bun.

The end-to-end check is every check in 4-acceptance-criteria.md, run by hand in a browser with the network off. Judge whether the map reads: the hatching visible on all three fills in light and dark mode, and a small file's box still selectable.

If the spec is wrong, fix the spec and say so rather than building around it.

Once the last commit is green, load the code-review skill and run its Self-Review workflow, then report its findings before stopping.
```
