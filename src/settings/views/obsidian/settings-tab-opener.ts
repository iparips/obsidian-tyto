import { App } from 'obsidian'

// The action of obsidian://tyto-settings, the link the search-off reply carries.
export const SETTINGS_TAB_ACTION = 'tyto-settings'

// App.setting is outside Obsidian's public typings, so each call is checked before use.
type AppWithSetting = App & {
  setting?: { open?: () => void; openTabById?: (id: string) => void }
}

export class SettingsTabOpener {
  static open(app: App, pluginId: string): void {
    const setting = (app as AppWithSetting).setting
    if (!setting?.open || !setting.openTabById) return
    setting.open()
    setting.openTabById(pluginId)
  }
}
