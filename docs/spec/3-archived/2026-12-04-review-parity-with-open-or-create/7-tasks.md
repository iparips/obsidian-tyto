---
created: 2026-12-04
updated: 2026-12-04
---

# Review Parity With Open Or Create File: Tasks

Build order for [5-design-review-parity.md](5-design-review-parity.md). Each numbered group is one commit; leave each in the tree for Ilya to commit. Run bun run typecheck, bun run test and bun run lint at the end of every group, and bun run verify only at the end, committing its reformatting on its own.

## Build Order

### 1. Rename the test helpers

1. git mv src/test-support src/testUtils.
2. Repoint every import: 60 files under src today.
3. Update the Vitest alias in vite.config.ts and the three test-support globs in eslint.config.mjs (lines 47, 63, 79).
4. Update AGENTS.md:80 and docs/developer/architecture/1-overview.md:35 and :108.

### 2. Rename the Vitest config

1. git mv vite.config.ts vite.config.mts.
2. Update eslint.config.mjs:11 and :25, which name it.

### 3. Clear the advisories

Per the dependency table in the design. Order matters, so each step's audit shows what is left.

1. Remove @typescript-eslint/eslint-plugin and @typescript-eslint/parser.
2. Raise vitest to 4. Move every two-argument Mock<Args, Return> to the one-argument function type Vitest 2 replaced it with: seven files with Mock<[...], R> and twelve with Mock<Parameters<ChatProvider['complete']>, ...>. Type the three bare onChange mocks the same way. Fake only Date in useRecordingLevel.test.ts, since Vitest 4's fake timers also take requestAnimationFrame, which the test stubs.
3. Raise happy-dom to 21.0.4, and minimatch to 11.0.1 or later. Under minimatch 11 a POSIX class compiles, so the path-pattern case that used one as the uncompilable pattern moves to an overlong one.
4. Raise the obsidian devDependency to 1.14.4, the lowest whose moment is 2.31 or later. Raise eslint-plugin-obsidianmd to 0.6.0, which holds the rest of the moment and minimatch chain.
5. Regenerate the lockfile within ranges, then bun audit: bun update moves direct dependencies only, and rewrites package.json. Override eslint-plugin-n to 17.24.0, which @microsoft/eslint-plugin-sdl pins below its fix.
6. bun audit reports nothing, and the suite is green on React.

### 4. Lint with the review's rules

1. Set lint to eslint . --max-warnings 0. The obsidianmd raise moved to group 3.
2. Fix the three warnings 0.6.0 raises today. In main.ts onObsidianBackgrounded, read activeDocument once into a local and use it for the hidden check, the registration and the removal, so the listener is removed from the document it was added to. In useRecordingLevel.ts:51, call window.cancelAnimationFrame.

### 5. Swap React for Preact

1. Add the onChange rule from the design to eslint.config.mjs. Lint lists InputRow.tsx:41, CommandPicker.tsx:32 and AllowedEntries.tsx:38, and nothing else.
2. Swap dependencies: remove react, react-dom, @types/react, @types/react-dom and @testing-library/react; add preact and @testing-library/preact. Set jsxImportSource to preact in tsconfig.json.
3. Move the 16 non-test importers to preact and preact/hooks, with the type changes the design lists. Leave the three onChange attributes as they are.
4. Mount with render in session-view.tsx and settings-tab.tsx, per the design. Rewrite the comments that name a React root: settings-tab.tsx:56 and setting-rows.ts:5.
5. Move the 15 test files to @testing-library/preact. Add the waits after unmount listed in the unit-test plan.
6. Add the new cases from [6-unit-tests.md](6-unit-tests.md). Run them, and the existing no-blur cases it names: the onInput ones must fail here. A case that passes is blurring somewhere, and is fixed before going on.
7. Change the three sites to onInput, reading event.currentTarget.value. The cases pass and lint is clean.
8. Rewrite the scheduler comment in session-view.test.tsx:26-28.

### 6. Check the bundle

1. bun run build.
2. grep main.js for createElement("script") and for react-dom. Neither is found.

### 7. Carry settings across an install

Change install's copy_plugin as the design says, and update its leading comment to say a replaced link's data.json comes across.

### 8. Fix the release trigger

Change .github/workflows/build.yml as the design says. The manifest check reads RELEASE_TAG too, or a manual run compares the manifest with an empty tag.

### 9. Update the docs

1. AGENTS.md:74 says nothing outside views/ imports Preact. AGENTS.md:87 and :93 drop "React in production mode". AGENTS.md carries uncommitted edits of Ilya's; edit on top of them.
2. CONTRIBUTING.md:75 and :83, the same.
3. docs/developer/architecture/1-overview.md:32, :105 and :125-127 name Preact. docs/developer/architecture/7-the-panel.md:19 says Preact state.
4. Resolve D1 in docs/spec/2-active/2026-09-18f-the-scan-findings/3-decisions.md: Preact, citing this spec.

## Gotchas

- Preact 11 runs effect cleanups after render(null) returns. A test that fails right after an unmount needs a wait, not a code change.
- tsconfig.json uses moduleResolution node, where the other plugin uses bundler. If tsc cannot resolve preact/hooks or preact/jsx-runtime, see the assumption in [3-decisions.md](3-decisions.md).
- grep main.js before trusting step 6: the build:dev bundle verify writes is unminified, so build first.
