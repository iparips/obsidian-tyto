import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { EditEngine } from '../edit-engine'
import { Outcomes } from '../../shared/models/outcome'
import { AgentsMdRepository } from '../../agents'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { ChatProvider } from '../../model'
import { aSession, aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeTranscriptWriter } from '../../testUtils/transcript-writing/fake-transcript-writer'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { aSearchingHarness } from '../../testUtils/engine/harness-builder'
import { SilentTurnProgressPublisher } from '../silent-turn-progress-publisher'

// The history a request sends is HistoryAbridger's projection of the stored
// one, which keeps every message; the transcript indexes the stored one.
describe('ModelService earlier turns', () => {
  let complete: Mock<ChatProvider['complete']>
  let transcript: FakeTranscriptWriter
  let engine: EditEngine
  let sessions: ReturnType<typeof aSession>

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn()
    transcript = new FakeTranscriptWriter()
    const vault = new FakeVault()
    sessions = aSession()
    engine = anEngine(
      { complete },
      {
        sessions,
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        harnessToolsService: aSearchingHarness(vault),
        vault,
        progress: new SilentTurnProgressPublisher(),
        transcript,
      },
    )
  })

  const aGrep = () => aToolCall('grep_notes', { pattern: 'highlight' })

  // A first turn whose second grep is refused as a repeat, then a second turn.
  const twoTurnsAfterARefusal = async () => {
    complete
      .mockResolvedValueOnce(Outcomes.success(aToolTurn(aGrep())))
      .mockResolvedValueOnce(Outcomes.success(aToolTurn(aGrep())))
      .mockResolvedValueOnce(Outcomes.success(aTextTurn('Nothing found')))
      .mockResolvedValue(Outcomes.success(aTextTurn('Done')))
    await engine.processUtterance('what were my highlights')
    await engine.processUtterance('thanks')
  }

  const sentInSecondTurn = (): ChatMessage[] => complete.mock.calls[3][0]
  const isRefusalText = (message: ChatMessage) =>
    message.content.includes('You sent this call already this turn')

  describe('when a second turn follows a turn with a refusal', () => {
    it('sends the first turn with its refusal cut to Refused.', async () => {
      await twoTurnsAfterARefusal()

      expect(sentInSecondTurn().filter((message) => message.isRefusal())).toEqual([
        ChatMessage.toolCallRefusal(expect.any(String), 'Refused.'),
      ])
    })

    it('stores the first turn whole', async () => {
      await twoTurnsAfterARefusal()

      expect(sessions.chatHistory().filter(isRefusalText)).toHaveLength(1)
    })

    it('indexes the transcript step by the stored history', async () => {
      await twoTurnsAfterARefusal()

      expect(transcript.calls[3].historyLength).toBe(sessions.chatHistory().length - 1)
    })

    it('records the earlier turns as sent on the step', async () => {
      await twoTurnsAfterARefusal()

      expect(transcript.calls[3].earlierTurnsSent?.map((m) => m.content)).toEqual([
        'what were my highlights',
        '',
        expect.any(String),
        '',
        'Refused.',
        'Nothing found',
      ])
    })
  })

  it('records no earlier turns for a first turn', async () => {
    complete.mockResolvedValue(Outcomes.success(aTextTurn('Done')))

    await engine.processUtterance('hello')

    expect(transcript.calls[0].earlierTurnsSent).toBeNull()
  })
})
