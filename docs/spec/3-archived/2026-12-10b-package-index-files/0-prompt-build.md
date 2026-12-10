---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Build Prompt

Hands the build to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Build the spec in docs/spec/2-active/2026-12-10b-package-index-files: an index.ts of re-exports in every package, every cross-package import routed through one, and a lint rule holding it there. No behaviour change.

Read up front: 1-index.md, 3-decisions.md, design/1-index.md, then 7-tasks.md, which is the build order. Read each design file as its commit comes up: design/4-moves-and-sweep.md for commits 1 and 2, design/2-indexes.md for commit 2, design/3-lint-rule.md for commit 3, design/5-docs.md for commit 4. design/index-sweep.py is the tool commit 2 runs; read it before running it.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md, and the code-generation skill with its TypeScript reference. Use bun run test, bunx tsc --noEmit and bun run lint between commits. Run bun run verify once at the end only: it reformats the repo.

D7, whether an index.ts counts against the 10-file folder limit, is open and not blocking. Build to its recommendation, exempt, unless Ilya has answered it in 3-decisions.md.

Verify before trusting:
- The prerequisite, 2026-12-10-closing-the-package-cycles, has committed everything, including its self-review edits. git status shows nothing of it under src. Do not start over another session's uncommitted work.
- index-sweep.py list still prints the contents the design/2-indexes.md table describes. A difference means imports moved since 2026-12-10; commit the script's list and say so.
- After the sweep, git diff --stat touches only import lines in swept files.

By hand, once the last commit is green: ./install, then run 4-acceptance-criteria.md. The plugin loading with no console error and the settings tab opening are the two checks the suite cannot make.

Where the spec is wrong about the code, fix the spec and say so. Do not build around it.

Once the last commit is green, run the code-review skill's Self-Review workflow and report its findings before stopping.
```
