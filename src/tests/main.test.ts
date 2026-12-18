import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { within } from '@testing-library/preact'
import { App, PluginManifest, SettingDefinitionGroup, SettingDefinitionRender } from 'obsidian'
import TytoPlugin from '../main'
import { DEFAULT_SETTINGS } from '../settings'
import { SETTINGS_TAB_ACTION, SettingsTabOpener, TytoSettingsTab } from '../settings/views'
import { SessionView, VIEW_TYPE_SESSION } from '../session/views'
import { Plugin as RecordingPlugin, Setting } from '../testUtils/__mocks__/obsidian'
import { FakeVault } from '../testUtils/obsidian/fake-vault'
import { FakeSessionWorkspace } from '../testUtils/obsidian/fake-session-workspace'
import { FakeCommandRegistry } from '../testUtils/fake-command-registry'
import { systemPromptText } from '../testUtils/model/system-prompt-texts'

const MANIFEST = { id: 'tyto', dir: 'plugins/tyto', version: '1.0.0' } as PluginManifest

describe('TytoPlugin', () => {
  let vault: FakeVault
  let workspace: FakeSessionWorkspace

  beforeEach(() => {
    vi.stubGlobal('activeDocument', document)
    vault = new FakeVault()
    workspace = new FakeSessionWorkspace()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  // The plugin as Obsidian loads it, and what it registered as the mock recorded it.
  const loadPlugin = async (storedData: unknown = null) => {
    const app = {
      vault,
      workspace,
      commands: new FakeCommandRegistry().asApp().commands,
    } as unknown as App
    const plugin = new TytoPlugin(app, MANIFEST)
    const recorded = plugin as unknown as RecordingPlugin
    recorded.storedData = storedData
    await plugin.onload()
    return { plugin, recorded }
  }

  // A session view as Obsidian builds one from the registered creator, opened.
  const openView = async (recorded: RecordingPlugin): Promise<SessionView> => {
    const view = recorded.viewCreators.get(VIEW_TYPE_SESSION)?.({}) as SessionView
    await view.onOpen()
    return view
  }

  describe('onload', () => {
    describe('when nothing is saved and a legacy settings file exists', () => {
      it('adopts the legacy settings and saves them', async () => {
        vault.withConfigFile('plugins/obsidian-owl/data.json', '{"mistralApiKey":"legacy-key"}')

        const { recorded } = await loadPlugin()

        expect(recorded.storedData).toEqual({ ...DEFAULT_SETTINGS, mistralApiKey: 'legacy-key' })
      })
    })

    describe('when Obsidian opens the session view', () => {
      it('binds the view to the props the session store answers with', async () => {
        const { recorded } = await loadPlugin()

        const view = await openView(recorded)

        expect(view.hasSession()).toBe(true)
      })
    })

    describe('when the user clicks the ribbon icon', () => {
      it('reveals the session leaf', async () => {
        workspace.withRightLeaf(new SessionView({} as never))
        const { recorded } = await loadPlugin()

        await recorded.ribbonCallbacks[0]()

        await vi.waitFor(() => expect(workspace.revealed).toHaveLength(1))
      })
    })

    describe('when the user runs the start-session command', () => {
      it('reveals the session leaf', async () => {
        workspace.withRightLeaf(new SessionView({} as never))
        const { recorded } = await loadPlugin()

        await recorded.commands[0].callback?.()

        await vi.waitFor(() => expect(workspace.revealed).toHaveLength(1))
      })
    })

    describe('when the settings tab renders', () => {
      it("builds its inputs from the plugin's current settings", async () => {
        const { recorded } = await loadPlugin({ commandAllowList: ['daily-notes'] })
        const tab = recorded.settingTabs[0] as TytoSettingsTab
        const commands = tab.getSettingDefinitions()[2] as SettingDefinitionGroup
        const setting = new Setting(document.createElement('div'))

        ;(commands.items?.[0] as SettingDefinitionRender).render(setting as never, {} as never)

        expect(
          within(setting.settingEl).getByLabelText<HTMLTextAreaElement>('Allowed commands').value,
        ).toBe('daily-notes')
      })
    })

    describe('when Obsidian follows obsidian://tyto-settings', () => {
      it('registers a handler for tyto-settings', async () => {
        const { recorded } = await loadPlugin()

        expect([...recorded.protocolHandlers.keys()]).toEqual([SETTINGS_TAB_ACTION])
      })

      it('opens the settings on the tab named by the manifest id', async () => {
        const open = vi.spyOn(SettingsTabOpener, 'open').mockReturnValue()
        const { plugin, recorded } = await loadPlugin()

        recorded.protocolHandlers.get(SETTINGS_TAB_ACTION)?.({})

        expect(open).toHaveBeenCalledExactlyOnceWith(plugin.app, 'tyto')
      })

      it('registers the action the search-off prompt links to', () => {
        expect(systemPromptText()).toContain(`(obsidian://${SETTINGS_TAB_ACTION})`)
      })
    })
  })

  describe('updateSettings', () => {
    it('merges the update into the settings and saves the result', async () => {
      const { plugin, recorded } = await loadPlugin()

      await plugin.updateSettings({ editModel: 'mistral-large-latest' })

      expect(recorded.storedData).toEqual({
        ...DEFAULT_SETTINGS,
        editModel: 'mistral-large-latest',
      })
    })
  })

  describe('sessionController', () => {
    describe('when two sessions are opened', () => {
      it('registers one file-open listener, so the newest engine follows rather than a second', async () => {
        const { recorded } = await loadPlugin()

        await openView(recorded)
        await openView(recorded)

        expect(workspace.listenersOf('file-open')).toHaveLength(1)
      })
    })
  })

  describe('onObsidianBackgrounded', () => {
    // The props the ribbon's session was bound with, whose onObsidianBackgrounded
    // the panel calls.
    const aStartedSession = async () => {
      const view = new SessionView({} as never)
      const bindSession = vi.spyOn(view, 'bindSession')
      workspace.withRightLeaf(view)
      const { recorded } = await loadPlugin()
      await recorded.ribbonCallbacks[0]()
      await vi.waitFor(() => expect(bindSession).toHaveBeenCalled())
      return bindSession.mock.calls[0][0]
    }

    const setDocumentHidden = (hidden: boolean) => {
      vi.spyOn(document, 'hidden', 'get').mockReturnValue(hidden)
      document.dispatchEvent(new Event('visibilitychange'))
    }

    describe('when the document becomes hidden', () => {
      it('calls the listener', async () => {
        const listenerFn = vi.fn()
        ;(await aStartedSession()).onObsidianBackgrounded?.(listenerFn)

        setDocumentHidden(true)

        expect(listenerFn).toHaveBeenCalledOnce()
      })
    })

    describe('when the document becomes visible', () => {
      it('does not call the listener', async () => {
        const listenerFn = vi.fn()
        ;(await aStartedSession()).onObsidianBackgrounded?.(listenerFn)

        setDocumentHidden(false)

        expect(listenerFn).not.toHaveBeenCalled()
      })
    })

    describe('when the returned function has run', () => {
      it('no longer calls the listener when the document hides', async () => {
        const listenerFn = vi.fn()
        const removeFn = (await aStartedSession()).onObsidianBackgrounded?.(listenerFn)

        removeFn?.()
        setDocumentHidden(true)

        expect(listenerFn).not.toHaveBeenCalled()
      })
    })
  })
})
