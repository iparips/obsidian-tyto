---
created: 2026-12-13
updated: 2026-12-13
---

# Build Prompt

Hands the build of the code health report to a fresh session.

```text
Build the code health report specified in docs/spec/2-active/2026-12-13-code-health-report: bun run report, its ESLint report config, the coverage block, the developer docs, and then the tool evaluation.

Read up front: 1-index.md, 2-requirements.md, 3-decisions.md, design/1-index.md, design/6-build.md for the build order. Then read each design file before the commit that needs it:
- commits 1 to 3: design/3-configuration.md
- commits 4 and 5: design/2-report-script.md and design/5-tool-runs.md
- commit 6: design/4-docs.md
- commit 7: design/5-tool-runs.md again, and 4-acceptance-criteria.md, whose checks the evaluation run doubles as

Repo conventions are in AGENTS.md. Leave each commit's work in the tree and say what is ready to commit; do not commit unasked.

Verify before trusting:
- The installed vitest is still 4.1.12 before pinning @vitest/coverage-v8 to it.
- fallow's exit codes 1 and 2, from npx fallow schema, still mean findings and error at the version you install.
- ccsh merge with misaligned roots hangs; design/5-tool-runs.md records it. Keep the per-step timeout even if your run never hits it.
- ccsh is not installed globally on this machine. Install it per the developer page before commit 5, and run the report once with it off the path.

The end-to-end check is a full bun run report on a clean checkout: git status clean afterwards, the summary showing every step ran, and the month map opened in the CodeCharta Web Studio with rloc, max_complexity_per_function and line_coverage.

Never paste note content or a transcript into the evaluation; describe findings by file path, rule and count.

If the spec is wrong, fix the spec and say so rather than building around it.

Once the last commit is green, load the code-review skill and run its Self-Review workflow, then report its findings before stopping.
```
