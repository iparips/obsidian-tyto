import { describe, expect, it } from 'vitest'
import { App } from 'obsidian'
import { HarnessToolsFactory } from '../harness-tools-factory'
import { PluginScope } from '../plugin-scope'
import { DEFAULT_SETTINGS, TytoSettings } from '../../settings'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { aToolCall } from '../../testUtils/builders'
import { aTurnState } from '../../testUtils/engine/engine-builders'

const SKILL_NOTE = 'Skills/tidy/SKILL.md'
const NOTE = 'Journal/day.md'

// Tools built with search set one way, then the settings turned the other way.
const toolsAfterSearchTurned = (searchEnabled: boolean) => {
  const vault = new FakeVault().withNote(NOTE, 'day')
  const app = { vault: vault.asVault(), metadataCache: vault.asMetadataCache() } as App
  let settings: TytoSettings = { ...DEFAULT_SETTINGS, searchEnabled: !searchEnabled }
  const tools = new HarnessToolsFactory(
    new PluginScope(app, () => settings),
    () => new Date(),
  ).buildHarnessTools()
  settings = { ...settings, searchEnabled }
  return tools
}

describe('HarnessToolsFactory', () => {
  describe('buildHarnessTools', () => {
    describe('when the settings turn search on after the tools are built', () => {
      it('builds capabilities with search on', () => {
        const tools = toolsAfterSearchTurned(true)

        expect(tools.buildCapabilities([]).searchEnabled).toBe(true)
      })

      it('runs a glob_notes call rather than refusing it', async () => {
        const tools = toolsAfterSearchTurned(true)
        const turn = aTurnState()

        await tools.execute(aToolCall('glob_notes', { pattern: '**/*.md' }), turn)

        expect(turn.pathsFoundBySearch.includes(NOTE)).toBe(true)
      })
    })

    describe('when the settings turn search off after the tools are built', () => {
      it('builds capabilities with search off', () => {
        const tools = toolsAfterSearchTurned(false)

        expect(tools.buildCapabilities([]).searchEnabled).toBe(false)
      })

      it('refuses a glob_notes call, saying search is turned off', async () => {
        const tools = toolsAfterSearchTurned(false)

        const outcome = await tools.execute(
          aToolCall('glob_notes', { pattern: '**/*.md' }),
          aTurnState(),
        )

        expect(outcome).toMatchObject({ result: 'searching the vault is turned off in settings' })
      })
    })

    describe('when the settings change the skills folder after the factory is built', () => {
      it('leaves notes under the folder the settings name at search time out of the paths found by search', async () => {
        const vault = new FakeVault().withNote(SKILL_NOTE, 'skill').withNote(NOTE, 'day')
        const app = { vault: vault.asVault(), metadataCache: vault.asMetadataCache() } as App
        let settings: TytoSettings = {
          ...DEFAULT_SETTINGS,
          searchEnabled: true,
          skillsPath: 'Elsewhere',
        }
        const tools = new HarnessToolsFactory(
          new PluginScope(app, () => settings),
          () => new Date(),
        ).buildHarnessTools()
        settings = { ...settings, skillsPath: 'Skills' }
        const turn = aTurnState()

        await tools.execute(aToolCall('glob_notes', { pattern: '**/*.md' }), turn)

        expect([SKILL_NOTE, NOTE].filter((path) => turn.pathsFoundBySearch.includes(path))).toEqual(
          [NOTE],
        )
      })
    })
  })
})
