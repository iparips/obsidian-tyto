import { beforeEach, describe, expect, it, Mock, vi } from 'vitest'
import { Outcome, Outcomes } from '../../shared/models/outcome'
import { TurnProgressPublisher } from '../turn-progress-publisher'
import { AgentsMdRepository } from '../../agents'
import { FakeVault } from '../../testUtils/obsidian/fake-vault'
import { ChatProvider } from '../../model'
import { ChatTurn } from '../../model/providers/models/chat-turn'
import { aClock, aSession, aTextTurn } from '../../testUtils/builders'
import { FakeEditor } from '../../testUtils/obsidian/fake-editor'
import { FakeNoteLocator } from '../../testUtils/fake-note-locator'
import { EditEngine } from '../edit-engine'
import { anEngine } from '../../testUtils/engine/engine-builders'

// ModelService is built only inside TurnRunnerFactory, so its reports are
// driven through the engine and read back off the publisher.
describe('EditEngine model call reports', () => {
  let complete: Mock<ChatProvider['complete']>
  let events: string[]
  let endedMs: Mock<(durationMs: number) => void>
  let engine: EditEngine

  beforeEach(() => {
    vi.clearAllMocks()
    events = []
    endedMs = vi.fn()
    complete = vi.fn()
    engine = anEngine(
      { complete },
      {
        sessions: aSession(),
        noteLocator: new FakeNoteLocator().withOpenNote('note.md', new FakeEditor('# Budget')),
        agentsMdRepository: new AgentsMdRepository(new FakeVault().asVault()),
        progress: new TurnProgressPublisher(
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => undefined,
          () => events.push('started'),
          (durationMs) => {
            events.push('ended')
            endedMs(durationMs)
          },
        ),
        nowMsFn: aClock(1000, 4500),
      },
    )
  })

  const completesWith = (answer: Outcome<ChatTurn>) =>
    complete.mockImplementation(async () => {
      events.push('complete')
      return answer
    })

  describe('when the call returns', () => {
    it('reports the start before the call and the end after it', async () => {
      completesWith(Outcomes.success(aTextTurn('Done.')))

      await engine.processUtterance('hello')

      expect(events).toEqual(['started', 'complete', 'ended'])
    })

    it('reports the call duration on the end', async () => {
      completesWith(Outcomes.success(aTextTurn('Done.')))

      await engine.processUtterance('hello')

      expect(endedMs).toHaveBeenCalledExactlyOnceWith(3500)
    })
  })

  describe('when the call fails', () => {
    it('reports the end', async () => {
      completesWith(Outcomes.failure('chat', 'API responded 500: boom'))

      await engine.processUtterance('hello')

      expect(events).toEqual(['started', 'complete', 'ended'])
    })
  })

  describe('when the user cancels the call', () => {
    it('reports the end', async () => {
      complete.mockImplementation(
        (_messages, _tools, signal) =>
          new Promise<Outcome<ChatTurn>>((resolve) =>
            signal?.addEventListener('abort', () => resolve(Outcomes.cancelled('chat'))),
          ),
      )
      const run = engine.processUtterance('hello')
      await vi.waitFor(() => expect(complete).toHaveBeenCalled())

      engine.cancelTurn()
      await run

      expect(events).toEqual(['started', 'ended'])
    })
  })
})
