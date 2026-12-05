---
created: 2026-12-04
updated: 2026-12-04
---

# Design Prompt

Paste the block below into a fresh session to design this spec.

```text
Design docs/spec/2-active/2026-12-04-review-parity-with-open-or-create. This is design only: write no production code and change nothing under src/.

Read 1-index.md, 2-requirements.md, 3-decisions.md and 4-acceptance-criteria.md, in that order. D1 is settled: Preact directly, no compat alias. D2 is settled too: upgrade only what clears an advisory.

The change: replace React with Preact so the bundle creates no script element, lint with eslint-plugin-obsidianmd 0.6.0 at zero warnings, rename src/test-support to src/testUtils, fix the release trigger and the install script's settings carry-over, and clear the audit advisories. All of it is parity with changes the open-or-create-file plugin made in early December 2026, in the sibling checkout at ../open-or-create-file-obsidian-plugin.

Load the sdd skill and follow references/design-conventions.md, plus AGENTS.md and docs/developer/architecture/1-overview.md. Most of this is mechanical, so drop the behaviour sequence diagram and the logging section: behaviour is unchanged, and the review flags console logging. Keep New interfaces only if the swap needs a helper. The other plugin built its swap from a tasks file with no design doc; a 7-tasks.md giving the build order, with a short design for the parts that are not mechanical, is the expected shape.

Verify before trusting, as read on 2026-12-04:
- createRoot is called in exactly two places: src/session/views/obsidian/session-view.tsx and src/settings/views/obsidian/settings-tab.tsx.
- 15 files import @testing-library/react, and 16 non-test files import react.
- The views use no React API beyond useState, useEffect, useRef, useReducer and createRoot.
- install's copy_plugin removes a link and copies into an empty folder, losing data.json.
- bun audit reports 29 advisories.

The decision with teeth is how the onChange to onInput move is found and tested. Preact fires onChange on blur, so a missed input saves nothing until the field loses focus, and a test that blurs before asserting hides that. Say how every onChange site is found, and which test types without blurring.

Secondary but in scope: the docs. AGENTS.md's rule that nothing outside views/ imports React, the architecture docs naming React, and D1 in the 2026-09-18f-the-scan-findings spec all change with the swap.

Plan unit tests against the existing view tests under src/session/views/tests and src/settings/views/tests. Run bun run test and bun run lint to check your reading of the code, not bun run verify: verify reformats the whole repo.

If the spec is wrong about the code, fix the spec and say so rather than designing around it.
```
