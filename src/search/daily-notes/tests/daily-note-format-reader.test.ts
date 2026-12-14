import { describe, expect, it } from 'vitest'
import { DailyNoteFormat } from '../daily-note-format'
import { DailyNoteFormatReader } from '../daily-note-format-reader'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'

const PLUGINS_ON = JSON.stringify({ 'daily-notes': true })

const read = (vault: FakeVault) => new DailyNoteFormatReader(vault.asVault()).read()

const vaultWithSettings = (settings: string) =>
  new FakeVault()
    .withConfigFile('core-plugins.json', PLUGINS_ON)
    .withConfigFile('daily-notes.json', settings)

describe('DailyNoteFormatReader', () => {
  describe('read', () => {
    it('answers the format the settings hold', async () => {
      const vault = new FakeVault().withDailyNotesFormat('[Week-]WW/MM-DD-ddd')

      expect(await read(vault)).toEqual(new DailyNoteFormat('[Week-]WW/MM-DD-ddd'))
    })

    it('answers null when core-plugins.json is missing', async () => {
      const vault = new FakeVault().withConfigFile('daily-notes.json', '{"format":"MM-DD"}')

      expect(await read(vault)).toBeNull()
    })

    it('answers null when core-plugins.json turns daily notes off', async () => {
      const vault = new FakeVault().withConfigFile('core-plugins.json', '{"daily-notes":false}')

      expect(await read(vault)).toBeNull()
    })

    it('answers the format when core-plugins.json lists daily notes, the older form', async () => {
      const vault = new FakeVault()
        .withConfigFile('core-plugins.json', '["file-explorer","daily-notes"]')
        .withConfigFile('daily-notes.json', '{"format":"MM-DD"}')

      expect(await read(vault)).toEqual(new DailyNoteFormat('MM-DD'))
    })

    it('answers the default when daily-notes.json is missing', async () => {
      const vault = new FakeVault().withConfigFile('core-plugins.json', PLUGINS_ON)

      expect(await read(vault)).toEqual(new DailyNoteFormat('YYYY-MM-DD'))
    })

    it('answers the default when daily-notes.json has no format key', async () => {
      expect(await read(vaultWithSettings('{"folder":"Daily"}'))).toEqual(
        new DailyNoteFormat('YYYY-MM-DD'),
      )
    })

    it('answers the default when the format key is empty', async () => {
      expect(await read(vaultWithSettings('{"format":""}'))).toEqual(
        new DailyNoteFormat('YYYY-MM-DD'),
      )
    })

    it('answers null when daily-notes.json is not JSON', async () => {
      expect(await read(vaultWithSettings('{format'))).toBeNull()
    })

    it('reads under the vault config folder', async () => {
      const vault = new FakeVault().withConfigDir('.config').withDailyNotesFormat('MM-DD')

      expect(await read(vault)).toEqual(new DailyNoteFormat('MM-DD'))
    })
  })
})
