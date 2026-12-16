---
created: 2026-12-15
updated: 2026-12-15
---

# main.ts

Score 345: 0 percent of its 30 lines covered, 13 untested functions, and onload at 21 lines. TytoPlugin (Plugin) is the composition root Obsidian loads, so no unit test has ever constructed it.

## Structure

| Concern                | Today                                                                           | New                                                                                                                                 | Meets  |
| ---------------------- | ------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------ |
| onload                 | 21 lines: icon, settings, view, ribbon icon, command, settings tab              | the ribbon icon and the command move to addStartSessionEntryPoints, the two ways the user starts a session                          | find   |
| buildSessionController | builds SessionLeaf and SessionFileStore, passes two arrows and manifest.version | `new SessionController(this.pluginScope, { onObsidianFileOpenedFn, onObsidianBackgroundedFn }, this.manifest)`, the arrows as today | change |
| Imports                | SessionLeaf from wiring, SessionFileStore from session                          | both gone                                                                                                                           | -      |
| Coverage               | none                                                                            | src/tests/main.test.ts, through a Plugin mock that records what onload registers                                                    | reach  |

Everything else stays: the lazy controller and its comment, the settings migration, the settings tab, both registration methods.

## Testing It (D6.5)

`src/testUtils/__mocks__/obsidian/plugin.ts` holds `export class Plugin {}` today, enough for main.ts to compile under Vitest and no more. It becomes a recording stand-in, as the mock's Notice already is with NOTICES.

```typescript
// src/testUtils/__mocks__/obsidian/plugin.ts, changed
// What a test reads back, since a plugin's registrations have no other handle.
export class Plugin {
  constructor(app: App, manifest: PluginManifest)
  readonly app: App
  readonly manifest: PluginManifest

  // Obsidian's API, each recording its argument below.
  registerView(type: string, viewCreator: (leaf: WorkspaceLeaf) => View): void
  addRibbonIcon(icon: string, title: string, callback: () => unknown): HTMLElement
  addCommand(command: Command): Command
  addSettingTab(settingTab: PluginSettingTab): void
  registerEvent(eventRef: EventRef): void
  registerDomEvent(el: Document, type: string, callback: () => unknown): void
  loadData(): Promise<unknown>
  saveData(data: unknown): Promise<void>

  // Read by tests.
  readonly viewCreators: Map<string, (leaf: WorkspaceLeaf) => View>
  readonly ribbonCallbacks: (() => unknown)[]
  readonly commands: Command[]
  readonly settingTabs: PluginSettingTab[]
  readonly registeredEvents: EventRef[]
  storedData: unknown
}
```

registerDomEvent adds the listener to the element, as Obsidian does, so a test fires visibilitychange on the document. Types the mock lacks today, such as Command, View and EventRef, are declared as the mock's other files declare theirs, narrowly.

FakeSessionWorkspace gains `on(name, callback): EventRef`, recording the callback so a test can fire file-open. It already carries a fallow-ignore-file comment for unused class members, so production calling `on` through the Obsidian type needs nothing more.

The test sets the `activeDocument` global to happy-dom's document with vi.stubGlobal, since Obsidian supplies it at runtime and the test runner does not. happy-dom 21's document.hidden always reads false, so the hidden case spies on it: `vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)`, checked in a scratch test on 2026-12-15.

The settings tab's builder reaches ObsidianCommandRegistry, which reads app.commands. The test's app is a literal joining FakeVault's vault, FakeSessionWorkspace's workspace and FakeCommandRegistry's commands, as session-controller.test.ts joins a workspace and an adapter today.

## What The Test Reaches

Every function in main.ts runs in at least one test, which is what the coverage gate's untested-function rule needs:

- the view creator and the view's props read, by calling the recorded creator and opening the view
- the ribbon callback and the command callback, each opening the session leaf
- the settings tab's builder, by calling it from the recorded tab
- the settings migration's load and save arrows, through a vault holding only the legacy settings file
- updateSettings
- sessionController's both branches, by building two sessions and counting file-open registrations
- onObsidianBackgrounded's handler on both branches of `doc.hidden`, and the function it returns

The outlines are in [unit-tests/3-main-and-gate.md](unit-tests/3-main-and-gate.md), under TytoPlugin.
