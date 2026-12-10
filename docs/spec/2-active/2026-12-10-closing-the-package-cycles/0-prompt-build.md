---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Build Prompt

Hands the build stage to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Build the spec in docs/spec/2-active/2026-12-10-closing-the-package-cycles: close the model-engine and engine-session cycles, with the three behaviour changes D4 and D9 name.

Read up front: 3-decisions.md, design/1-index.md, then 7-tasks.md, which is the build order. Before each commit read what it links: design/5-moves.md for commits 1 and 2; design/3-interfaces.md, design/4-recording-fake.md and unit-tests/3-transcript-port.md for commit 3; design/2-retarget-split.md and unit-tests/2-retarget.md for commit 4; design/6-overview-rewrite.md for commit 5.

Conventions: CLAUDE.md, docs/developer/architecture/1-overview.md and 2-vocabulary.md. Load code-generation with its TypeScript reference, and code-unit-tests, before writing code or tests.

Verify before trusting, read 2026-12-10:
- The 16 TurnProgressPublisher construction sites in 7-tasks.md, with their argument counts. A missed five-or-more site compiles with a callback in the wrong slot.
- edit-engine-harness.test.ts builds its engine with no noteChoiceService, so open_note is refused there as unchosen. The open_note cases go in edit-engine-model-chosen.test.ts.
- ObsidianCommandRunner.noteOpenedBy returns openedNothing when the active path did not change.
- WorkspaceNoteLocator.locate refuses a non-markdown path at line 14, and resolves a markdown one with no editor.
- ModelService records each call before it ends it, model-service.ts:43 and :55.

Check each commit with bun run test and bunx tsc --noEmit. Run bun run verify once at the end, and commit its reformatting on its own.

End to end: run 4-acceptance-criteria.md against an ./install build in a real vault with a Mistral key. The unit suite cannot see Obsidian's file-open ordering, which three of those checks turn on.

Where the spec is wrong about the code, fix the spec and say so. Do not build around it.

Once the last commit is green, run the code-review skill's Self-Review workflow and report its findings before stopping.
```
