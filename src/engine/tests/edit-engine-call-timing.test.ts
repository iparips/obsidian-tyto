import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Outcome, Outcomes } from '../../shared/models/outcome'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { AgentsMdRepository } from '../../agents/agents-md-repository'
import { FakeVault } from '../../testUtils/fake-vault'
import { ChatProvider } from '../../model/providers/types'
import { ChatTurn } from '../../model/providers/models/chat-turn'
import { TokenUsage } from '../../model/providers/models/token-usage'
import {
  aClock,
  aSession,
  aTextTurn,
  aToolCall,
  aToolTurn,
  anEngine,
} from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { TranscriptRepository } from '../../session/transcript/transcript-repository'
import { ProviderCall } from '../../session/transcript/models/transcript-record'
import { EditEngine } from '../edit-engine'

// ModelService is built only inside TurnRunnerFactory, so its clock is driven
// through the engine and read back off the transcript.
describe('EditEngine call timing', () => {
  let complete: Mock<ChatProvider['complete']>
  let transcript: TranscriptRepository

  beforeEach(() => {
    vi.clearAllMocks()
    complete = vi.fn()
    transcript = new TranscriptRepository()
  })

  const anEngineReading = (nowMsFn: () => number): EditEngine =>
    anEngine(
      { complete },
      {
        sessions: aSession(),
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        progress: TurnProgressPublisher.silent(),
        transcript,
        nowMsFn,
      },
    )

  const providerCalls = () => transcript.recordedSteps().map((step) => step.providerCall)

  describe('when the user cancels the call mid-flight', () => {
    let engine: EditEngine

    beforeEach(() => {
      engine = anEngineReading(aClock(0, 5000))
      complete.mockImplementation(
        (_messages, _tools, signal) =>
          new Promise<Outcome<ChatTurn>>((resolve) =>
            signal?.addEventListener('abort', () => resolve(Outcomes.cancelled('chat'))),
          ),
      )
    })

    it('records how long the call ran before it was stopped', async () => {
      const run = engine.processUtterance('rename it')
      await vi.waitFor(() => expect(complete).toHaveBeenCalled())

      engine.cancelTurn()
      await run

      expect(providerCalls()).toEqual([new ProviderCall(5000, null)])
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

      expect(providerCalls()).toEqual([new ProviderCall(3400, new TokenUsage(5200, 140))])
    })
  })

  describe('when the provider call fails', () => {
    beforeEach(() => {
      complete.mockResolvedValue(Outcomes.failure('chat', 'API responded 500: boom'))
    })

    it('records how long it ran, with null usage', async () => {
      await anEngineReading(aClock(0, 12000)).processUtterance('hello')

      expect(providerCalls()).toEqual([new ProviderCall(12000, null)])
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

      expect(providerCalls()).toEqual([new ProviderCall(1000, null), new ProviderCall(2000, null)])
    })
  })

  // The second call is never made, so nothing is timed for it.
  describe('when the turn is cancelled between steps', () => {
    it('times only the call that was made', async () => {
      const clock = vi.fn(aClock(0, 1000))
      const engine = anEngineReading(clock)
      complete.mockImplementationOnce(async () => {
        engine.cancelTurn()
        return Outcomes.success(aToolTurn(aToolCall('replace_text', { anchor_text: '# Budget' })))
      })

      await engine.processUtterance('rename it')

      expect(clock).toHaveBeenCalledTimes(2)
      expect(providerCalls()).toEqual([new ProviderCall(1000, null)])
    })
  })
})
