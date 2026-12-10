---
created: 2026-12-10
updated: 2026-12-10
---

# Closing The Package Cycles: Build Order

Five commits, each leaving bun run test and bunx tsc --noEmit green. Run bun run verify once, at the end, and commit its reformatting on its own.

## 1. Move NoteDetails And TurnEndingKind Into Model

- git mv both files to the homes in [design/5-moves.md](design/5-moves.md), and update every importer.
- Replace TOOL_SCHEMAS in mistral-provider.test.ts with the local TOOLS constant.
- Correct 2-vocabulary.md:109.
- Check: grep -rn "engine/" src/model returns nothing.

## 2. Move SessionRepository Into Engine

- git mv the class and its test, and update every importer.
- Correct 5-asking-the-model.md:34, 6-reaching-a-note.md:18 and 7-the-panel.md:16, and add the root sentence to 4-the-turn.md.
- Engine still imports session here: TranscriptRepository, StepCharge and ToolNoteOpening remain.

## 3. Add The Transcript Port

- Add src/engine/transcript-writing with TranscriptWriter, PartName and StepCharge, per [design/3-interfaces.md](design/3-interfaces.md).
- TranscriptRepository implements it; transcript-record.ts and its session readers import the two moved types from engine.
- ConversationTurnRunner, ModelService and TurnRunnerFactory take TranscriptWriter.
- Add src/testUtils/transcript-writing with the fake and its three values, per [design/4-recording-fake.md](design/4-recording-fake.md). EnginePartsOptions.transcript takes TranscriptWriter and defaults to the fake.
- Rewrite the five engine tests' reads per [unit-tests/3-transcript-port.md](unit-tests/3-transcript-port.md).
- Add the transcript-writing row to 4-the-turn.md.

## 4. Split The Retarget And Remove ToolNoteOpening

- TurnProgressPublisher, RetargetReport, EditEngine and OpenedNoteWait per [design/3-interfaces.md](design/3-interfaces.md); ToolDispatcher, SessionProgress, useEngineEvents and PanelRecorder per [design/2-retarget-split.md](design/2-retarget-split.md).
- Delete src/session/tool-note-opening.ts. Drop the window from EngineFactory and EnginePartsOptions.
- Update the comments that describe byUser: session-listeners.ts:22, panel-action.ts:25 and useEngineEvents.ts:91.
- Add the fifth TurnProgressPublisher argument at every call site below. A site passing four fails to compile; a site passing five or more compiles with its fifth argument in the wrong slot, since that slot also takes a string.

| File                                                     | Line | Arguments today |
| -------------------------------------------------------- | ---- | --------------- |
| src/session/session-progress.ts                          | 26   | 9               |
| src/engine/tests/edit-engine.test.ts                     | 98   | 7               |
| src/engine/tests/edit-engine.test.ts                     | 486  | 5               |
| src/engine/tests/edit-engine.test.ts                     | 509  | 5               |
| src/engine/tests/edit-engine.test.ts                     | 890  | 4               |
| src/engine/tests/edit-engine.test.ts                     | 918  | 4               |
| src/engine/tests/edit-engine.test.ts                     | 946  | 4               |
| src/engine/tests/edit-engine-harness.test.ts             | 142  | 6               |
| src/engine/tests/edit-engine-model-chosen.test.ts        | 117  | 6               |
| src/engine/tests/edit-engine-direct-write.test.ts        | 49   | 6               |
| src/engine/tests/edit-engine-missing-argument.test.ts    | 59   | 6               |
| src/engine/tests/edit-engine-model-call-reports.test.ts  | 32   | 9               |
| src/engine/tests/conversation-turn-runner-budget.test.ts | 67   | 5               |
| src/engine/tests/edit-engine-instructions.test.ts        | 36   | 4               |
| src/engine/tests/edit-engine-instructions.test.ts        | 55   | 4               |
| src/engine/tests/edit-engine-unbound.test.ts             | 97   | 4               |

- edit-engine-model-chosen.test.ts:119 pushes its retargets from the second slot, which becomes the session move. That file never fires file-open, so the push moves to the new fifth slot, the turn move, and its assertions at :194 and :345 stand.
- EngineFactory.buildTurnFactory (Wiring) loses its toolNoteOpening parameter, as buildHarnessTools does.
- Add the tests in [unit-tests/2-retarget.md](unit-tests/2-retarget.md) for followActiveNote, moveSessionTargetNoteTo, SessionProgress, SessionPanel and PanelRecorder.
- Check: grep -rln "session/" src/engine src/commands returns nothing, and grep -rn "ToolNoteOpening\|byUser\|retargetedFn" src returns nothing.

## 5. Rewrite The Overview

Derive the Depends On column from the code rather than from the design's table:

```bash
python3 - <<'EOF'
import os, re
packages = sorted(d for d in os.listdir('src') if os.path.isdir(os.path.join('src', d)))
deps = {p: set() for p in packages}
for root, _, files in os.walk('src'):
    for f in files:
        path = os.path.join(root, f)
        if not re.search(r'\.tsx?$', f) or '/tests/' in path or root == 'src':
            continue
        package = path.split('/')[1]
        for m in re.finditer(r"from '(\.[^']*)'", open(path).read()):
            target = os.path.normpath(os.path.join(root, m.group(1))).split('/')
            if len(target) >= 2 and target[0] == 'src' and target[1] in deps and target[1] != package:
                deps[package].add(target[1])
for package in packages:
    print(package, ', '.join(sorted(deps[package])) or 'nothing')
EOF
```

Wiring and testUtils keep their table entries rather than the script's. Then rewrite the table, the flowchart and The Dependency Rule per [design/6-overview-rewrite.md](design/6-overview-rewrite.md). Render the flowchart with mmdc before committing.
