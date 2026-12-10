# Self-review: Closing The Package Cycles

Verdict: ready to push once the acceptance criteria pass in Obsidian; the unit suite cannot see file-open ordering, which three of them turn on.

## Findings

### 1. The acceptance criteria have not been run

- Where: 4-acceptance-criteria.md
- Problem: the build is installed with ./install, but no check has been run in a vault. Three of the five turn on Obsidian's file-open ordering, which no unit test reaches.
- Fix: run the five checks in the vault the plugin was installed into, with the Mistral key configured.

## Checks

| Check             | Result                                                                                                                                                     |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Design delta      | Pass. D1 to D9 each match the code. Two spec details corrected to the code: PartName keeps its existing comment, and the harness recorder lists hold null. |
| Unrequested edits | Pass. Comments rewritten only where they described byUser, the window or the header. Prettier reflowed lines the change shortened or lengthened.           |
| New branch tests  | Pass. Every branch in 9-test-coverage.md is covered; the one indirect branch is isMarkdown, reached through locate and the canvas case.                    |
| Leftovers         | Pass. No TODOs, debug logging, local paths or story numbers in the diff.                                                                                   |
| Grep checks       | Pass. Nothing in src/model imports engine; nothing in src/engine or src/commands imports session; no ToolNoteOpening, byUser or retargetedFn in src.       |
| Overview script   | Pass. The Depends On column matches the script's output, wiring and testUtils excepted; the flowchart renders with mmdc.                                   |
| Commit grouping   | Note. The turn/ending row in 4-the-turn.md lost "its kind" in commit 2 rather than commit 1, which moved TurnEndingKind.                                   |

## Open questions

- None beyond finding 1.

## Pre-existing

- NoteOpenedByObsidianCommand.descriptionForModel (Commands) tells the model a canvas "opened but is not editable yet". The yet invites a retry that can never succeed, now that the session unbinds instead.
- src/engine/tool-dispatcher.ts is 358 lines, over the 120-line limit.
- src/engine/turn holds 12 files, over the 10-file limit, as the design's Out Of Scope notes.
