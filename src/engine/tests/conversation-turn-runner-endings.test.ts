import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { EditEngine } from '../edit-engine'
import { Outcome, Outcomes } from '../../shared/models/outcome'
import { AgentsMdRepository } from '../../agents'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { ChatProvider, TurnEndingKind } from '../../model'
import { ChatTurn } from '../../model/providers/models/chat-turn'
import { ChatMessage } from '../../model/providers/models/chat-message'
import { aSession, aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeTranscriptWriter } from '../../testUtils/transcript-writing/fake-transcript-writer'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { aSearchingHarness } from '../../testUtils/engine/harness-builder'
import { SilentTurnProgressPublisher } from '../silent-turn-progress-publisher'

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

  describe('when the model answers in text', () => {
    it('records the ending as replied', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Nothing to do')))

      await engine.processUtterance('hello')

      expect(endings()).toEqual([TurnEndingKind.Replied])
    })

    // The reply closes this turn, so the next turn's request opens after it:
    // counted into that request, it was dropped from the transcript entirely.
    it('starts the next turn after the reply, so the reply stays with its own turn', async () => {
      complete
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('I need the todo skill')))
        .mockResolvedValue(Outcomes.success(aTextTurn('Done')))

      await engine.processUtterance('archive the done items')
      await engine.processUtterance('go ahead')

      const [firstEnding] = transcript.endings
      expect(sessions.chatHistory()[firstEnding.historyLength].content).toBe('go ahead')
    })
  })

  // A reply with neither words nor tool calls cannot be sent back: the provider
  // rejects it, so storing one would fail every later turn of the session
  // rather than only the turn that produced it.
  describe('when the model replies with nothing at all', () => {
    beforeEach(() => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('')))
    })

    it('records the ending as failed rather than as a reply', async () => {
      await engine.processUtterance('hello')

      expect(endings()).toEqual([TurnEndingKind.Failed])
    })

    it('leaves the empty reply out of the history, so the next turn still sends', async () => {
      await engine.processUtterance('hello')

      expect(sessions.chatHistory().map((message) => message.content)).toEqual(['hello'])
    })
  })

  describe('when the provider fails', () => {
    it('records the ending as failed', async () => {
      complete.mockResolvedValue(Outcomes.failure('chat', 'the provider is down'))

      await engine.processUtterance('rename it')

      expect(endings()).toEqual([TurnEndingKind.Failed])
    })
  })

  describe('when the turn runs out of steps', () => {
    it('records the ending as exhausted rather than as the chat failure it returns', async () => {
      complete.mockResolvedValue(Outcomes.success(aToolTurn(anAppend())))

      await engine.processUtterance('rename it')

      expect(endings()).toEqual([TurnEndingKind.Exhausted])
    })

    it('holds the step the harness decided it at, the summary request after the budget', async () => {
      complete.mockResolvedValue(Outcomes.success(aToolTurn(anAppend())))

      await engine.processUtterance('rename it')

      expect(transcript.endings[0].callsBefore).toBe(21)
    })

    it('sets the ending on the turn the utterance opened, so a save keeps it', async () => {
      complete.mockResolvedValue(Outcomes.success(aToolTurn(anAppend())))

      await engine.processUtterance('rename it')

      expect(sessions.sessionHistory().turns.map((turn) => turn.ending)).toEqual([
        TurnEndingKind.Exhausted,
      ])
    })
  })

  // Twenty appends spend the default budget, so the twenty-first request is the summary.
  describe('when the turn runs out of steps and is asked for a summary', () => {
    const SUMMARY_REQUEST = 20
    const SUMMARY = 'Added five items to note.md. Raise Turn step budget to 30 to finish.'

    const spendsTheBudgetThenAnswers = (summaryAnswer: Outcome<ChatTurn>) =>
      complete.mockImplementation(async (_messages, _tools, _signal, _listener, toolChoice) =>
        toolChoice === 'none' ? summaryAnswer : Outcomes.success(aToolTurn(anAppend())),
      )

    const lastMessage = () => sessions.chatHistory().at(-1)

    describe('the summary request', () => {
      beforeEach(async () => {
        spendsTheBudgetThenAnswers(Outcomes.success(aTextTurn(SUMMARY)))
        await engine.processUtterance('rename it')
      })

      it('sends tool choice none, with the turn tools still listed', () => {
        const [, tools, , , toolChoice] = complete.mock.calls[SUMMARY_REQUEST]

        expect([tools, toolChoice]).toEqual([complete.mock.calls[0][1], 'none'])
      })

      it('sends tool choice auto on an ordinary turn step', () => {
        expect(complete.mock.calls[0][4]).toBe('auto')
      })

      it('sends the budget message with no calls left', () => {
        const budget = complete.mock.calls[SUMMARY_REQUEST][0].find((message: ChatMessage) =>
          message.content.startsWith('This turn has'),
        )

        expect(budget?.content.split('\n')[0]).toBe(
          'This turn has spent all of its 20 calls, so no tool can be called now.',
        )
      })

      it('charges nothing, so the spend recorded stays at the budget', () => {
        expect([transcript.charges.length, transcript.charges.at(-1)?.usedAfter]).toEqual([20, 20])
      })
    })

    describe('when the model replies with a summary', () => {
      let result: Awaited<ReturnType<EditEngine['processUtterance']>>

      beforeEach(async () => {
        spendsTheBudgetThenAnswers(Outcomes.success(aTextTurn(SUMMARY)))
        result = await engine.processUtterance('rename it')
      })

      it('records the ending as exhausted', () => {
        expect(endings()).toEqual([TurnEndingKind.Exhausted])
      })

      it('returns the summary as the closing summary', () => {
        expect(result.closingSummary).toBe(SUMMARY)
      })

      it('fails with the short line, ran out of steps after the budget', () => {
        expect(result.outcome).toEqual(
          Outcomes.failure('chat', 'Tyto ran out of steps for this turn after 20.'),
        )
      })

      it('appends the summary to the history as the turn last message', () => {
        expect(lastMessage()).toEqual(ChatMessage.model(SUMMARY))
      })
    })

    describe('when the summary request fails', () => {
      let result: Awaited<ReturnType<EditEngine['processUtterance']>>

      beforeEach(async () => {
        spendsTheBudgetThenAnswers(Outcomes.failure('chat', 'API responded 500: oops'))
        result = await engine.processUtterance('rename it')
      })

      it('records the ending as exhausted', () => {
        expect(endings()).toEqual([TurnEndingKind.Exhausted])
      })

      it('returns no closing summary', () => {
        expect(result.closingSummary).toBeNull()
      })

      it('fails with the line pointing at the steps list', () => {
        expect(result.outcome).toEqual(
          Outcomes.failure(
            'chat',
            'Tyto ran out of steps for this turn after 20. The steps list shows where they went.',
          ),
        )
      })

      it('appends nothing to the history', () => {
        expect(lastMessage()?.isToolResult()).toBe(true)
      })
    })

    describe.each([
      ['replies with tool calls despite tools off', Outcomes.success(aToolTurn(anAppend()))],
      [
        'writes a tool call out as text',
        Outcomes.success(aTextTurn('grep_notes{"pattern": "walk", "applicable_skills": []}')),
      ],
      ['replies with nothing', Outcomes.success(aTextTurn(''))],
    ])('when the model %s', (_context, summaryAnswer) => {
      it('returns no closing summary, and appends nothing', async () => {
        spendsTheBudgetThenAnswers(summaryAnswer)

        const result = await engine.processUtterance('rename it')

        expect([result.closingSummary, lastMessage()?.isToolResult()]).toEqual([null, true])
      })
    })

    describe('when the user cancels during the summary request', () => {
      beforeEach(async () => {
        complete.mockImplementation(async (_messages, _tools, _signal, _listener, toolChoice) => {
          if (toolChoice !== 'none') return Outcomes.success(aToolTurn(anAppend()))
          engine.cancelTurn()
          return Outcomes.cancelled('chat')
        })
        await engine.processUtterance('rename it')
      })

      it('records the ending as cancelled', () => {
        expect(endings()).toEqual([TurnEndingKind.Cancelled])
      })

      it('appends the cancelled note naming the notes written', () => {
        expect(lastMessage()).toEqual(
          ChatMessage.model('The user stopped this turn. Already changed: note.md.'),
        )
      })
    })

    describe('when the user cancelled before the summary request', () => {
      beforeEach(async () => {
        complete.mockImplementation(async () => {
          if (complete.mock.calls.length === SUMMARY_REQUEST) engine.cancelTurn()
          return Outcomes.success(aToolTurn(anAppend()))
        })
        await engine.processUtterance('rename it')
      })

      it('makes no summary request', () => {
        expect(complete).toHaveBeenCalledTimes(SUMMARY_REQUEST)
      })

      it('records the ending as cancelled', () => {
        expect(endings()).toEqual([TurnEndingKind.Cancelled])
      })
    })
  })

  describe('when the turn ends before running out', () => {
    it('makes no summary request', async () => {
      complete.mockResolvedValue(Outcomes.success(aTextTurn('Nothing to do')))

      await engine.processUtterance('hello')

      expect(complete.mock.calls.map((call) => call[4])).toEqual(['auto'])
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
