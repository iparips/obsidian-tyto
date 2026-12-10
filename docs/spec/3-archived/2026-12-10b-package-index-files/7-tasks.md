---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Build Order

Four commits, each leaving bun run test, bunx tsc --noEmit and bun run lint green. Run bun run verify once, at the end, and commit any reformatting it makes on its own.

## 1. Move The Code Out Of The Two Indexes

- Recorder, Utterance and PromptFactory per [design/4-moves-and-sweep.md](design/4-moves-and-sweep.md), leaving each index.ts as re-exports.
- Check: `grep -c "class " src/recorder/index.ts src/model/prompt/index.ts` gives 0 for each.

## 2. Add The Indexes And Sweep The Imports

- Run the sweep's commands in [design/4-moves-and-sweep.md](design/4-moves-and-sweep.md): write, sweep, then prettier over the files they touched.
- Compare each written index against the table in [design/2-indexes.md](design/2-indexes.md). Where they differ, the imports moved since the design, and the script's list is the one to commit. Say so in the commit message.
- Check: the script's list prints the same after the sweep as before it.

## 3. Add The Lint Rule

- The PACKAGES constant and the block per [design/3-lint-rule.md](design/3-lint-rule.md).
- Check: bun run lint passes. Then add `import { TurnResult } from '../engine/turn/ending/turn-result'` to src/session/session-progress.ts, see lint fail naming no-restricted-imports, and revert it.

## 4. Write The Rule Into The Docs

- The overview's new section and Size sentence, and CLAUDE.md's Package Layout, per [design/5-docs.md](design/5-docs.md).
