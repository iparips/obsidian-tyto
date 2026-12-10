---
created: 2026-12-10
updated: 2026-12-10
---

# The Moves And The Sweep

The two moves go first, each leaving an index of re-exports where the code was. The script then writes the other indexes and rewrites every cross-package import.

## D5: Recorder

src/recorder/index.ts holds Utterance at lines 3-8 and Recorder below it. One class per file, so it becomes two files.

- `git mv src/recorder/index.ts src/recorder/recorder.ts`, so the history follows Recorder (Recorder).
- Cut Utterance (Recorder) into src/recorder/utterance.ts, unchanged. recorder.ts imports it from './utterance'.
- Write src/recorder/index.ts by hand: Recorder from './recorder', Utterance from './utterance'.
- src/recorder/tests/recorder.test.ts:2 imports from '../recorder' rather than '..'.

The six importers outside recorder already import '../recorder' or '../../../recorder', which now resolves to the new index. None of them changes in this step.

## D5: PromptFactory

src/model/prompt/index.ts holds PromptFactory (Model Prompt) and re-exports ModelRequestParts (Model Prompt) at line 12.

- `git mv src/model/prompt/index.ts src/model/prompt/prompt-factory.ts`.
- Delete the re-export and its two-line comment at lines 10-12. The comment's reason, one entry for the factory and what it returns, is now the index's job.
- Write src/model/prompt/index.ts by hand: ModelRequestParts from './model-request-parts', PromptFactory from './prompt-factory'.
- src/model/prompt/tests/prompt-factory.test.ts:2 imports from '../prompt-factory' rather than '..'.

The one outside importer, src/engine/turn/model-service.ts:7, imports '../../model/prompt', which still resolves. model/prompt goes from 8 files to 9.

## The Sweep

After the moves, three commands, each followed by bunx tsc --noEmit:

```bash
SWEEP=docs/spec/3-archived/2026-12-10b-package-index-files/design/index-sweep.py
python3 $SWEEP write
python3 $SWEEP sweep
git diff --name-only -- src | xargs bunx prettier --write
git ls-files --others --exclude-standard -- src | xargs bunx prettier --write
```

write replaces the two hand-written indexes with the same content. sweep rewrites each cross-package import outside testUtils:

- Every name in the statement is followed to the file defining it.
- A name defined in a models folder is imported from that file by path.
- A name under a package's views folder is imported from the views index; any other from the package index.
- All names a file takes from one entry merge into one statement, at the first statement that named it. The others go.

Merging is a choice. No lint rule bans two imports from one path. One statement per package reads as the file's dependencies at a glance.

## What The Trial Showed

A copy of the tree took both moves, the write and the sweep. Measured on it:

- 134 files changed: exactly those holding the 466 imports the rule flags on today's tree.
- 60 files outside model imported ChatMessage, ChatTurn or ToolCall through src/model/providers/types.ts, which re-exports them. They now import from model/providers/models by path, per D1.
- tsc and lint passed, and the suite passed 2515 with 1 skipped, as the tree does today.
- 33 files needed prettier afterwards, all touched by the sweep. The tree is prettier-clean today, so formatting the sweep's files reformats nothing else.
- main.js from bun run build grew by 2 bytes, 311649 to 311651.

The prettier run is part of the sweep's commit, not a separate whitespace commit. CLAUDE.md's separate commit is for verify reformatting files the change did not touch.

## Ordering Against The Prerequisite

2026-12-10-closing-the-package-cycles committed its five build commits on 2026-12-10, the last at 79f2638. Both cycles are closed: grep for session/ in src/engine and src/commands production files, and for engine/ in src/model, finds nothing. The trial ran on that tree, so the design needs nothing further from it. The build starts once that session's self-review edits are committed, so the two do not share a working tree.
