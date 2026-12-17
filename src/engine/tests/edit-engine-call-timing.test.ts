import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Outcome, Outcomes } from '../../shared/models/outcome'
import { AgentsMdRepository } from '../../agents'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { ChatProvider, ChatStreamListener, StreamChunkKind } from '../../model'
import { AnswerArrived, NoAnswerArrived } from '../../model/providers/models/stream-timing'
import { ChatTurn } from '../../model/providers/models/chat-turn'
import { TokenUsage } from '../../model/providers/models/token-usage'
import { aClock, aSession, aTextTurn, aToolCall, aToolTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { FakeTranscriptWriter } from '../../testUtils/transcript-writing/fake-transcript-writer'
import { WrittenCallEnd } from '../../testUtils/transcript-writing/written-call-end'
import { EditEngine } from '../edit-engine'
import { anEngine } from '../../testUtils/engine/engine-builders'
import { SilentTurnProgressPublisher } from '../silent-turn-progress-publisher'

// ModelService is built only inside TurnRunnerFactory, so its clock is driven
// through the engine and read back off the transcript.
describe('EditEngine call timing', () => {
  let complete: Mock<ChatProvider['complete']>
  let transcript: FakeTranscriptWriter

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn()
    transcript = new FakeTranscriptWriter()
  })

  const anEngineReading = (nowMsFn: () => number): EditEngine =>
    anEngine(
      { complete },
      {
        sessions: aSession(),
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        progress: new SilentTurnProgressPublisher(),
        transcript,
        nowMsFn,
      },
    )

  const providerCalls = () => transcript.callsEnded

  // A provider that tells the listener it is handed of each chunk, then returns the outcome.
  const streaming =
    (kinds: StreamChunkKind[], outcome: Outcome<ChatTurn>) =>
    (
      _messages: unknown,
      _tools: unknown,
      _signal?: AbortSignal,
      listener?: ChatStreamListener,
    ): Promise<Outcome<ChatTurn>> => {
      listener?.markRequestSent()
      kinds.forEach((kind) => listener?.markChunkArrived(kind))
      return Promise.resolve(outcome)
    }

  describe('when the user cancels the call mid-flight', () => {
    let engine: EditEngine

    beforeEach(() => {
      engine = anEngineReading(aClock(0, 5000))
      complete.mockImplementation(
        (_messages, _tools, signal) =>
          new Promise<Outcome<ChatTurn>>((resolveFn) =>
            signal?.addEventListener('abort', () => resolveFn(Outcomes.cancelled('chat'))),
          ),
      )
    })

    it('records how long the call ran before it was stopped', async () => {
      const run = engine.processUtterance('rename it')
      await vi.waitFor(() => expect(complete).toHaveBeenCalled())

      engine.cancelTurn()
      await run

      expect(providerCalls()).toEqual([new WrittenCallEnd(5000, null)])
    })

    it('still ends the turn cancelled', async () => {
      const run = engine.processUtterance('rename it')
      await vi.waitFor(() => expect(complete).toHaveBeenCalled())

      engine.cancelTurn()

      expect((await run).outcome).toEqual(Outcomes.cancelled('chat', []))
    })
  })

  describe('when the reply carries usage', () => {
    it('records the duration and the usage on the step', async () => {
      const reply = aTextTurn('Done.').withUsage(new TokenUsage(5200, 140))
      complete.mockResolvedValue(Outcomes.success(reply))

      await anEngineReading(aClock(1000, 4400)).processUtterance('hello')

      expect(providerCalls()).toEqual([new WrittenCallEnd(3400, new TokenUsage(5200, 140))])
    })
  })

  describe('when the provider call fails', () => {
    beforeEach(() => {
      complete.mockResolvedValue(Outcomes.failure('chat', 'API responded 500: boom'))
    })

    it('records how long it ran, with null usage', async () => {
      await anEngineReading(aClock(0, 12000)).processUtterance('hello')

      expect(providerCalls()).toEqual([new WrittenCallEnd(12000, null)])
    })

    it('still ends the turn failed', async () => {
      const result = await anEngineReading(aClock(0, 12000)).processUtterance('hello')

      expect(result.outcome.hasFailed()).toBe(true)
    })
  })

  describe('when the turn runs two steps', () => {
    it('records each step its own duration', async () => {
      complete
        .mockResolvedValueOnce(
          Outcomes.success(
            aToolTurn(
              aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('Done.')))

      await anEngineReading(aClock(0, 1000, 1500, 3500)).processUtterance('rename it')

      expect(providerCalls()).toEqual([
        new WrittenCallEnd(1000, null),
        new WrittenCallEnd(2000, null),
      ])
    })
  })

  // The second call is never made, so nothing is timed for it.
  describe('when the turn is cancelled between steps', () => {
    it('times only the call that was made', async () => {
      const clock = vi.fn(aClock(0, 1000))
      const engine = anEngineReading(clock)
      complete.mockImplementationOnce(() => {
        engine.cancelTurn()
        return Promise.resolve(
          Outcomes.success(aToolTurn(aToolCall('replace_text', { anchor_text: '# Budget' }))),
        )
      })

      await engine.processUtterance('rename it')

      expect(clock).toHaveBeenCalledTimes(2)
      expect(providerCalls()).toEqual([new WrittenCallEnd(1000, null)])
    })
  })

  describe('when the reply streams', () => {
    // Clock readings in call order: start, request sent, each chunk, end.
    it('records when the first token, first answer and last chunk arrived beside the duration and usage', async () => {
      const reply = aToolTurn(aToolCall('grep_notes', { pattern: 'Jon' })).withUsage(
        new TokenUsage(5200, 440),
      )
      complete
        .mockImplementationOnce(streaming(['other', 'answer', 'other'], Outcomes.success(reply)))
        .mockResolvedValue(Outcomes.success(aTextTurn('Done.')))

      await anEngineReading(aClock(0, 0, 400, 1200, 3400, 3400)).processUtterance('find jon')

      expect(providerCalls()[0]).toEqual(
        new WrittenCallEnd(3400, new TokenUsage(5200, 440), new AnswerArrived(400, 1200, 3400)),
      )
    })

    it('records NoAnswerArrived when the provider fails after thinking chunks only', async () => {
      complete.mockImplementation(
        streaming(['other', 'other'], Outcomes.failure('chat', 'request failed: reset')),
      )

      await anEngineReading(aClock(0, 0, 500, 900, 1000)).processUtterance('hello')

      expect(providerCalls()).toEqual([
        new WrittenCallEnd(1000, null, new NoAnswerArrived(500, 900)),
      ])
    })

    it('records each step its own timing, so the stopwatch is per call', async () => {
      complete
        .mockImplementationOnce(
          streaming(
            ['answer'],
            Outcomes.success(
              aToolTurn(
                aToolCall('replace_text', { anchor_text: '# Budget', replacement: '# Costs' }),
              ),
            ),
          ),
        )
        .mockResolvedValueOnce(Outcomes.success(aTextTurn('Done.')))

      await anEngineReading(aClock(0, 0, 400, 1000, 1500, 3500)).processUtterance('rename it')

      expect(providerCalls()).toEqual([
        new WrittenCallEnd(1000, null, new AnswerArrived(400, 400, 400)),
        new WrittenCallEnd(2000, null),
      ])
    })
  })

  describe('when the user cancels after the first answer chunk', () => {
    it('keeps the first answer it reached, with null usage', async () => {
      const engine = anEngineReading(aClock(0, 0, 2000, 5000))
      complete.mockImplementation(
        (_messages, _tools, signal, listener) =>
          new Promise<Outcome<ChatTurn>>((resolveFn) => {
            listener?.markRequestSent()
            listener?.markChunkArrived('answer')
            signal?.addEventListener('abort', () => resolveFn(Outcomes.cancelled('chat')))
          }),
      )
      const run = engine.processUtterance('rename it')
      await vi.waitFor(() => expect(complete).toHaveBeenCalled())

      engine.cancelTurn()
      await run

      expect(providerCalls()).toEqual([
        new WrittenCallEnd(5000, null, new AnswerArrived(2000, 2000, 2000)),
      ])
    })
  })
})
