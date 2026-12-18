---
created: 2026-12-18
updated: 2026-12-18
---

# Handoff To Review: Saying Search Is Off

Built 2026-12-18 from base c9f893a; gate `bun run verify` passed on 80cc206.

The range also holds two commits from the design session, ac5fbe0 and 9465a11. They amended the spec mid-build: SEARCH_OFF_REPLY_RULES gained two lines on questions about the open note, and a third eval case was added.

- Step 4, the ask_user description, landed before step 3, the prompt. The design session asked the build to hold steps 3 and 5 while it amended the spec. Each commit passed the tests on its own.
- The new prompt tests sit in two new files, system-prompt-search-off.test.ts and system-prompt-search-off-sections.test.ts, not in the files the plan named. Those files sit at the 120-line lint limit. unit-tests/2-prompt-sections.md and 3-skills-and-fixtures.md now name the new files.
- seed-cases.test.ts lists every case id, so it gained the three new ids. The plan missed it; unit-tests/6-evals.md now names it.
- The main.test.ts case tying the prompt's link to SETTINGS_TAB_ACTION (Settings, new) sits in the "when Obsidian follows obsidian://tyto-settings" group, beside the other two, rather than in a group of its own.
- The ask_user cases in tool-catalogue.test.ts are nested as "with commands allowed" and "with no commands" under "when searching is off".
- The refusal case for HarnessToolsFactory (Wiring) asserts the result with toMatchObject. Wiring's tests may not import TextReturned (Engine) by its file path.
- Spec references: engine-builders.ts:143 was :140 and is corrected in 2-design.md and 5-settings.md. `__mocks__` is in backticks in both files, since prettier otherwise rewrites it as bold.
- Not run: the end-to-end check in a dev vault. This machine has no dev vault, only personal ones, and the build session cannot drive Obsidian's UI.

Findings cleared:

- no-restricted-imports, src/wiring/tests/harness-tools-factory.test.ts: dropped the import of TextReturned (Engine) by its file path, and asserted with toMatchObject.
- tests/max-lines-per-function, runTurn (src/wiring/tests/engine-factory.test.ts): extracted the engine's construction into buildEngine.
- @typescript-eslint/naming-convention, buildEngine's function parameter (src/wiring/tests/engine-factory.test.ts): renamed it completeFn.
- prettier, the TurnOpener (Engine) construction in src/wiring/engine-factory.ts and src/testUtils/engine/engine-builders.ts: reformatted; the second is its own whitespace commit, 80cc206.
