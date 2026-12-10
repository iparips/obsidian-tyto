---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Design Prompt

Hands the design stage to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-10b-package-index-files. This is design only: write no production code and change nothing under src/.

Read 2-requirements.md, then 3-decisions.md, then 4-acceptance-criteria.md, then 9-reviews.md. D1, D2, D3, D5 and D6 are settled with the user: implement them, do not reopen them. The design questions below are yours to close in the Design section of 3-decisions.md, stopping for the user where an answer is theirs.

The change: every top-level package under src gets an index.ts of re-exports, cross-package imports (tests, wiring and main.ts included) go through them, and a lint rule stops imports reaching past a package's index. No behaviour change.

The prerequisite, 2026-12-10-closing-the-package-cycles, is being built in this checkout by another session. Design against the tree as that spec's design leaves it, and read its design/ folder for where classes land. The build of this spec waits for that one to commit.

Load the sdd skill and run its Write Design workflow; it ends with the stage review and the build handover. Load code-generation with its TypeScript reference before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md and 2-vocabulary.md. Drop design-format.md's Logging section: production code here has no logger.

Verify before trusting, read 2026-12-10:
- The obsidianmd recommended config sets @typescript-eslint/no-restricted-imports, and a second block for that rule replaces its bans rather than merging (the requirements review proved this with a scratch config).
- bun build drops an unused re-export from a barrel.
- 92 test files outside src/testUtils import it by path.

The questions with teeth:
- The lint rule: merge the obsidianmd bans into one no-restricted-imports block, or use another rule. Show the patterns that allow a package's index, its models by path, its views index and testUtils, and reject everything else across packages. Say how a file inside a package is told apart from one outside it.
- What each index lists. Derive it from today's cross-package imports, not from what looks public, and say how the builder regenerates the list.

Secondary: the sweep's order and tooling, D5's two file moves, and the overview and CLAUDE.md wording.

No new behaviour means no new unit tests are expected: the existing suite and src/model/prompt/tests/fixtures/release-3-prompt.txt passing unchanged is the check. Say so in the unit-test plan rather than inventing tests.

Run bun run test and bunx tsc --noEmit to check claims, not bun run verify: verify reformats the repo.

Where the spec is wrong about the code, fix the spec and say so. Do not design around it.
```
