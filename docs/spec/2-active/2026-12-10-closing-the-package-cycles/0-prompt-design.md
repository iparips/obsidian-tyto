---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Design Prompt

Hands the design stage to a fresh session. Paste the block, or start it with new-agent-tab.

```text
Design the spec in docs/spec/2-active/2026-12-10-closing-the-package-cycles. This is design only: write no production code and change nothing under src/.

Read 2-requirements.md, then 3-decisions.md, then 4-acceptance-criteria.md. D1 to D4 are settled with the user: implement them, do not reopen them. Requirements raise no open decision; the design questions below are yours to close in the Design section of 3-decisions.md, stopping for the user where an answer is theirs.

The change: close the model-engine and engine-session cycles with no behaviour change beyond D4's two edge cases. NoteDetails and TurnEndingKind move into model, SessionRepository into engine, engine gains a port TranscriptRepository implements, and ToolNoteOpening is deleted by splitting retargetedFn into a session move and a turn move.

Load the sdd skill and run its Write Design workflow; it ends with the stage review and the build handover. Load code-generation with its TypeScript reference before naming anything. Repo conventions: CLAUDE.md, docs/developer/architecture/1-overview.md and 2-vocabulary.md. Drop design-format.md's Logging section: production code here has no logger.

Verify before trusting, read 2026-12-10:
- tool-dispatcher.ts moveSessionTargetNoteTo publishes only when the note resolves and EditEngine did not bind first.
- note-opener.ts open returns early, firing no file-open, when the note has an editor.
- useTargetNote.ts ignores byUser; useEngineEvents.ts relabels the turn only on byUser false.
- engine passes recordCall a literal-keyed Map typed by PartName without importing it.

The questions with teeth:
- The port: its name, its four signatures, and where StepCharge and PartName live. Five engine tests read TranscriptRepository back today; say whether they get a recording fake in src/testUtils or move.
- The retarget split: the two event names on TurnProgressPublisher, and how session wires the header to both and the turn label to the turn move only. Every tool move publishes, resolved or not.

Secondary: the TOOL_SCHEMAS read in src/model/providers/tests/mistral-provider.test.ts, and the overview rewrite.

Plan unit tests against src/engine/tests/edit-engine-harness.test.ts, src/session/tests/session-progress.test.ts, src/session/views/tests/SessionPanel.test.tsx and the five engine tests the requirements name.

Run bun run test and bunx tsc --noEmit to check claims, not bun run verify: verify reformats the repo.

Where the spec is wrong about the code, fix the spec and say so. Do not design around it.
```
