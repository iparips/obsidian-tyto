import { App, Command, WorkspaceLeaf } from './app'

export interface PluginManifest {
  id?: string
  dir?: string
  version: string
}

export type EventRef = Record<string, unknown>

// Records what a plugin registers, since a plugin's registrations have no
// other handle. A DOM listener is added for real, so a test can fire it.
export class Plugin {
  readonly viewCreators = new Map<string, (leaf: WorkspaceLeaf) => unknown>()
  readonly ribbonCallbacks: (() => unknown)[] = []
  readonly commands: Command[] = []
  readonly settingTabs: unknown[] = []
  readonly registeredEvents: EventRef[] = []
  storedData: unknown = null
  readonly protocolHandlers = new Map<string, (params: Record<string, string>) => unknown>()

  constructor(
    readonly app: App,
    readonly manifest: PluginManifest,
  ) {}

  registerView(type: string, viewCreatorFn: (leaf: WorkspaceLeaf) => unknown): void {
    this.viewCreators.set(type, viewCreatorFn)
  }

  addRibbonIcon(_icon: string, _title: string, callbackFn: () => unknown): HTMLElement {
    this.ribbonCallbacks.push(callbackFn)
    return document.createElement('div')
  }

  addCommand(command: Command): Command {
    this.commands.push(command)
    return command
  }

  addSettingTab(settingTab: unknown): void {
    this.settingTabs.push(settingTab)
  }

  registerEvent(eventRef: EventRef): void {
    this.registeredEvents.push(eventRef)
  }

  registerDomEvent(el: Document, type: string, callbackFn: () => unknown): void {
    el.addEventListener(type, callbackFn)
  }

  loadData(): Promise<unknown> {
    return Promise.resolve(this.storedData)
  }

  saveData(data: unknown): Promise<void> {
    this.storedData = data
    return Promise.resolve()
  }

  registerObsidianProtocolHandler(
    action: string,
    handlerFn: (params: Record<string, string>) => unknown,
  ): void {
    this.protocolHandlers.set(action, handlerFn)
  }
}
