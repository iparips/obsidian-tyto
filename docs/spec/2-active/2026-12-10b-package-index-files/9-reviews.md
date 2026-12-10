---
created: 2026-12-10
updated: 2026-12-10
---

# Package Index Files: Reviews

## Requirements Review

2026-12-10. Reviewer verdict: not ready. Now ready: every finding is fixed.

### Req-1: The lint rule would reject every test's import of testUtils [fixed]

testUtils gets no index, and the rule rejects any import past another package's index. 92 test files import testUtils by path. The spec also never said whether tests fall under the sweep.

Fixed: In Scope now puts tests under the sweep and the rule, and keeps imports into src/testUtils by path.

### Req-2: The turn scenario skips starting a session [fixed]

The session panel opens only from the ribbon icon or the Start session command (src/main.ts:33-39). Enabling the plugin and opening a note does neither.

Fixed: the When step now starts a session from the ribbon icon.

### Req-3: main.ts is in no package, so the rule's reach over it was unclear [fixed]

main.ts sits at the src root and imports session, settings, wiring and views by path.

Fixed: In Scope says main.ts imports through the indexes like wiring.

### Req-4: Prerequisite status is stale [fixed]

It said model still imports engine. Commit 2a7a05d closed that cycle, and engine-session is being closed in the working tree.

Fixed: Prerequisites says half built and asks for a grep before starting.

### Req-5: The eslint reference points at the wrong lines [fixed]

eslint.config.mjs lines 74-83 turn the rule off for the obsidian mock. They do not show how the obsidianmd config sets it.

Fixed: the reference now points at `eslint --print-config`.

### Req-6: Import counts have drifted [fixed]

The counts read 84 and 240. They are 87 and 244 now, and 190 test files outside testUtils.

Fixed: Motivation and D2 carry the current counts.
