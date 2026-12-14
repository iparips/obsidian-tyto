import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Outcomes } from '../../shared/models/outcome'
import { AgentsMdRepository } from '../../agents'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatProvider } from '../../model'
import { DailyNoteFormatReader } from '../../search'
import { HarnessToolsService } from '../tools/harness-tools-service'
import { aSession, aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { aSearchingHarness, noHarness } from '../../testUtils/engine/harness-builder'
import { SilentTurnProgressPublisher } from '../silent-turn-progress-publisher'

const SETTINGS = ['.obsidian/core-plugins.json', '.obsidian/daily-notes.json']
const DAY = 'Daily/2026-11-18.md'
// An ISO format dates notes without reading the clock, so the turn's today does not matter.
const aSpanGrep = () =>
  aToolCall('grep_notes', { pattern: 'hard', from: '2026-11-01', to: '2026-11-30' })

describe('EditEngine dated search', () => {
  let complete: Mock<ChatProvider['complete']>
  let vault: FakeVault

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn().mockResolvedValue(Outcomes.success(aTextTurn('Done')))
    vault = new FakeVault().withDailyNotesFormat('YYYY-MM-DD').withNote(DAY, 'a hard day')
  })

  // The turn's first call sends the span grep; every later one replies.
  const grepNext = () => complete.mockResolvedValueOnce(Outcomes.success(aToolTurn(aSpanGrep())))

  // The first line of each grep result, read off the history the last model call was sent.
  const spanResults = () =>
    complete.mock.calls[complete.mock.calls.length - 1][0]
      .filter((message: ChatMessage) => message.isToolResult())
      .map((message: ChatMessage) => message.content.split('\n')[0])

  const engineOver = (harness: HarnessToolsService, reader?: DailyNoteFormatReader) =>
    anEngine(
      { complete },
      {
        sessions: aSession(),
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        harnessToolsService: harness,
        vault,
        progress: new SilentTurnProgressPublisher(),
        dailyNoteFormatReader: reader,
      },
    )

  describe('when a turn opens', () => {
    it('reads the settings once per turn with search on', async () => {
      const engine = engineOver(
        aSearchingHarness(vault),
        new DailyNoteFormatReader(vault.asVault()),
      )

      await engine.processUtterance('hello')
      await engine.processUtterance('again')

      expect(vault.configReads).toEqual([...SETTINGS, ...SETTINGS])
    })

    it('gives the turn the vault format', async () => {
      grepNext()
      const engine = engineOver(
        aSearchingHarness(vault),
        new DailyNoteFormatReader(vault.asVault()),
      )

      await engine.processUtterance('what was hard this month')

      expect(spanResults()).toEqual(['searched the 1 daily note dated 2026-11-01 to 2026-11-30'])
    })

    it('reads the settings again for the next turn, so an edit reaches it', async () => {
      const engine = engineOver(
        aSearchingHarness(vault),
        new DailyNoteFormatReader(vault.asVault()),
      )

      grepNext()
      await engine.processUtterance('what was hard this month')
      vault.withConfigFile('core-plugins.json', '{"daily-notes":false}')
      grepNext()
      await engine.processUtterance('and again')

      expect(spanResults().map((line) => line.slice(0, 30))).toEqual([
        'searched the 1 daily note date',
        'This vault dates no notes, bec',
      ])
    })

    it('gives the turn no format when there is no reader', async () => {
      grepNext()
      const engine = engineOver(aSearchingHarness(vault))

      await engine.processUtterance('what was hard this month')

      expect(spanResults()[0]).toContain('This vault dates no notes')
    })

    it('reads no settings file with search off', async () => {
      const engine = engineOver(noHarness(), new DailyNoteFormatReader(vault.asVault()))

      await engine.processUtterance('hello')

      expect(vault.configReads).toEqual([])
    })
  })
})
