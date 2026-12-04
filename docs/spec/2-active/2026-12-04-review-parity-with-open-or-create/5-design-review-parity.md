---
created: 2026-12-04
updated: 2026-12-04
---

# Review Parity With Open Or Create File: Design

Swap React for Preact so main.js carries no script-element creation, and bring the lint, test-helper folder, release trigger, install script and dependencies level with the open-or-create-file plugin. Behaviour is unchanged; the build order is in [7-tasks.md](7-tasks.md).

## Behaviour Change

| Concern                      | Today                                           | New                                        |
| ---------------------------- | ----------------------------------------------- | ------------------------------------------ |
| Renderer in main.js          | React DOM 19, including createElement("script") | Preact 11, no script element, no react-dom |
| Text fields publish          | Per keystroke, through React's onChange         | Per keystroke, through onInput             |
| Lint                         | obsidianmd 0.4.2, warnings pass                 | obsidianmd 0.6.0, any warning fails        |
| Test helpers                 | src/test-support, which the scan lints          | src/testUtils, which the scan skips        |
| Copy install over a link     | Loads with default settings and no API key      | Carries the linked data.json across        |
| Release published from draft | No build, no assets                             | Build runs on published; manual run by tag |
| bun audit                    | 29 advisories, 4 critical                       | None                                       |

## Finding Every onChange Site

Preact passes DOM events through, so onChange on a text field fires on blur. A site left on onChange saves nothing until the field loses focus, and every test that blurs before asserting still passes.

### An ESLint rule finds them, then guards them

Add one no-restricted-syntax entry to eslint.config.mjs, for src/**/*.tsx, before the swap:

```javascript
{
  selector: "JSXOpeningElement[name.name=/^[a-z]/] > JSXAttribute[name.name='onChange']",
  message: 'Preact fires onChange on blur. Use onInput on a text field.',
}
```

- The lowercase-name test confines it to DOM elements. Component props named onChange stay legal: AllowListEditor, CommandPicker and AllowedEntries (Settings Views) take a callback by that name, and it is not a DOM event.
- Run today, it reports exactly three sites: InputRow.tsx:41, CommandPicker.tsx:32 and AllowedEntries.tsx:38. They are the only input or textarea elements in src.
- It stays after the swap, so a fourth field cannot reintroduce the bug. obsidianmd 0.6.0 sets no no-restricted-syntax of its own, so this entry overrides nothing.
- It cannot see a spread onto a DOM element. None exists today.
- settings-tab.tsx:49 is TextComponent.onChange (Obsidian), which listens for input and is not touched.

Grep alone was rejected: it finds 33 onChange lines in src, 30 of them props, test doubles or comments, and it guards nothing afterwards.

### Tests that type without blurring

Each site has a test that types and asserts while the field still has focus. These are the ones relied on; the rest blur first, by clicking Send or tabbing away, and would pass with the bug.

| Site                | Test, and why it does not blur                                                     |
| ------------------- | ---------------------------------------------------------------------------------- |
| InputRow draft      | SessionPanel.test.tsx:705 types then presses Enter; a new idle case does the same  |
| CommandPicker query | CommandPicker.test.tsx's type helper clicks and pastes, then asserts the rows      |
| AllowedEntries text | AllowedEntries.test.tsx:36 pastes, then asserts onChange; a new case types per key |

SessionPanel.test.tsx:295, 306 and 328 click Send, which blurs the field before the click, so they do not count. The cases are in [6-unit-tests.md](6-unit-tests.md).

The build proves the tests can fail: move the imports first, run these cases with onChange still in place, and see them red. Only then change the three sites.

## Mounting Without createRoot

Preact's render takes the container, and render(null, container) unmounts. Both classes hold the container element in place of a Root.

- SessionView (Session Views): onOpen keeps contentEl; renderPanel renders SessionPanel into it, key unchanged; onClose renders null into it and drops it.
- TytoSettingsTab (Settings Views): mountAllowListEditor keeps the div it creates under the row; the returned cleanup renders null into it.

Preact 11 runs effect cleanups after render(null) returns, where React ran them inside unmount. Two tests assert on a cleanup straight after an unmount, and need a waitFor: EntryText.test.tsx:58 and useRecordingLevel.test.ts:248. The other plugin's useSettings test needed the same. SessionPanelRecording.test.tsx:200 already waits, and :260 passes without one, so neither changes.

