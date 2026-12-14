import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { EditEngine } from '../../edit-engine'
import { Outcome, Outcomes } from '../../../shared/models/outcome'
import { AgentsMdRepository } from '../../../agents'
import { FakeVault } from '../../../testUtils/obsidian/fake-vault'
import { ChatProvider, TurnEndingKind } from '../../../model'
import { ChatTurn } from '../../../model/providers/models/chat-turn'
import { aSession, aTextTurn, aToolCall, aToolTurn } from '../../../testUtils/builders'
import { FakeEditor } from '../../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../../testUtils/fake-note-locator'
import { FakeTranscriptWriter } from '../../../testUtils/transcript-writing/fake-transcript-writer'
import { anEngine } from '../../../testUtils/engine/engine-builders'
import { aSearchingHarness } from '../../../testUtils/engine/harness-builder'
import { SilentTurnProgressPublisher } from '../../silent-turn-progress-publisher'

// TurnOutcomes builds exhausted and stuck as the same chat failure, and an
// exhausted turn's summary rides beside it. Only the runner knows which it was, and a
// transcript that could not tell them apart would be read as the wrong failure.
describe('ConversationTurnRunner endings', () => {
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
        // Search on, since answer_from_search is refused without it and the ending it
        // now records is what these read.
        harnessToolsService: aSearchingHarness(vault),
        vault,
        progress: new SilentTurnProgressPublisher(),
        transcript,
      },
    )
  })

  const endings = () => transcript.endings.map((ending) => ending.kind)

  // An append rather than a replace: an anchor found once is not found again,
  // and the turn would end stuck before it ran out of steps.
  const anAppend = () => aToolCall('insert_at', { location: 'note_end', content: '\n- item' })

  const anUnchosenOpen = () => aToolCall('open_note', { path: 'elsewhere.md' })

  describe('when the turn ends before running out', () => {
    it('makes no summary request', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Nothing to do')))

      await engine.processUtterance('hello')

      expect(complete.mock.calls.map((call) => call[1].choice)).toEqual(['auto'])
    })
  })

  describe('when the model is refused the same thing twice', () => {
    it('records the ending as stuck, which the returned outcome cannot say', async () => {
      complete.mockResolvedValue(Outcomes.success(aToolTurn(anUnchosenOpen())))

      await engine.processUtterance('open it')

      expect(endings()).toEqual([TurnEndingKind.Stuck])
    })
  })

  describe('when the model sends a lookup it already sent this turn', () => {
    const aGrep = () => aToolCall('grep_notes', { pattern: 'highlight' })

    const resultOf = (callId: string) =>
      sessions.chatHistory().find((message) => message.toolCallId === callId)?.content

    const messageAnswering = (callId: string) =>
      sessions.chatHistory().find((message) => message.toolCallId === callId)

    it('refuses the repeat, telling the model to read the result it has', async () => {
      const repeat = aGrep()
      complete
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(aGrep())))
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(repeat)))
        .mockResolvedValue(Outcomes.success(aTextTurn('Nothing found')))

      await engine.processUtterance('what were my highlights')

      expect(resultOf(repeat.id)).toContain('You sent this call already this turn')
    })

    it('marks the repeat a refusal and leaves the first lookup unmarked', async () => {
      const first = aGrep()
      const repeat = aGrep()
      complete
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(first)))
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(repeat)))
        .mockResolvedValue(Outcomes.success(aTextTurn('Nothing found')))

      await engine.processUtterance('what were my highlights')

      expect([first, repeat].map((call) => messageAnswering(call.id)?.isRefusal())).toEqual([
        false,
        true,
      ])
    })

    it('ends the turn stuck when the model repeats it twice in a row', async () => {
      complete.mockResolvedValue(Outcomes.success(aToolTurn(aGrep())))

      await engine.processUtterance('what were my highlights')

      expect(endings()).toEqual([TurnEndingKind.Stuck])
    })

    it('runs it again once an edit has come between', async () => {
      const afterEdit = aGrep()
      complete
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(aGrep())))
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(anAppend())))
        .mockResolvedValueOnce(Outcomes.success(aToolTurn(afterEdit)))
        .mockResolvedValue(Outcomes.success(aTextTurn('Done')))

      await engine.processUtterance('what were my highlights')

      expect(resultOf(afterEdit.id)).toContain('no notes contain highlight')
    })
  })

  describe('when the model answers from search', () => {
    const anAnswer = (answer = 'The roofing quote was 12k.') =>
      aToolCall('answer_from_search', { answer, sources: [] })

    it('records the ending as answered rather than as replied', async () => {
      complete.mockResolvedValue(Outcomes.success(aToolTurn(anAnswer())))

      await engine.processUtterance('what was the roofing quote')

      expect(endings()).toEqual([TurnEndingKind.Answered])
    })

    it('charges the answering batch its calls and no further step', async () => {
      complete.mockResolvedValue(Outcomes.success(aToolTurn(anAnswer())))

      await engine.processUtterance('what was the roofing quote')

      expect(complete).toHaveBeenCalledTimes(1)
    })

    it('returns the kind beside the outcome for every ending', async () => {
      complete.mockResolvedValue(Outcomes.success(aToolTurn(anAnswer())))

      const result = await engine.processUtterance('what was the roofing quote')

      expect(result.kind).toBe(TurnEndingKind.Answered)
      expect(result.outcome).toEqual(Outcomes.success('The roofing quote was 12k.'))
    })
  })

  // The refusals count once for the step and the answer is progress, so the answer stands.
  describe('when the model answers from search beside two identical refusals', () => {
    it('records the ending as answered', async () => {
      complete.mockResolvedValue(
        Outcomes.success(
          aToolTurn(
            aToolCall('answer_from_search', { answer: 'It was 12k.', sources: [] }),
            anUnchosenOpen(),
            anUnchosenOpen(),
          ),
        ),
      )

      await engine.processUtterance('what was the roofing quote')

      expect(endings()).toEqual([TurnEndingKind.Answered])
    })
  })

  describe('when the user cancels the turn', () => {
    it('records the ending as cancelled', async () => {
      complete.mockImplementation(
        (_messages, _tools, signal) =>
          new Promise<Outcome<ChatTurn>>((resolveFn) =>
            signal?.addEventListener('abort', () => resolveFn(Outcomes.cancelled('chat'))),
          ),
      )
      const run = engine.processUtterance('rename it')
      await vi.waitFor(() => expect(complete).toHaveBeenCalled())

      engine.cancelTurn()
      await run

      expect(endings()).toEqual([TurnEndingKind.Cancelled])
    })
  })
})
