---
created: 2026-12-18
updated: 2026-12-18
---

# The Settings Link, And Reading Search Live

Two changes carry the setting between Obsidian and the engine: a link that opens it, and the engine reading it on every step so toggling it needs no Reset (D3).

## The obsidian://tyto-settings Link

TytoPlugin.onload (Plugin) registers a protocol handler for the action tyto-settings. Obsidian calls it for obsidian://tyto-settings, and it opens the settings window on Tyto's tab. Plugin.registerObsidianProtocolHandler (Obsidian) is in Obsidian's typings; App.setting is not, so SettingsTabOpener (Settings, new) types the two calls it makes and does nothing where they are absent.

### SettingsTabOpener

src/settings/views/obsidian/settings-tab-opener.ts, beside TytoSettingsTab, since it is Obsidian-bound settings UI. A class of statics, as the repo's other stateless helpers are.

```typescript
import { App } from 'obsidian'

// The action of obsidian://tyto-settings, the link the search-off reply carries.
export const SETTINGS_TAB_ACTION = 'tyto-settings'

export class SettingsTabOpener {
  // Opens Obsidian's settings on the tab of the plugin with this id. Does nothing
  // where app.setting or either call is missing.
  static open(app: App, pluginId: string): void {}
}
```

- The private type it casts App to holds `setting?: { open(): void; openTabById(id: string): void }`. Calls outside Obsidian's typings earn one comment saying so, per the code-generation skill's why-comment rule.
- SettingsTabOpener.open calls app.setting.open first, to show the settings window, then app.setting.openTabById to select Tyto's tab in it. [8-decisions.md](8-decisions.md) records this order as an assumption.
- Exported from src/settings/views/obsidian/index.ts and src/settings/views/index.ts, beside TytoSettingsTab, so main.ts imports it the way it imports the tab.

### TytoPlugin

```typescript
// src/main.ts
export default class TytoPlugin extends Plugin {
  async onload(): Promise<void> {} // gains, after addSettingTab:
  //   this.registerObsidianProtocolHandler(SETTINGS_TAB_ACTION, () =>
  //     SettingsTabOpener.open(this.app, this.manifest.id))
}
```

The handler ignores its ObsidianProtocolData (Obsidian): the link carries no parameters. Registering through the plugin means Obsidian removes the handler when the plugin unloads.

### The Plugin Mock

`src/testUtils/__mocks__/obsidian/plugin.ts` records the registration, as it records views and commands:

```typescript
export interface PluginManifest {
  id?: string // new
  dir?: string
  version: string
}

export class Plugin {
  readonly protocolHandlers = new Map<string, (params: Record<string, string>) => unknown>() // new
  registerObsidianProtocolHandler(
    action: string,
    handlerFn: (params: Record<string, string>) => unknown,
  ): void {} // new
}
```

The new field goes at the end of the field list, and the new method at the end of the class. MANIFEST in src/tests/main.test.ts:13 gains id: 'tyto'.

## Reading Search Live

Today HarnessToolsFactory.buildHarnessTools (Wiring) passes `this.scope.settings.searchEnabled` to HarnessToolsService (Engine) as a boolean when a session's engine is built, and EngineFactory (Wiring) copies that boolean into TurnOpener (Engine). Both become a read, as SearchToolsService (Engine) already takes skillsPathFn. Each step's prompt and tool list, and each tool call's gate, then read the setting the user last saved.

```typescript
// src/engine/tools/harness-tools-service.ts
export class HarnessToolsService {
  constructor(
    commandRunner,
    noteReader,
    commandCatalogue,
    private searchEnabledFn: () => boolean, // was searchEnabled: boolean, same position
    searchToolsService,
    dateToolService,
    targetNoteWriter,
  ) {}
  hasSearchEnabled(): boolean {} // now returns searchEnabledFn()
  buildCapabilities(skills: readonly Skill[]): ModelCapabilities {} // reads hasSearchEnabled()
  execute(call: ToolCall, turn: TurnState): Promise<HarnessToolOutcome> {} // its search gate reads hasSearchEnabled()
}

// src/engine/turn/turn-opener.ts
export class TurnOpener {
  constructor(
    targetNoteResolver,
    skillRepository,
    dailyNoteFormatReader,
    private searchEnabledFn: () => boolean, // was searchEnabled: boolean, same position
  ) {}
}
```

Construction sites:

- src/wiring/harness-tools-factory.ts:38 passes `() => this.scope.settings.searchEnabled`.
- src/wiring/engine-factory.ts:88 passes `() => harnessToolsService.hasSearchEnabled()`.
- src/testUtils/engine/harness-builder.ts:57 keeps its searchEnabled boolean option and passes `() => parts.searchEnabled`, so no tool test changes.
- src/engine/turn/tests/turn-opener.test.ts:39 passes `() => searchEnabled`.
- src/testUtils/engine/engine-builders.ts:140, in aTurnOpener, passes `() => parts.harnessToolsService.hasSearchEnabled()`.

ModelCapabilities (Model) keeps its boolean: it is built per step by HarnessToolsService.buildCapabilities, so it already holds that step's value. AnswerFromSearchTool.answer (Engine) calls HarnessToolsService.hasSearchEnabled, so it reads live with no change.

### A Toggle During A Running Turn

The step after the toggle is built with the new value, and the tool gate reads the same live value, so no search tool runs once search is off. The offered tool list can then change part way through a turn. ToolCatalogue.offer's comment (src/engine/tools/schemas/tool-catalogue.ts:31-32) says the set is fixed for a turn, so it gains a clause: "except where the user turns search on or off part way through".