## Type Changes In The Views

- ReactNode becomes ComponentChildren (preact) in InputRow.tsx.
- event.target.value becomes event.currentTarget.value, since Preact types target as a plain EventTarget.
- Fragment comes from preact, and the hooks from preact/hooks.

## Dependencies That Clear The Advisories

Per D2, only what an advisory needs. Measured with bun audit on 2026-12-04.

| Package                     | From    | To              | Clears                                                   |
| --------------------------- | ------- | --------------- | -------------------------------------------------------- |
| vitest                      | 1.6.1   | 4               | tinypool, vite, vite-node, esbuild, source-map-js, execa |
| happy-dom                   | 20.11   | 21.0.4          | happy-dom, ws                                            |
| minimatch (runtime)         | 10.2.6  | 11.0.1 or later | minimatch                                                |
| obsidian (types)            | 1.5+    | 1.14.4          | moment                                                   |
| eslint-plugin-obsidianmd    | 0.4.2   | 0.6.0           | its own obsidian 1.12.3, so moment; minimatch 8          |
| eslint-plugin-n (override)  | 17.10.3 | 17.24.0         | minimatch 9                                              |
| @typescript-eslint/* 5.29.0 | present | removed         | their minimatch chain                                    |

- Vitest 3 still depends on tinypool 1, inside the advisory's range, so 4 is the lowest that clears.
- Refresh the lockfile within ranges first, then audit, for the transitive cross-spawn, fast-uri and brace-expansion. Pin an override only where a range holds a package below its fix, as the other plugin did for eslint-plugin-n.
- Neither TypeScript 6 nor ESLint 10 is needed: obsidianmd 0.6.0 accepts ESLint 9.19 and up.
- happy-dom: an advisory published after the design read widened the range to 21.0.3, so 20.14.6 no longer clears it and 21.0.4 is the lowest that does.
- obsidianmd 0.4.2 holds the last of the moment and minimatch chain, so its raise to 0.6.0 is a dependency step, not only a lint one. It also nests TypeScript 5.4.5, which its typed rules resolve once the 5.29.0 packages are gone and reports Uint8Array<ArrayBuffer> as an error type. 0.6.0 nests none.
- @microsoft/eslint-plugin-sdl, under obsidianmd 0.6.0, pins eslint-plugin-n 17.10.3 exactly, so it takes the one override, as in the other plugin.
- bun update refreshes direct dependencies only, and rewrites their ranges. The transitive cross-spawn, fast-uri, brace-expansion and ws moved only when the lockfile was regenerated within the same ranges.

minimatch is bundled into main.js, so its major is the one upgrade users receive. The glob and path-pattern tests in src/search cover it. minimatch 11 compiles a POSIX class such as [[:digit:]], which 10 threw on, so a pattern the model writes that way now matches rather than finding nothing. The test that used it as the pattern that cannot compile now uses one past minimatch's length cap.

## Release And Install

- build.yml listens for release published. workflow_dispatch gains an optional tag input; checkout takes inputs.tag or github.ref.
- The manifest check, attestation and upload run on a release or a non-empty tag, all reading one RELEASE_TAG of the release's tag_name or inputs.tag.
- install's copy_plugin, when the target is a link, records the linked directory's data.json path before removing the link. After copying it copies that file in, unless the folder already holds one. Commit 85a7a33 in the other repo is the same fix.

## Out Of Scope

- Re-recording the bundle-size claim in CONTRIBUTING.md beyond dropping the React wording. The build's NODE_ENV define stays; Preact ignores it.
- Rewriting historical specs that name test-support or React. Archived specs record what was true.

## References

- [2-requirements.md](2-requirements.md), [3-decisions.md](3-decisions.md)
- src/session/views/obsidian/session-view.tsx:2, 16, 84, 94-95, 106-111
- src/settings/views/obsidian/settings-tab.tsx:2, 18, 56, 71-76
- src/session/views/InputRow.tsx:1, 41; src/settings/views/CommandPicker.tsx:32; src/settings/views/AllowedEntries.tsx:38
- eslint.config.mjs:11, 25, 47, 63, 79; vite.config.ts:6; install copy_plugin; .github/workflows/build.yml:12-13, 62-87
- Other repo: bda4343 (swap), 2d91a46 and cbfd386 (lint, rename), 83f44bd (release), 85a7a33 (install)
