---
created: 2026-12-15
updated: 2026-12-15
---

# Build Prompt

The block handing this spec's build to a fresh session. Paste the fence whole.

```text
Build the spec in docs/spec/2-active/2026-12-15-report-scope-and-severity: the report reads its test files from report.config.mjs, fed by one glob module; the eval harness becomes source everywhere, with its 41 lint errors fixed; and the details panel explains every cell's colour, worst first.

Read up front: 1-index.md, 2-requirements.md, decisions/, design/1-index.md and 7-tasks.md. D1 to D9 are resolved; do not reopen them.
Read before each commit in 7-tasks.md the design file it links, and the matching file under unit-tests/. Read 9-reviews-design.md before commit 4.

Conventions: CLAUDE.md, docs/developer/3-code-health-report.md, and scripts/report-page/tests for the shape of the report's tests. The report page is plain .mjs under scripts, outside src's package rules. Load code-generation, with its TypeScript reference, and code-unit-tests before writing code.

Verify before trusting, as read on 2026-12-15:
- design/7-references.md's line numbers. A sibling build may have moved them.
- The 41 errors in design/5-lint-fixes.md. bun run lint after commit 4's config change is the count to fix; 7-tasks.md says what to do if it differs.
- That aFileEntry in scripts/report-page/page/tests/page-fixtures.mjs still has the shape unit-tests/1-index.md extends.

Run bun run test after each commit, and bun run lint after commits 1 and 4. Never run bun run verify, bun run report or the evals: verify reformats the repo and the report deletes reports/.

The end-to-end check is 4-acceptance-criteria.md, which needs bun run report. Do not run it: leave it for Ilya, and say so in your report.

If the spec is wrong, fix it in this folder and report it, rather than building around it.

Leave finished work in the tree and say what is ready to commit, per CLAUDE.md. Once the last commit is green, run the code-review skill's Self-Review, record it in 9-reviews-build.md and the index's status table, and report its findings before stopping.
```
