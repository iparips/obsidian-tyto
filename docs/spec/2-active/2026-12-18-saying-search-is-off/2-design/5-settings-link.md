---
created: 2026-12-18
updated: 2026-12-18
---

# The obsidian://tyto-settings Link

TytoPlugin.onload (Plugin) registers a protocol handler for the action tyto-settings. Obsidian calls it for obsidian://tyto-settings, and it opens the settings window on Tyto's tab. registerObsidianProtocolHandler (Obsidian) is in Obsidian's typings; app.setting is not, so SettingsTabOpener (Settings, new) types the two calls it makes and does nothing where they are absent.

## SettingsTabOpener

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
- open runs first, to show the settings window, then openTabById selects Tyto's tab in it. [8-decisions.md](8-decisions.md) records this order as an assumption.
- Exported from src/settings/views/obsidian/index.ts and src/settings/views/index.ts, beside TytoSettingsTab, so main.ts imports it the way it imports the tab.

## TytoPlugin

```typescript
// src/main.ts
export default class TytoPlugin extends Plugin {
  async onload(): Promise<void> {} // gains, after addSettingTab:
  //   this.registerObsidianProtocolHandler(SETTINGS_TAB_ACTION, () =>
  //     SettingsTabOpener.open(this.app, this.manifest.id))
}
```

The handler ignores its ObsidianProtocolData (Obsidian): the link carries no parameters. Registering through the plugin means Obsidian removes the handler when the plugin unloads.

## The Plugin Mock

src/testUtils/__mocks__/obsidian/plugin.ts records the registration, as it records views and commands:

```typescript
export interface PluginManifest {
  id?: string // new
  dir?: string
  version: string
}

export class Plugin {
  readonly protocolHandlers = new Map<string, (params: Record<string, string>) => unknown>() // new
  registerObsidianProtocolHandler(action: string, handlerFn: (params: Record<string, string>) => unknown): void {} // new
}
```

The new field goes at the end of the field list, and the new method at the end of the class. MANIFEST in src/tests/main.test.ts:13 gains id: 'tyto'.
