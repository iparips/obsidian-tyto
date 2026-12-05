---
created: 2026-12-04
updated: 2026-12-04
---

# Review Parity With Open Or Create File

## Motivation

The open-or-create-file plugin cleared its Obsidian community review between 2 and 4 December 2026. Tyto faces the same scan and is still blocked on one of the findings it cleared: React DOM's script-element creation, open as D1 in the 2026-09-18f-the-scan-findings spec.

The other plugin's fix was to replace React with Preact, which has no script hoisting. Its other changes either catch a scan finding before release or close a gap Tyto shares: a lint that runs the review's own rules, test helpers the scan mistakes for plugin code, a release workflow that missed a release, and an install script that drops settings.

## In Scope

### Replace React with Preact

- Import from preact and preact/hooks directly, with no preact/compat alias in the bundler, Vitest or any import.
- Replace react, react-dom, @types/react and @types/react-dom with preact, and set jsxImportSource to preact in tsconfig.json.
- Mount the panel and the settings tab with Preact's render, replacing createRoot in session-view.tsx and settings-tab.tsx (session/views/obsidian, settings/views/obsidian).
- Move text inputs from onChange to onInput. Preact passes DOM events through, so onChange fires on blur where React fires it per keystroke.
- Move the 15 test files from @testing-library/react to @testing-library/preact.
- Leave main.js with no createElement("script") call and no react-dom.
- Keep behaviour unchanged: the panel records, shows a turn's steps, copies a transcript, and settings save as typed.

### Lint with the review's rules

- Upgrade eslint-plugin-obsidianmd from 0.4.2 to 0.6.0 and fail lint on any warning.
- Fix what the new rules raise.
- Remove the unused @typescript-eslint/eslint-plugin and @typescript-eslint/parser 5.29.0 devDependencies, which typescript-eslint 8 replaces.

### Keep test helpers out of the scan

- Rename src/test-support to src/testUtils. The review scan lints test-support as plugin code and skips testUtils.
- Update every import, the Vitest alias, the ESLint test override, and the repo docs that name the folder.

### Release, install and dependencies

- Trigger the release build on published rather than created, so a release published from a draft gets its assets.
- Add a tag input to the manual workflow run that builds that tag and attaches its assets, for a release whose event started no build.
- Carry data.json across when ./install in copy mode replaces a --link install. Today it removes the link and copies into an empty folder, so the plugin loads with default settings and no API key.
- Clear the dependency advisories bun audit reports: 29 on 2026-12-04, 4 of them critical. One of them is minimatch, a runtime dependency bundled into main.js.
- Rename vite.config.ts, which is the Vitest config, to vite.config.mts, so Vite stops warning that it loads an ESM config as CommonJS.

### Docs

- Replace React with Preact wherever the architecture docs and AGENTS.md name it, including the rule that nothing outside a views/ folder imports React.
- Resolve D1 in the 2026-09-18f-the-scan-findings spec, citing this one.

## Out of Scope

- Changes the other plugin made that Tyto already has: type checking in the build, trailing newlines from the version bump, release attestation, an ESM ESLint config, no !important in styles, and a minAppVersion that covers the APIs used.
- Its getSettingDefinitions decision. Tyto implements it already.
- Rewriting the panel on Obsidian's own DOM API. Preact keeps the component model; a rewrite is the fallback only if Preact fails review.

## References

### Task

- Commit bda4343 in the open-or-create-file repo - open first: the React to Preact swap, including the onInput change and the test library move.
- src/session/views/obsidian/session-view.tsx and src/settings/views/obsidian/settings-tab.tsx - open when replacing createRoot.
- Commits 2d91a46 and cbfd386 in the open-or-create-file repo - open when upgrading the lint and renaming the test helpers; they show the rule fixes and which folder name the scan skips.
- Commit 83f44bd in the open-or-create-file repo - open when changing the release trigger and the manual run.
- install, copy_plugin - open when carrying data.json across; commit 85a7a33 in the open-or-create-file repo is the same fix.

### Project

- [2026-09-18f-the-scan-findings/3-decisions.md](../2026-09-18f-the-scan-findings/3-decisions.md) - open when resolving its D1, which this spec answers.
- The open-or-create-file repo's docs/spec/3-archived/2026-12-04-replace-react-with-preact - open when checking a decision its swap already made.

### Architecture

- [docs/developer/architecture/7-the-panel.md](../../../developer/architecture/7-the-panel.md) - open when checking how the panel mounts and holds state.

Open decisions and assumptions are in [3-decisions.md](3-decisions.md).
