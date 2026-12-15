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

describe('HarnessToolsFactory', () => {
  describe('buildHarnessTools', () => {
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
