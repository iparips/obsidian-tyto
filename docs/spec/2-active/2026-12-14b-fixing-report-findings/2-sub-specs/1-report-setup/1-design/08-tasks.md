---
created: 2026-12-14
updated: 2026-12-14
---

# Build Order: Report Setup And Shared Test Helpers

One commit each, every one leaving bun run verify green. Run bun run report only in the last, since a run rewrites reports/.

1. The ESLint report config: the `current` filter and the test block's 240-line max-lines, per [1-design/03-report-config.md](03-report-config.md), and the docs paragraph on it.
2. The fallow config: .fallowrc.jsonc with supportEntry, ignorePatterns, ignoreFindings and the three manifest rules off, but no typeAware key yet. Check with bun x fallow dead-code that only src findings remain and the two eval entries are gone. Update docs/developer/3-code-health-report.md line 56.
3. Type-aware mode: add fallow-type-aware at 3.57.0 to devDependencies, add the typeAware key, and run dead-code. Keep both only if a union-variant finding cleared; otherwise drop this commit and record the outcome in [1-design/09-decisions.md](09-decisions.md). Either way, write which candidates in 1-design/03-report-config.md's table remain.
4. Move the seven Obsidian stand-ins and their two tests into src/testUtils/obsidian, rewriting imports and nothing else. git mv, so history follows.
5. builders.ts: harnessOver for the clone, and EnginePartsOptions unexported.
6. fake-vault: ancestorsOf with its new test, then modifyFn. fake-workspace: the four Fn renames.
7. The D14 comments, one per fake: fake-adapter, fake-editor, fake-markdown-leaf, fake-session-workspace, fake-vault, fake-workspace. Re-grep each member's production caller first.
8. FakeMarkdownLeaf's LeafListener, per D1.3.
9. transcript-documents.ts: aGlobLine, and TranscriptCase per D1.4.
10. The obsidian mock split, per [1-design/05-obsidian-mock.md](05-obsidian-mock.md), with eslint.config.mjs's override glob widened in the same commit.
11. Run bun run report. Confirm the nine files hold only twoSteps's length finding (D1.2) and anEngine's three, and that no file outside this sub-spec gained a finding. Record the totals in [2-build/3-review.md](../2-build/3-review.md)'s build section.

No eslint-disable comment is built here. [1-design/06-suppressions.md](06-suppressions.md) lists them for sub-spec 6, as D13's are.
