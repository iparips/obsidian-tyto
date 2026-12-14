---
created: 2026-12-14
updated: 2026-12-14
---

# Prompt: Build Sub-spec 3, Session

Hands the build of sub-spec 3 to a fresh session, in the git worktree the user makes for it. Paste the block, or start it with new-agent-tab.

```text
Build sub-spec 3, session, specified in docs/spec/2-active/2026-12-14b-fixing-report-findings/3-session. Sub-spec 1 has merged. You are in a git worktree on branch sub-spec-3-session, made from main: work and commit there, in the order 7-tasks.md gives, without asking.

Read up front: the parent's 2-requirements.md In Scope section, then this sub-spec's 1-index.md, 3-decisions.md, design/1-index.md and 7-tasks.md. Read design/2-folders.md before steps 1 and 2, design/3-panel-state.md before steps 3, 4 and H1 to H2, design/4-transcript.md before steps 5 to 7, design/6-test-helpers.md before step 8, design/5-views.md before steps 9 to 12, and 6-unit-tests.md beside each step that adds a test. D3.1 to D3.8 are resolved in 3-decisions.md: build H1 to H3 as answered, and D3.8's config block is sub-spec 6's, not this build's. Add no eslint-disable comment: design/7-suppressions.md is sub-spec 6's list.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md and 7-the-panel.md, and the code-generation and code-unit-tests skills. Moved code moves byte for byte.

Verify before trusting:
- Sub-spec 5's C13 still calls StreamMedians.describeFigures at transcript/models/stream-medians.ts.
- The import lines step 1 lists are still the only ones outside session naming a moved path: grep src for each old path after the moves.
- Nothing has started calling InstructionListeners.publish before H2 deletes it.
- Each test split lands under 240 counted lines; split SessionPanelEndings.test further if not.

End to end: the parent's panel checks in 4-acceptance-criteria.md against a real vault, plus copying a transcript and cancelling a turn.

If the spec is wrong, fix it in this sub-spec's files and say so, rather than building around it.

Once the last commit is green, run the code-review skill's Self-Review, record its findings in 9-reviews.md, and fix the real ones. Then, with bun run verify green, push the branch and raise a PR to main with gh pr create, its description from this sub-spec. The user asked for the PR. Do not merge it.
```
