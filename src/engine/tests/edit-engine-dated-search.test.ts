import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Outcomes } from '../../shared/models/outcome'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { AgentsMdRepository } from '../../agents/agents-md-repository'
import { FakeVault } from '../../testUtils/fake-vault'
import { ChatProvider } from '../../model/providers/types'
import { DailyNoteFormatReader } from '../../search/daily-notes/daily-note-format-reader'
import { HarnessToolsService } from '../tools/harness-tools-service'
import {
  aSearchingHarness,
  aSession,
  aTextTurn,
  anEngine,
  noHarness,
} from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'

const SETTINGS = ['.obsidian/core-plugins.json', '.obsidian/daily-notes.json']

describe('EditEngine dated search', () => {
  let complete: Mock<ChatProvider['complete']>
  let vault: FakeVault

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn().mockResolvedValue(Outcomes.success(aTextTurn('Done')))
    vault = new FakeVault().withDailyNotesFormat('[Week-]WW/MM-DD-ddd')
  })

  const engineOver = (harness: HarnessToolsService, reader?: DailyNoteFormatReader) =>
    anEngine(
      { complete },
      {
        sessions: aSession(),
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        harnessToolsService: harness,
        vault,
        progress: TurnProgressPublisher.silent(),
        dailyNoteFormatReader: reader,
      },
    )

  describe('when a turn opens', () => {
    it('reads the settings once per turn with search on', async () => {
      const engine = engineOver(aSearchingHarness(vault), new DailyNoteFormatReader(vault.asVault()))

      await engine.processUtterance('hello')
      await engine.processUtterance('again')

      expect(vault.configReads).toEqual([...SETTINGS, ...SETTINGS])
    })

    it('reads no settings file with search off', async () => {
      const engine = engineOver(noHarness(), new DailyNoteFormatReader(vault.asVault()))

      await engine.processUtterance('hello')

      expect(vault.configReads).toEqual([])
    })
  })
})
